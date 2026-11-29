"""Voice lines for a cartoon reel: script.json -> spec for the ElevenLabs budget tool, then one wav per line + spans.

    python3 vo_lines.py spec REEL                 # write REEL/spec.json for automation/scripts/voice_lines.py
    python3 vo_lines.py wav REEL --provider eleven # lines from the ElevenLabs cache (voice-cache/eleven) -> REEL/vo/wav
    python3 vo_lines.py wav REEL --provider piper  # same lines read by the open-source Piper voice (meera), tags dropped
    python3 vo_lines.py spans REEL                # measure REEL/vo/wav/l*.wav -> REEL/vo/spans.json (wav does this too)

REEL is the reel's work folder holding script.json ({"lines": [{"n", "f0", "f1", "en", "ml", ...}], ...}).
"ml" is the Malayalam line exactly as ElevenLabs gets it, audio tags included ("[excited] ..."), so the cache key
matches what was voiced. Speaker: config.json voice.eleven.cast[<script.json voice.speaker>], default "sunaina".
spans.json per line: on/off (first/last speech, seconds from the clip start), len, pauses [[start, end], ...]
(silences of 0.15 s or more inside the line) and rms_db. timeline.py pins pictures to these.
"""
import json
import pathlib
import re
import subprocess
import sys
import wave

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
SCRIPTS = HERE.parent.parent / "scripts"
sys.path.insert(0, str(SCRIPTS))
SR = 48000


def load(reel):
    return json.loads((pathlib.Path(reel) / "script.json").read_text(encoding="utf-8"))


def speaker_of(s):
    return (s.get("voice") or {}).get("speaker") or "sunaina"


def cmd_spec(reel):
    s = load(reel)
    spk = speaker_of(s)
    spec = {"date": s.get("date"), "folder": s.get("folder", ""), "voiceProvider": "eleven",
            "scenes": [{"beats": [{"say": l["ml"], "speaker": spk} for l in s["lines"]]}]}
    out = pathlib.Path(reel) / "spec.json"
    out.write_text(json.dumps(spec, ensure_ascii=False, indent=1), encoding="utf-8")
    total = sum(len(l["ml"]) for l in s["lines"])
    print(f"wrote {out}: {len(s['lines'])} lines, {total} characters (= credits if none is cached), speaker {spk}")


def write_wav(path, x):
    path.parent.mkdir(parents=True, exist_ok=True)
    w = wave.open(str(path), "wb")
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()


def read_wav(path):
    w = wave.open(str(path))
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def ffmpeg_to_48k(src, dst):
    dst.parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", str(SR), "-ac", "1",
                        "-sample_fmt", "s16", str(dst)], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"ffmpeg failed on {src}: {r.stderr[:300]}")


def strip_tags(t):
    return re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]", " ", t)).strip()


def piper_parts(t):
    """Split a line where ElevenLabs would pause: at audio tags and after '?', '!', '...' (not after a single '.',
    which is used in abbreviations like സി.ഐ.ഡി.). Piper barely pauses by itself, so parts are joined with silence."""
    t = re.sub(r"\[[^\]]*\]", "|", t)
    t = re.sub(r"(\?|!|\.\.\.|…)\s+", r"\1|", t)
    return [x.strip() for x in t.split("|") if x.strip()]


