#!/bin/bash
# Creates the local bucket, queues and topic with the same names as in AWS (TRD §8).
set -euo pipefail

group="${GROUP_NUMBER:?GROUP_NUMBER is required}"
bucket="group${group}-event-posters"
queue="Group${group}_Booking_Queue"
dlq="Group${group}_Booking_DLQ"
topic="Group${group}_Booking_Confirmations"

awslocal s3api create-bucket --bucket "$bucket" \
  --create-bucket-configuration "LocationConstraint=${AWS_DEFAULT_REGION}"
# The browser uploads posters straight to the bucket from the Vite dev server.
awslocal s3api put-bucket-cors --bucket "$bucket" --cors-configuration '{
  "CORSRules": [ {
    "AllowedOrigins": [ "http://localhost:5173" ],
    "AllowedMethods": [ "GET", "POST" ],
    "AllowedHeaders": [ "*" ]
  } ]
}'

dlq_url=$(awslocal sqs create-queue --queue-name "$dlq" --query QueueUrl --output text)
dlq_arn=$(awslocal sqs get-queue-attributes --queue-url "$dlq_url" \
  --attribute-names QueueArn --query Attributes.QueueArn --output text)

redrive="{\\\"deadLetterTargetArn\\\":\\\"${dlq_arn}\\\",\\\"maxReceiveCount\\\":\\\"3\\\"}"
awslocal sqs create-queue --queue-name "$queue" \
  --attributes "{\"VisibilityTimeout\":\"30\",\"RedrivePolicy\":\"${redrive}\"}"

awslocal sns create-topic --name "$topic"
