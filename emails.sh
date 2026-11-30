#!/bin/bash
# List everyone who entered their email on pitch.culvay.com
cd "$(dirname "$0")"
vercel env pull .env.local --yes >/dev/null 2>&1
T=$(grep '^BLOB_READ_WRITE_TOKEN=' .env.local | cut -d= -f2- | tr -d '"')
env -u VERCEL_OIDC_TOKEN -u BLOB_STORE_ID vercel blob list --rw-token "$T" --limit 1000 2>&1 \
  | grep -oE ' emails/[0-9T-]+Z-[^ ]+' | sed 's/^ //' | sed -E 's#emails/([0-9]{4}-[0-9]{2}-[0-9]{2})T([0-9]{2})-([0-9]{2})-[^Z]*Z-(.*)-[A-Za-z0-9]{30}\.json#\1 \2:\3 UTC  \4#'
