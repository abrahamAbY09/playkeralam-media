"""Brand opener + final mix: prepend the end card (with the last line's "<Game>, playkeralam dot com" part) to the
front of the reel, then level-lock voice, music and SFX. No new voice is generated: the opener reuses the last line.

    python3 opener.py REEL

Reads REEL/script.json "opener": {"line": <n of the last line>, "fromPause": <i: start after this pause, so only
"<Game>, playkeralam dot com" is heard; null = the whole line>, "frames": [a, b] (output frames of REEL/frames to
reuse, the settled end card; omit to take the last ~(speech + 0.45 s) before the final 0.7 s)}, and
"music": {"mood": ...} for the sting. Needs REEL/work/{warp,voice,music,sfx}.wav|json and REEL/frames/fNNNN.jpg.
Writes REEL/final/mix.wav, REEL/final/voice_only.wav and REEL/frames_final/ (symlinks: opener frames, then all).
"""
import json
import os
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from sfxlib import MOODS, SR, hpv, kick, level_lock, lpv, noise, rd, sting, wr  # noqa: E402

R = pathlib.Path(sys.argv[1]).resolve()
S = json.loads((R / "script.json").read_text(encoding="utf-8"))
W = json.loads((R / "work" / "warp.json").read_text())
P = {int(k): v for k, v in json.loads((R / "vo" / "spans.json").read_text()).items()}
op = S.get("opener") or {}
ln = op.get("line") or max(l["n"] for l in S["lines"])
fp = op.get("fromPause")
sp = P[ln]
start = (sp["pauses"][fp][1] - 0.04) if fp is not None else max(0.0, sp["on"] - 0.04)
speech = sp["off"] - start
if op.get("frames"):
    OF0, OF1 = op["frames"]
else:
    OF1 = W["N"] - 1 - 21
    OF0 = OF1 - int(round((speech + 0.45) * 30)) + 1
D = (OF1 - OF0 + 1) / 30
if speech > D - 0.1:
    raise SystemExit(f"opener too short: speech {speech:.2f}s needs frames for at least {speech + 0.1:.2f}s "
                     f"(have {D:.2f}s); widen opener.frames")
n0 = int(round(D * SR))

clip = rd(R / "vo" / "wav" / f"l{ln}.wav")
seg = clip[int(start * SR):].copy()
fi = int(0.01 * SR); seg[:fi] *= np.linspace(0, 1, fi)
ov = np.zeros(n0, np.float32); ov[:min(n0, len(seg))] += seg[:n0]

root = MOODS[(S.get("music") or {}).get("mood", "chase")][4] + 12
om = sting(D, root)
om = np.pad(om, (0, max(0, n0 - len(om))))[:n0] * np.clip((D - np.arange(n0) / SR) / 0.35, 0, 1)
k = kick() * 1.2; om[: len(k)] += k[:n0]
om = om / (np.abs(om).max() + 1e-9) * 0.5

wn = hpv(lpv(noise(0.5), 2500), 400)
wn *= np.sin(np.pi * np.linspace(0, 1, len(wn))) ** 2; wn *= 0.12 / np.abs(wn).max()
osf = np.zeros(n0, np.float32); i0 = n0 - int(0.32 * SR)
osf[i0:i0 + len(wn)] += wn[: n0 - i0]; tail = wn[n0 - i0:]

v = np.concatenate([ov, rd(R / "work" / "voice.wav")])
m = np.concatenate([om, rd(R / "work" / "music.wav")])
s = np.concatenate([osf, rd(R / "work" / "sfx.wav")]); s[n0:n0 + len(tail)] += tail
v, m, s = level_lock(v, m, s)
(R / "final").mkdir(exist_ok=True)
wr(R / "final" / "mix.wav", v + m + s)
wr(R / "final" / "voice_only.wav", v)

ff = R / "frames_final"
ff.mkdir(exist_ok=True)
for f in ff.iterdir():
    f.unlink()
frames = list(range(OF0, OF1 + 1)) + list(range(W["N"]))
for i, k in enumerate(frames):
    src = R / "frames" / f"f{k:04d}.jpg"
    if not src.exists():
        raise SystemExit(f"missing rendered frame {src}")
    os.symlink(src, ff / f"f{i:04d}.jpg")
json.dump({"openerFrames": [OF0, OF1], "openerSeconds": round(D, 3), "frames": len(frames),
           "seconds": round(len(frames) / 30, 2), "hookFrame": OF1 - OF0 + 1},
          open(R / "final" / "opener.json", "w"))
print(f"opener {D:.2f}s (frames {OF0}-{OF1}, speech {speech:.2f}s); total {len(frames)} frames = {len(frames) / 30:.2f}s")
