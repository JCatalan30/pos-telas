#!/bin/bash
set -e

echo "Waiting for database..."
sleep 5

echo "Checking dependencies..."
if [ ! -f "/app/node_modules/.bin/tsx" ]; then
    echo "Installing dependencies..."
    npm ci --include=dev
fi

echo "Pushing schema..."
./node_modules/.bin/prisma db push --skip-generate

echo "Starting server..."
exec node server.js
