#!/bin/bash
# EC2 bootstrap for Amazon Linux 2023 (TRD §9). Paste into the launch template, setting RELEASE.
# Runs once, as root. Output: /var/log/cloud-init-output.log.
set -euo pipefail

# --- Set per launch template version ---
RELEASE='CHANGE_ME'
GROUP_NUMBER=3
# ---------------------------------------

if [[ "$RELEASE" == 'CHANGE_ME' ]]; then
  echo 'Set RELEASE to a version uploaded by scripts/package.sh.' >&2
  exit 1
fi

export PATH="/usr/local/bin:$PATH"
app_user=eventbooking
app_dir=/opt/event-booking
log_dir=/var/log/event-booking
ca_file=/etc/pki/rds-ca.pem

dnf install -y nodejs24 nodejs24-npm amazon-cloudwatch-agent
alternatives --set node /usr/bin/node-24
npm-24 install -g --prefix /usr/local pnpm@11 pm2

imds_token="$(curl -fsS -X PUT http://169.254.169.254/latest/api/token \
  -H 'X-aws-ec2-metadata-token-ttl-seconds: 300')"
region="$(curl -fsS -H "X-aws-ec2-metadata-token: ${imds_token}" \
  http://169.254.169.254/latest/meta-data/placement/region)"
account="$(aws sts get-caller-identity --region "$region" --query Account --output text)"

# RDS only accepts TLS; Node needs Amazon's CA to verify it.
curl -fsS -o "$ca_file" \
  "https://truststore.pki.rds.amazonaws.com/${region}/${region}-bundle.pem"
chmod 644 "$ca_file"

# Non-secret configuration (TRD §6). DATABASE_URL and JWT_SECRET stay in Parameter Store.
export NODE_ENV=production PORT=3000 LOG_LEVEL=info COOKIE_SECURE=false
export APP_GROUP="Group${GROUP_NUMBER}"
export AWS_REGION="$region"
export S3_POSTERS_BUCKET="group${GROUP_NUMBER}-event-posters"
export SQS_BOOKING_QUEUE_URL="https://sqs.${region}.amazonaws.com/${account}/${APP_GROUP}_Booking_Queue"
export SNS_CONFIRMATIONS_TOPIC_ARN="arn:aws:sns:${region}:${account}:${APP_GROUP}_Booking_Confirmations"
export METRICS_NAMESPACE="${APP_GROUP}/EventBooking"
export SSM_PARAMETER_PATH="/group${GROUP_NUMBER}/event-booking/"
export NODE_EXTRA_CA_CERTS="$ca_file"

id "$app_user" &>/dev/null || useradd --system --create-home "$app_user"
mkdir -p "$app_dir" "$log_dir"
aws s3 cp "s3://group${GROUP_NUMBER}-artifacts/releases/${RELEASE}.tgz" /tmp/release.tgz
tar -xzf /tmp/release.tgz -C "$app_dir"
rm /tmp/release.tgz
chown -R "${app_user}:${app_user}" "$app_dir" "$log_dir"

as_app() {
  runuser -u "$app_user" -- env HOME="/home/${app_user}" PATH="$PATH" "$@"
}

cd "$app_dir"
as_app pnpm install --prod --frozen-lockfile --filter '@event-booking/api...'

# The Prisma CLI can't read SSM, so the URL is passed to this one command only.
migrate() (
  DATABASE_URL="$(aws ssm get-parameters-by-path --region "$region" \
    --path "$SSM_PARAMETER_PATH" --with-decryption \
    --query "Parameters[?ends_with(Name, '/DATABASE_URL')].Value" --output text)"
  export DATABASE_URL
  as_app pnpm --filter @event-booking/api db:deploy
)
# Instances booting together queue on Prisma's lock, which times out after 10 s: retry.
for attempt in 1 2 3 4 5; do
  migrate && break
  [[ "$attempt" == 5 ]] && exit 1
  sleep 15
done

sed "s|__LOG_GROUP_PREFIX__|/group${GROUP_NUMBER}/event-booking|" \
  infra/cloudwatch-agent.json > /opt/aws/amazon-cloudwatch-agent/etc/event-booking.json
/opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a fetch-config -m ec2 -s \
  -c file:/opt/aws/amazon-cloudwatch-agent/etc/event-booking.json

as_app pm2 start infra/ecosystem.config.cjs
# Restart both processes after a reboot. The saved environment holds no secrets.
as_app pm2 save
pm2 startup systemd -u "$app_user" --hp "/home/${app_user}"
