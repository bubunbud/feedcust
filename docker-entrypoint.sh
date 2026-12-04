#!/bin/sh
set -e

echo "Applying database schema..."
npx prisma db push

echo "Starting Feedcust on port 3001..."
exec npx next start -H 0.0.0.0 -p 3001
