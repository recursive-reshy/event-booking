#!/bin/bash
# Builds the workspace and uploads releases/<version>.tgz to the artifacts bucket (TRD §9).
# Usage: ARTIFACTS_BUCKET=group2-artifacts scripts/package.sh [version]
set -euo pipefail

bucket="${ARTIFACTS_BUCKET:?ARTIFACTS_BUCKET is required, e.g. group2-artifacts}"
cd "$(dirname "$0")/.."

version="${1:-}"
if [[ -z "$version" ]]; then
  if [[ -n "$(git status --porcelain)" ]]; then
    echo 'Uncommitted changes: commit them, or name the version yourself.' >&2
    exit 1
  fi
  version="$(git rev-parse --short HEAD)"
fi

pnpm install --frozen-lockfile
# Stale output from deleted files must not ship.
rm -rf apps/api/dist apps/web/dist packages/shared/dist
pnpm build

tarball="dist/releases/${version}.tgz"
mkdir -p dist/releases
# COPYFILE_DISABLE stops macOS adding ._ files.
COPYFILE_DISABLE=1 tar -czf "$tarball" \
  --exclude='*.tsbuildinfo' \
  package.json pnpm-lock.yaml pnpm-workspace.yaml \
  apps/api/package.json apps/api/prisma.config.ts apps/api/prisma apps/api/dist \
  apps/web/package.json apps/web/dist \
  packages/shared/package.json packages/shared/dist \
  infra/ecosystem.config.cjs infra/cloudwatch-agent.json

aws s3 cp "$tarball" "s3://${bucket}/releases/${version}.tgz"
echo "Released ${version}: set RELEASE=${version} in the launch template's user data."
