#!/usr/bin/env bash
# Encode the finished reel and check it.   bash finish.sh REEL
# In: REEL/frames_final/ + REEL/final/mix.wav (from opener.py). Out in REEL/out/: reel.mp4 (H.264 + AAC, one linear
# gain to about -14 LUFS, -1 dBFS limiter, under ~45 MB for the GitHub raw link), cover.jpg (the hook frame),
# reel.json (seconds, coverMs, size), contact-sheet.jpg, and a QA report (freezes >= 0.4 s, black frames).
set -euo pipefail
R=$(cd "$1" && pwd); T=$(dirname "$0"); mkdir -p "$R/out"
I=$(ffmpeg -hide_banner -nostats -i "$R/final/mix.wav" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(-14-($I),2))")
echo "integrated $I LUFS -> gain $G dB"
for CRF in 21 24 27; do
  ffmpeg -y -v error -framerate 30 -i "$R/frames_final/f%04d.jpg" -i "$R/final/mix.wav" \
    -af "volume=${G}dB,alimiter=limit=0.84:level=false" \
    -c:v libx264 -preset medium -crf $CRF -maxrate 6M -bufsize 12M -pix_fmt yuv420p \
    -c:a aac -b:a 160k -ar 48000 -movflags +faststart -shortest "$R/out/reel.mp4"
  [ "$(stat -c %s "$R/out/reel.mp4")" -le 45000000 ] && break
  echo "over 45 MB at CRF $CRF, encoding again smaller"
done
HOOK=$(python3 -c "import json;print(json.load(open('$R/final/opener.json'))['hookFrame'])")
cp "$R/frames_final/f$(printf %04d $((HOOK+4))).jpg" "$R/out/cover.jpg"
python3 - "$R" "$HOOK" <<'PY'
import json, os, subprocess, sys
R, hook = sys.argv[1], int(sys.argv[2])
d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{R}/out/reel.mp4"]))
size = os.path.getsize(f"{R}/out/reel.mp4")
prov = (json.load(open(f"{R}/script.json")).get("voice") or {}).get("provider", "eleven")
json.dump({"seconds": round(d, 2), "coverMs": int((hook + 4) / 30 * 1000), "bytes": size, "provider": prov}, open(f"{R}/out/reel.json", "w"))
print(f"reel.mp4 {d:.2f}s, {size/1e6:.1f} MB; cover at {(hook+4)/30:.2f}s")
if size > 45e6: print("WARNING: still over 45 MB; shorten the reel")
PY
echo "--- loudness"; ffmpeg -hide_banner -nostats -i "$R/out/reel.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
echo "--- freezes (>=0.4 s) and black frames"
ffmpeg -hide_banner -nostats -i "$R/out/reel.mp4" -vf "freezedetect=n=0.003:d=0.4,blackdetect=d=0.1:pix_th=0.06" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || echo "none"
mkdir -p "$R/out/sheet"; rm -f "$R/out/sheet/"*
ffmpeg -v error -i "$R/out/reel.mp4" -vf "fps=1" "$R/out/sheet/f%04d.jpg"
python3 "$T/sheet.py" "$R/out/sheet" "$R/out/contact-sheet.jpg" 8 >/dev/null && echo "contact sheet: $R/out/contact-sheet.jpg (1 frame per second)"
