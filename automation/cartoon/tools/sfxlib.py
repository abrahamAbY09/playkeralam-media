"""Sound kit for cartoon reels: a synthesized music bed and cartoon SFX (all made here, no samples, no licences).

A reel's own audio.py imports this, places sounds on warp["events"] and calls write_stems(). Example:
automation/cartoon/example-cidmoosa/audio.py. Everything is 48 kHz mono float32.

    from sfxlib import *
    W, E, T, N = load_warp(REEL)
    voice = voice_track(REEL, W, N)
    music = groove(N, T, drop=E['whip'], end=E['end'], light=[(E['a'], E['b'])], riser=(E['x'], E['y']))
    sfx = np.zeros(N, np.float32); put(sfx, whoosh(0.6), E['whip'] - 0.3)
    write_stems(REEL, voice, music, sfx)
Then opener.py level-locks (music at -6 dB vs the voice, SFX at or below that, peaks <= 0.7x voice peak).
"""
import json
import pathlib
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def rd(p):
    w = wave.open(str(p))
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def wr(p, a):
    a = np.clip(a, -1, 1)
    w = wave.open(str(p), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((a * 32767).astype(np.int16).tobytes()); w.close()


def put(buf, x, t, g=1.0):
    i = int(round(t * SR))
    if i < 0:
        x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += g * x[: j - i]


def env(n, a=0.002, d=0.2, sus=0.0, r=0.05):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (sus + (1 - sus) * np.exp(-t / max(d, 1e-4)))
    rl = int(r * SR)
    if rl and rl < n:
        e[-rl:] *= np.linspace(1, 0, rl)
    return e.astype(np.float32)


def lpv(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x)).astype(np.float32)


def hpv(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * (f / fc) ** 2 / np.sqrt(1 + (f / fc) ** 4), len(x)).astype(np.float32)


def tone(freq, dur, kind="sine", ph=0):
    t = np.arange(int(dur * SR)) / SR
    p = 2 * np.pi * np.cumsum(freq(t)) / SR if callable(freq) else 2 * np.pi * freq * t
    if kind == "sine":
        return np.sin(p + ph).astype(np.float32)
    if kind == "saw":
        return (2 * ((p / (2 * np.pi)) % 1) - 1).astype(np.float32)
    if kind == "sq":
        return np.sign(np.sin(p)).astype(np.float32)
    if kind == "tri":
        return (2 * np.abs(2 * ((p / (2 * np.pi)) % 1) - 1) - 1).astype(np.float32)


def noise(d):
    return rng.standard_normal(int(d * SR)).astype(np.float32)


def mid(n):
    return 440 * 2 ** ((n - 69) / 12)


# ---------------- loading ----------------
def load_warp(reel):
    W = json.loads((pathlib.Path(reel) / "work" / "warp.json").read_text())
    T = W["total"]
    return W, W["events"], T, int(T * SR) + SR // 10


def voice_track(reel, W, N):
    v = np.zeros(N, np.float32)
    for l in W["lines"]:
        put(v, rd(pathlib.Path(reel) / "vo" / "wav" / f"l{l['n']}.wav"), l["at"])
    return v


def write_stems(reel, voice, music, sfx):
    wk = pathlib.Path(reel) / "work"
    wk.mkdir(exist_ok=True)
    wr(wk / "voice.wav", voice)
    wr(wk / "music.wav", music / (np.abs(music).max() + 1e-9) * 0.5)
    wr(wk / "sfx.wav", sfx / (np.abs(sfx).max() + 1e-9) * 0.5 if np.abs(sfx).max() > 0 else sfx)
    print("stems written", round(len(voice) / SR, 2), "s")


# ---------------- music ----------------
def kick():
    d = 0.32
    return tone(lambda t: 50 + 110 * np.exp(-t * 28), d) * env(int(d * SR), d=0.14, r=0.02)


def snare():
    d = 0.2
    return (0.55 * hpv(noise(d), 1500) + 0.35 * tone(190, d)) * env(int(d * SR), d=0.06, r=0.02)


def hat(o=False):
    d = 0.14 if o else 0.05
    return 0.5 * hpv(noise(d), 7000) * env(int(d * SR), d=0.05 if o else 0.012, r=0.01)


def bass(n, d):
    x = tone(mid(n), d, "saw") + 0.6 * tone(mid(n - 12), d, "sine")
    return lpv(x, 520) * env(len(x), a=0.004, d=0.18, sus=0.35, r=0.03)


def stab(notes, d):
    x = sum(tone(mid(n), d, "saw") + tone(mid(n) * 1.004, d, "saw") for n in notes)
    return lpv(x, 1800) * env(len(x), a=0.003, d=0.09, sus=0.15, r=0.04) * 0.18


