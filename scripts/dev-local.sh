#!/usr/bin/env bash
# Local development: Turso file DB, first-party auth, optional Flutterwave mock.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env.local ]; then
  echo "Copy .env.example to .env.local first."
  exit 1
fi

echo "Applying migrations to the local Turso database…"
npx tsx scripts/migrate.mts

echo "Starting Next.js on http://localhost:3000"
exec npm run dev
