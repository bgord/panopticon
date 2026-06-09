#!/usr/bin/env bash

source bgord-scripts/base.sh
setup_base_config

# crontab -e
# * * * * * /home/pi/sdk.sh <FACILITY_ID> <LOCATION_ID> <INGESTION_KEY> https://panopticon.bgord.space >> /home/pi/sdk.log 2>&1

step_start "Copy sdk.sh"
scp scripts/sdk.sh rpi:/home/rpi
step_end "Copy sdk.sh"