def pluck(n, d):
    x = tone(mid(n), d, "tri") + 0.3 * tone(mid(n + 12), d, "sine")
    return x * env(len(x), a=0.002, d=0.12, r=0.03) * 0.5


# Moods: (bpm, bass run in eighths, chords per bar, melody for light sections, root for the hook drone)
MOODS = {
    "chase": (132, [38, 38, 41, 38, 43, 38, 41, 36], [[62, 65, 69], [60, 64, 67], [58, 62, 65], [60, 64, 67]],
              [74, None, 72, 74, None, 77, 76, 74, None, 72, 69, None, 70, 72, None, None], 38),
    "playful": (118, [43, 43, 47, 43, 45, 45, 48, 45], [[67, 71, 74], [64, 67, 71], [60, 64, 67], [62, 66, 69]],
                [79, None, 76, 79, None, 81, 79, 76, None, 74, 76, None, 71, 74, None, None], 43),
    "mystery": (104, [40, 40, 43, 40, 38, 38, 41, 38], [[64, 67, 71], [62, 65, 69], [60, 64, 67], [59, 62, 66]],
                [76, None, None, 74, None, 71, None, 72, None, None, 69, None, 71, None, None, None], 40),
    "festive": (126, [41, 41, 45, 41, 43, 43, 46, 43], [[65, 69, 72], [67, 70, 74], [62, 65, 69], [60, 64, 67]],
                [77, 79, 81, None, 79, 77, None, 74, 77, None, 79, 81, None, 84, None, None], 41),
}


def groove(N, T, drop, end, mood="chase", light=(), riser=None):
    """Music bed: a low drone with ticking hats until `drop` (the hook), then a groove (kick, snare, hats, bass,
    chord stabs) to `end`, a sting at `end` and a fade. `light`: [(t0, t1)] spans with no kick/snare and a
    plucked melody instead (travel, calm, explanation). `riser`: (t0, t1) noise + pitch riser into a big moment."""
    bpm, BASS, CHORDS, MEL, root = MOODS[mood]
    B = 60 / bpm
    music = np.zeros(N, np.float32)
    dr = tone(mid(root), drop, "saw") + tone(mid(root) * 1.006, drop, "saw")
    put(music, lpv(dr, 300) * np.linspace(0.15, 0.6, len(dr)) * 0.5, 0)
    for k in range(int(drop / (B / 2))):
        put(music, hat() * 0.6, k * B / 2)
    t, step = drop, 0
    while t < end - 1e-3:
        bar, s8 = divmod(step, 8)
        lt = any(a <= t < b for a, b in light)
        hot = riser and riser[0] <= t < riser[1]
        if s8 % 2 == 0 and not lt:
            put(music, kick(), t, 0.9)
        if s8 in (2, 6) and not lt:
            put(music, snare(), t, 0.55)
        put(music, hat(s8 % 2 == 1 and lt), t, 0.35)
        put(music, bass(BASS[s8] + (2 if hot and bar % 2 else 0), B / 2 * 0.95), t, 0.55)
        if s8 == 0:
            put(music, stab(CHORDS[bar % 4], B * 0.5), t, 0.7)
        if lt:
            m = MEL[step % 16]
            if m:
                put(music, pluck(m, B * 0.6), t, 0.45)
        t += B / 2; step += 1
    if riser:
        d = riser[1] - riser[0]
        rs = hpv(noise(d), 900) * np.linspace(0, 1, int(d * SR)) ** 2 * 0.25
        put(music, rs + 0.15 * tone(lambda x: 200 + 600 * x / d, d, "saw") * np.linspace(0, 1, int(d * SR)), riser[0])
    put(music, sting(T - end, root + 12), end)
    put(music, kick() * 1.2, end)
    fade = int(0.6 * SR); e = int(T * SR)
    music[max(0, e - fade):e] *= np.linspace(1, 0, min(fade, e))
    music[e:] = 0
    return music


def sting(d, root=50):
    st = sum(tone(mid(n), d, "saw") for n in [root, root + 7, root + 12, root + 15, root + 19])
    return lpv(st, 2200) * env(len(st), a=0.005, d=0.8, sus=0.25, r=min(0.6, d / 2)) * 0.25


# ---------------- sfx ----------------
def whoosh(d=0.5, f0=400, f1=2500):
    x = hpv(lpv(noise(d), f1), f0)
    return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2 * 0.6


def blip(f, d=0.09):
    return tone(f, d, "sq") * env(int(d * SR), d=0.04, r=0.01) * 0.25


def click():
    return hpv(noise(0.012), 2500) * env(int(0.012 * SR), d=0.003, r=0.002)


def rattle(n=40, spread=1.6):
    """Many small clicks (marbles, coins, dice, tiles) over `spread` seconds."""
    out = np.zeros(int((spread + 0.05) * SR), np.float32)
    for _ in range(n):
        put(out, click() * rng.uniform(0.3, 1), rng.uniform(0, spread))
    return out


