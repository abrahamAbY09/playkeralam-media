"""Time-warp the picture to the voice: REEL/script.json + REEL/vo/spans.json -> REEL/work/warp.json.

    python3 timeline.py REEL

story.js draws source frames 0..sourceFrames-1 (a silent cut planned at 30 fps). Each line owns the source range
[f0, f1): that range is stretched or squeezed so the line fits, with `lead` s before the first word, `gap` s after
the last (and `tail` s after the final line, the end-card hold); a line's own "gap" overrides it (a thinking beat). Inner anchors pin a source frame to the moment a
word starts, so an action lands with its word:
    "anchors": [{"frame": 560, "pause": 1, "off": -0.06}]   # frame 560 lands where the line's 2nd pause ends
    "anchors": [{"frame": 1170, "at": 0.62}]                # ... or at 0.62 s into the line's clip
`events` (name: source frame) come out in output seconds for the sound design (audio.py reads warp["events"]).
Prints each segment's stretch: keep every one between about x0.6 and x2.0 (outside that, motion looks rushed or
slow-motion: move f0/f1 or anchors, or rewrite the line).
warp.json: {fps, N, total, src: [source frame per output frame], lines: [{n, at, speech_on, speech_off}], events}
"""
import json
import pathlib
import sys

reel = pathlib.Path(sys.argv[1])
S = json.loads((reel / "script.json").read_text(encoding="utf-8"))
P = {int(k): v for k, v in json.loads((reel / "vo" / "spans.json").read_text()).items()}
FPS = S.get("fps", 30)
LEAD, GAP, TAIL = S.get("lead", 0.06), S.get("gap", 0.15), S.get("tail", 1.1)
NSRC = S["sourceFrames"]
lines = sorted(S["lines"], key=lambda l: l["n"])

keys, out_lines, t = [], [], 0.0
for i, l in enumerate(lines):
    p = P[l["n"]]
    speech = p["off"] - p["on"]
    last = i == len(lines) - 1
    dur = LEAD + speech + (TAIL if last else l.get("gap", GAP))
    out_lines.append({"n": l["n"], "at": round(t + LEAD - p["on"], 3), "speech_on": round(t + LEAD, 3),
                      "speech_off": round(t + LEAD + speech, 3)})
    keys.append((t, l["f0"]))
    for a in l.get("anchors", []):
        if "pause" in a:
            if a["pause"] >= len(p["pauses"]):
                print(f"WARNING line {l['n']}: anchor wants pause {a['pause']} but the line has {len(p['pauses'])}; skipped")
                continue
            ct = p["pauses"][a["pause"]][1]
        else:
            ct = a["at"]
        keys.append((t + LEAD + (ct - p["on"]) + a.get("off", 0.0), a["frame"]))
    t += dur
keys.append((t, NSRC - 1e-3))
TOTAL, N = t, int(round(t * FPS))

bad = []
for (ta, fa), (tb, fb) in zip(keys, keys[1:]):
    if not (tb > ta and fb > fa):
        bad.append((ta, fa, tb, fb))
if bad:
    raise SystemExit(f"timeline not monotonic (anchor order or f0/f1 wrong): {bad}")


def warp(tt):
    for (ta, fa), (tb, fb) in zip(keys, keys[1:]):
        if ta <= tt <= tb:
            return fa + (fb - fa) * (tt - ta) / (tb - ta)
    return keys[-1][1]


def tof(sf):
    for (ta, fa), (tb, fb) in zip(keys, keys[1:]):
        if fa <= sf <= fb:
            return ta + (tb - ta) * (sf - fa) / (fb - fa)
    return keys[-1][0]


worst = 1.0
for (ta, fa), (tb, fb) in zip(keys, keys[1:]):
    sc = (tb - ta) * FPS / (fb - fa)
    worst = max(worst, sc, 1 / sc)
    flag = "  <-- check" if sc > 2.0 or sc < 0.6 else ""
    print(f"{ta:6.2f}-{tb:6.2f}s  src {fa:7.1f}-{fb:7.1f}  stretch x{sc:4.2f}{flag}")
src = [round(warp(k / FPS), 4) for k in range(N)]
ev = {k: round(tof(v), 3) for k, v in S.get("events", {}).items()}
(reel / "work").mkdir(exist_ok=True)
(reel / "work" / "warp.json").write_text(json.dumps({"fps": FPS, "N": N, "total": round(TOTAL, 3), "src": src,
                                                     "lines": out_lines, "events": ev, "keys": keys}))
print(f"total {TOTAL:.2f} s, {N} frames; worst stretch x{worst:.2f}")