def spans_of(x):
    hop = SR // 100  # 10 ms
    fr = x[: len(x) // hop * hop].reshape(-1, hop)
    db = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    thr = max(-45.0, db.max() - 35)
    on_ = np.where(db > thr)[0]
    if not len(on_):
        return {"on": 0.0, "off": len(x) / SR, "len": len(x) / SR, "pauses": [], "rms_db": -99}
    a, b = on_[0], on_[-1]
    pauses, run = [], None
    for i in range(a, b + 1):
        if db[i] <= thr:
            run = i if run is None else run
        else:
            if run is not None and (i - run) >= 15:
                pauses.append([round(run / 100, 2), round(i / 100, 2)])
            run = None
    sp = fr[a:b + 1][db[a:b + 1] > thr]
    return {"on": round(a / 100, 2), "off": round((b + 1) / 100, 2), "len": round(len(x) / SR, 2), "pauses": pauses,
            "rms_db": round(float(20 * np.log10(np.sqrt((sp ** 2).mean()) + 1e-9)), 1)}


def cmd_spans(reel):
    reel = pathlib.Path(reel)
    s = load(reel)
    out = {}
    for l in s["lines"]:
        out[str(l["n"])] = spans_of(read_wav(reel / "vo" / "wav" / f"l{l['n']}.wav"))
    (reel / "vo" / "spans.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    for k, v in out.items():
        print(f"line {k:>2}: speech {v['on']:.2f}-{v['off']:.2f}s, {len(v['pauses'])} pause(s), {v['rms_db']} dB")


def cmd_wav(reel, provider):
    reel = pathlib.Path(reel)
    s = load(reel)
    wavdir = reel / "vo" / "wav"
    if provider == "eleven":
        from voice import line_file  # automation/scripts/voice.py
        spk = speaker_of(s)
        missing = []
        for l in s["lines"]:
            f = line_file(l["ml"], spk)
            if not f.exists():
                missing.append(l["n"]); continue
            ffmpeg_to_48k(f, wavdir / f"l{l['n']}.wav")
        if missing:
            raise SystemExit(f"lines not in the ElevenLabs cache: {missing}. Fetch them (voice_lines.py fetch) "
                             "or use --provider piper. Never voice a line twice.")
    elif provider == "piper":
        import tempfile
        from common import CONFIG  # noqa
        from voice import _tts
        cfg = CONFIG.get("cartoon", {})
        voice = cfg.get("piperVoice", "meera")
        speed = float(cfg.get("piperSpeed", 1.15))
        tts = _tts(voice)
        gap = np.zeros(int(0.28 * SR), np.float32)
        spans = {}
        for l in s["lines"]:
            pieces = []
            for part in piper_parts(l["ml"]):
                a = tts.generate(part, sid=0, speed=speed)
                x = np.clip(np.array(a.samples, dtype=np.float32), -1, 1)
                with tempfile.NamedTemporaryFile(suffix=".wav") as t:
                    w = wave.open(t.name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(a.sample_rate)
                    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
                    with tempfile.NamedTemporaryFile(suffix=".wav") as t2:
                        ffmpeg_to_48k(t.name, pathlib.Path(t2.name))
                        y = read_wav(t2.name)
                # trim Piper's own leading/trailing silence so the inserted gap is the pause
                hop = SR // 100
                e = np.array([np.abs(y[i:i + hop]).max() for i in range(0, max(1, len(y) - hop), hop)])
                on = np.where(e > 0.02)[0]
                if len(on):
                    y = y[on[0] * hop: (on[-1] + 1) * hop]
                pieces += [y, gap]
            body = np.concatenate(pieces[:-1]) if pieces else np.zeros(SR // 2, np.float32)
            full = np.concatenate([np.zeros(SR // 10), body, np.zeros(SR // 10)])
            write_wav(wavdir / f"l{l['n']}.wav", full)
            # pauses = exactly the inserted gaps (at tags and after ? ! ...), so pause i means the same place as in
            # an ElevenLabs read of the line; Piper's own tiny comma pauses are ignored
            t, pauses = 0.1, []
            for k in range(0, len(pieces) - 2, 2):
                t += len(pieces[k]) / SR
                pauses.append([round(t, 2), round(t + len(gap) / SR, 2)]); t += len(gap) / SR
            sp = spans_of(full)
            spans[str(l["n"])] = {"on": 0.1, "off": round(0.1 + len(body) / SR, 2), "len": round(len(full) / SR, 2),
                                  "pauses": pauses, "rms_db": sp["rms_db"]}
        (reel / "vo" / "spans.json").write_text(json.dumps(spans, indent=1), encoding="utf-8")
        for k, v in spans.items():
            print(f"line {k:>2}: speech {v['on']:.2f}-{v['off']:.2f}s, pauses {v['pauses']}")
        print(f"piper voice {voice}, speed {speed}: {len(s['lines'])} lines (audio tags dropped, 0.28 s pauses at tags and ? ! ...)")
        return
    else:
        raise SystemExit("provider must be eleven or piper")
    cmd_spans(reel)


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        raise SystemExit(__doc__)
    if a[0] == "spec":
        cmd_spec(a[1])
    elif a[0] == "spans":
        cmd_spans(a[1])
    elif a[0] == "wav":
        prov = a[a.index("--provider") + 1] if "--provider" in a else "eleven"
        cmd_wav(a[1], prov)
    else:
        raise SystemExit(__doc__)
