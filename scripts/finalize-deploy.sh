#!/usr/bin/env bash
# Finish the Namma Kere production deployment after creating a free MongoDB Atlas
# cluster. The script validates the connection string, stores it as a sensitive
# Vercel environment variable, redeploys, and verifies the live API and demo login.
#
# Usage:
#   ./scripts/finalize-deploy.sh              # prompts for the URI (hidden input)
#   ./scripts/finalize-deploy.sh 'mongodb+srv://...'
#   ./scripts/finalize-deploy.sh --yes        # skip the confirmation prompt
#
# The URI is never written to disk and never printed by this script.

set -euo pipefail

PROD_URL="${PROD_URL:-https://namma-kere.vercel.app}"
ASSUME_YES="false"
URI_ARG=""

for arg in "$@"; do
  case "$arg" in
    --yes|-y) ASSUME_YES="true" ;;
    -h|--help)
      sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *) URI_ARG="$arg" ;;
  esac
done

say() { printf '%s\n' "$*"; }
fail() { printf 'Error: %s\n' "$*" >&2; exit 1; }

command -v vercel >/dev/null 2>&1 || fail "Vercel CLI not found. Install it with: npm install -g vercel"
command -v node >/dev/null 2>&1 || fail "Node.js not found."
command -v curl >/dev/null 2>&1 || fail "curl not found."

[ -f .vercel/project.json ] || fail "This folder is not linked to Vercel. Run: vercel link --yes --project namma-kere"
node -e "require.resolve('mongoose')" >/dev/null 2>&1 || fail "Dependencies missing. Run: npm install"

if [ -z "$URI_ARG" ]; then
  printf 'Paste the MongoDB Atlas connection string (input is hidden): '
  IFS= read -r -s URI_ARG
  printf '\n'
fi

URI="$(printf '%s' "$URI_ARG" | tr -d '\r' | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
[ -n "$URI" ] || fail "No connection string provided."

case "$URI" in
  mongodb+srv://*|mongodb://*) ;;
  *) fail "The string must start with mongodb+srv:// or mongodb://" ;;
esac

case "$URI" in
  *"<password>"*) fail "Replace <password> with the Atlas database user's real password." ;;
esac

URI="$URI" node - <<'NODE'
const mongoose = require('mongoose');

(async () => {
  const uri = process.env.URI;
  if (!uri) throw new Error('empty URI');

  // The app expects the database name in the URI (for example /namma_kere).
  const withoutScheme = uri.replace(/^mongodb(\+srv)?:\/\//, '');
  const slash = withoutScheme.indexOf('/');
  const dbName = slash >= 0 ? withoutScheme.slice(slash + 1).split('?')[0] : '';
  if (!dbName) {
    throw new Error(
      'The URI has no database name. Add /namma_kere before the ? query string.'
    );
  }

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15000,
    maxPoolSize: 2,
  });
  await conn.connection.db.admin().ping();
  console.log(`Connection OK. Database: ${conn.connection.db.databaseName}`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error(`Connection failed: ${error.message}`);
  process.exit(1);
});
NODE

if [ "$ASSUME_YES" != "true" ]; then
  say ""
  say "This will overwrite MONGODB_URI for the Production environment and redeploy"
  say "$PROD_URL. Continue? [y/N]"
  read -r reply
  case "$reply" in
    y|Y|yes|YES) ;;
    *) say "Cancelled. Nothing was changed."; exit 0 ;;
  esac
fi

say ""
say "1/4  Storing MONGODB_URI as a sensitive Production variable..."
vercel env add MONGODB_URI production --value "$URI" --sensitive --force --yes >/dev/null

say "2/4  Deploying the current commit to production..."
vercel deploy --prod --yes

say "3/4  Waiting for $PROD_URL/api/health ..."
HEALTH_OK="false"
for attempt in $(seq 1 30); do
  BODY="$(curl -fsS --max-time 20 "$PROD_URL/api/health" 2>/dev/null || true)"
  if printf '%s' "$BODY" | grep -q '"database":"connected"'; then
    HEALTH_OK="true"
    say "     $BODY"
    break
  fi
  sleep 5
done
[ "$HEALTH_OK" = "true" ] || fail "The API did not report a connected database. Check Atlas network access and the Vercel logs: vercel logs $PROD_URL"

say "4/4  Verifying seed data and the demo admin login..."

LAKES_JSON="$(curl -fsS --max-time 30 "$PROD_URL/api/lakes?limit=1" || true)"
printf '%s' "$LAKES_JSON" | grep -q '"items"' || fail "The lake list did not load. Check $PROD_URL/api/lakes"
LAKE_TOTAL="$(printf '%s' "$LAKES_JSON" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).total ?? "?")}catch{console.log("?")}})')"
[ "$LAKE_TOTAL" = "10" ] || say "     Warning: expected 10 seeded lakes, got $LAKE_TOTAL."

curl -fsS --max-time 30 "$PROD_URL/api/lakes/agara-lake" >/dev/null \
  || fail "Deep API route failed: $PROD_URL/api/lakes/agara-lake"

COOKIE_JAR="$(mktemp -t namma-kere-cookies.XXXXXX)"
trap 'rm -f "$COOKIE_JAR"' EXIT

LOGIN_CODE="$(curl -sS --max-time 30 -o /dev/null -w '%{http_code}' \
  -c "$COOKIE_JAR" \
  -H 'Content-Type: application/json' \
  -H 'X-Requested-With: NammaKere' \
  -d '{"email":"admin@nammakere.in","password":"Admin@123"}' \
  "$PROD_URL/api/auth/login" || true)"
[ "$LOGIN_CODE" = "200" ] || fail "Demo admin login returned $LOGIN_CODE."

ME_JSON="$(curl -fsS --max-time 30 -b "$COOKIE_JAR" "$PROD_URL/api/auth/me" || true)"
printf '%s' "$ME_JSON" | grep -q '"role":"admin"' || fail "The session did not return the admin role."

say "     Demo admin session OK."
say ""
say "Done. Live app: $PROD_URL"
say "Demo logins:"
say "  citizen@nammakere.in / Citizen@123"
say "  official@nammakere.in / Official@123"
say "  admin@nammakere.in / Admin@123"
say ""
say "Next: update the deployment record in docs/DEPLOYMENT.md and remove the"
say "'pending Atlas' note from the README if present."
