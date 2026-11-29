#!/usr/bin/env bash
# Render a cartoon reel's frames in parallel (one Chromium per worker).
#   bash render.sh REEL [WORKERS] [SPEC]
# REEL holds web/, render.mjs, node_modules/ and work/warp.json. Without SPEC it renders every output frame
# 0..N-1 of warp.json into REEL/frames (time-warped). SPEC "stills:5,40,100" renders SOURCE frames (no warp) into
# REEL/stills for a look check. Safe to re-run: finished frames are kept (RESUME).
set -euo pipefail
R=$(cd "$1" && pwd); WK=${2:-$(nproc)}; SPEC=${3:-}
cd "$R"
if [[ "$SPEC" == stills:* ]]; then
  node render.mjs stills "${SPEC#stills:}" 2>&1 | tail -5; exit 0
fi
N=$(python3 -c "import json;print(json.load(open('work/warp.json'))['N'])")
mkdir -p frames logs
pids=()
for ((i=0;i<WK;i++)); do
  RESUME=1 MAP=work/warp.json STRIDE=$WK OFFSET=$i node render.mjs frames "0-$((N-1))" > logs/render$i.log 2>&1 &
  pids+=($!)
done
fail=0; for p in "${pids[@]}"; do wait "$p" || fail=1; done
have=$(ls frames | wc -l)
echo "rendered $have of $N frames"; grep -h "pageerror\|\[page\] error" logs/render*.log | head -5 || true
[[ $fail -eq 0 && $have -ge $N ]] || { echo "RENDER INCOMPLETE: see $R/logs"; exit 1; }