def skid(d=0.9):
    t = np.arange(int(d * SR)) / SR
    x = np.sin(2 * np.pi * (900 + 120 * np.sin(2 * np.pi * 7 * t)) * t) * 0.35 + 0.4 * hpv(noise(d), 1800)
    return (x * np.sin(np.pi * np.linspace(0, 1, len(t))) ** 0.6 * 0.6).astype(np.float32)


def hiss(d=1.0):
    return hpv(noise(d), 3000) * env(int(d * SR), a=0.05, d=0.5, r=0.2) * 0.5


def splat():
    d = 0.35
    x = lpv(noise(d), 900) * env(int(d * SR), a=0.001, d=0.07, r=0.05)
    return x * 1.4 + 0.4 * tone(lambda t: 160 - 100 * t, d) * env(int(d * SR), d=0.05)


def thud():
    d = 0.3
    return tone(lambda t: 90 - 50 * t, d) * env(int(d * SR), d=0.08, r=0.03) + 0.3 * lpv(noise(d), 400) * env(int(d * SR), d=0.04)


def clang():
    d = 1.0
    parts = [(523, 1), (1290, .6), (2150, .45), (3010, .3), (4370, .2)]
    return sum(a * tone(f, d) for f, a in parts) * env(int(d * SR), a=0.001, d=0.22, r=0.1) * 0.5


def ding(f=1568):
    d = 0.6
    return (tone(f, d) + 0.4 * tone(f * 2.76, d)) * env(int(d * SR), d=0.25, r=0.1) * 0.5


def chime(fs=(1568, 1976, 2349), gap=0.08):
    """Rising ding run (reveal, correct answer, reward)."""
    out = np.zeros(int((0.6 + gap * len(fs)) * SR), np.float32)
    for i, f in enumerate(fs):
        put(out, ding(f), i * gap)
    return out


def buzz(d=0.35):
    """Wrong-answer buzzer."""
    return lpv(tone(140, d, "saw") + tone(147, d, "saw"), 1200) * env(int(d * SR), a=0.005, d=0.3, sus=0.6, r=0.05) * 0.35


def pop():
    d = 0.08
    return tone(lambda t: 600 + 2400 * np.exp(-t * 60), d) * env(int(d * SR), d=0.02, r=0.01) * 0.5


def tick():
    return hpv(noise(0.01), 4000) * env(int(0.01 * SR), d=0.002, r=0.002) * 0.8 + tone(2200, 0.01) * 0.2


def siren(d):
    return lpv(tone(lambda t: 700 + 260 * np.sin(2 * np.pi * 0.9 * t), d, "tri"), 2500) * 0.25


def sneeze():
    d = 0.32
    return hpv(noise(d), 1200) * env(int(d * SR), a=0.03, d=0.08, r=0.05) * 0.7


def rain(d):
    rn = lpv(hpv(noise(d), 1500), 7000) * 0.35
    k = np.arange(len(rn))
    return rn * np.minimum(1, np.minimum(k / (0.3 * SR), (len(rn) - k) / (0.3 * SR)))


def crowd(d):
    """Soft crowd murmur / cheer bed (festival, stadium, tea shop)."""
    x = lpv(hpv(noise(d), 300), 2200) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * np.arange(int(d * SR)) / SR))
    k = np.arange(len(x))
    return (x * np.minimum(1, np.minimum(k / (0.4 * SR), (len(x) - k) / (0.4 * SR))) * 0.3).astype(np.float32)


def level_lock(v, m, s):
    """Music at exactly half the voice's gated RMS (-6 dB); SFX at half or less with peaks <= 0.7x the voice peak."""
    def gated_rms(x):
        hop = SR // 20
        fr = x[: len(x) // hop * hop].reshape(-1, hop)
        r = np.sqrt((fr ** 2).mean(1) + 1e-12); db = 20 * np.log10(r)
        keep = db > max(-40, db.max() - 30)
        return float(np.sqrt((fr[keep] ** 2).mean()))
    n = max(len(v), len(m), len(s))
    v, m, s = (np.pad(x, (0, n - len(x))) for x in (v, m, s))
    vr = gated_rms(v)
    m = m * (vr * 0.5) / gated_rms(m)
    if np.abs(s).max() > 0:
        s = s * min((vr * 0.5) / gated_rms(s), 0.7 * np.abs(v).max() / np.abs(s).max())
    dB = lambda a: 20 * np.log10(a / vr)
    print(f"voice gated rms {20 * np.log10(vr):.1f} dBFS; music {dB(gated_rms(m)):+.1f} dB vs voice; "
          f"sfx {dB(gated_rms(s)) if np.abs(s).max() > 0 else float('-inf'):+.1f} dB vs voice")
    return v, m, s
