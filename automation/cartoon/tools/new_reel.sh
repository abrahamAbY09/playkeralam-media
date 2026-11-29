#!/usr/bin/env bash
# Start a cartoon reel: copy the kit into REEL and install its packages (three.js, fonts; Playwright only if node
# can't already find it). The copy starts as the CID Moosa example: replace its world and shots for today's topic.
#   bash new_reel.sh REEL
set -euo pipefail
K="$(cd "$(dirname "$0")/../kit" && pwd)"; R="$1"
mkdir -p "$R"; [ -e "$R/web/main.js" ] || cp -r "$K/." "$R/"
cd "$R"
npm install --silent --no-audit --no-fund >/dev/null
node -e "import('playwright').then(()=>process.exit(0)).catch(()=>import('/opt/npm-tools/node_modules/playwright/index.mjs').then(()=>process.exit(0)).catch(()=>process.exit(1)))" \
  || PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --silent --no-audit --no-fund playwright >/dev/null
echo "kit ready in $R ($(ls web | tr '\n' ' '))"
