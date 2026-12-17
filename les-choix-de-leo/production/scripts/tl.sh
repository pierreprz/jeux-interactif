#!/bin/sh
# Compile scripts/timings.ts pour Node puis l'exécute.
cd "$(dirname "$0")/.." && npx esbuild scripts/timings.ts --bundle --platform=node --format=esm --outfile=build/timings.mjs --log-level=warning \
  --banner:js="import {createRequire} from 'module'; const require = createRequire(import.meta.url);" && node build/timings.mjs "$@"
