#!/usr/bin/env bash
# cSpell:disable

set -eo pipefail

FACILITY_ID=$1
LOCATION_ID=$2
INGESTION_KEY=$3
BASE_URL=$4

if [[ -z "$FACILITY_ID" ]];   then echo "Empty argument: FACILITY_ID";   exit 1; fi
if [[ -z "$LOCATION_ID" ]];   then echo "Empty argument: LOCATION_ID";   exit 1; fi
if [[ -z "$INGESTION_KEY" ]]; then echo "Empty argument: INGESTION_KEY"; exit 1; fi
if [[ -z "$BASE_URL" ]];      then echo "Empty argument: BASE_URL";      exit 1; fi

echo "Making request $(date || true)"

NOW=$(date +%s%3N)

CONFIGURATION=$(curl --fail --request QUERY \
  --header "content-type: application/json" \
  --data "{\"ingestionKey\":\"$INGESTION_KEY\"}" \
  "$BASE_URL/api/ingest/facilities/$FACILITY_ID/locations/$LOCATION_ID/config") || {
  exit 0
}

echo "$CONFIGURATION $(date || true)"
echo "$NOW"

NEXT_FRAME_ACCEPTED_AT=$(echo "$CONFIGURATION" | jq -r '.nextFrameAcceptedAt')
REVISION=$(echo "$CONFIGURATION" | jq -r '.revision')

if [[ "$NEXT_FRAME_ACCEPTED_AT" = "null" ]]; then
  echo "Location is not armed"
  exit 0
fi

if (( NEXT_FRAME_ACCEPTED_AT > NOW )); then
  echo "Capture interval has not passed"
  exit 0
fi

FRAME_PATH="/tmp/panopticon-$LOCATION_ID-$NOW.png"

echo "Capturing frame $(date || true)"

libcamera-still -n -t 1000 --width 2304 --height 1296 --encoding png -o "$FRAME_PATH" || {
  echo "Failed to capture a frame"
  rm -f "$FRAME_PATH"
  exit 0
}

echo "Captured frame $(date || true)"

curl --fail --request POST \
  --header "if-match:W/$REVISION" \
  --form "file=@$FRAME_PATH" \
  --form "timestamp=$NOW" \
  --form "ingestionKey=$INGESTION_KEY" \
  "$BASE_URL/api/ingest/facilities/$FACILITY_ID/locations/$LOCATION_ID/frame-capture" || {
  echo "Failed to upload the frame"
  rm -f "$FRAME_PATH"
  exit 0
}

echo "Request finished $(date || true)"

rm -f "$FRAME_PATH"
