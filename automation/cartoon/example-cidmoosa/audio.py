"""Sound design for the CID Moosa reel (the worked example): stems from warp events.
    python3 audio.py REEL      (REEL holds work/warp.json and vo/wav/l*.wav)
Copy this into a new reel folder and rewrite the cue list for its events."""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "tools"))
from sfxlib import *  # noqa: E402,F401,F403

REEL = sys.argv[1]
W, E, T, N = load_warp(REEL)
voice = voice_track(REEL, W, N)
music = groove(N, T, drop=E["whip"], end=E["end"], mood="chase",
               light=[(E["kuttanad"], E["rain_end"])], riser=(E["heat_flash"], E["heat5"] + 0.7))

sfx = np.zeros(N, np.float32)
put(sfx, siren(E["siren_end"]) * np.linspace(1, 0.4, int(E["siren_end"] * SR)), 0)
put(sfx, whoosh(0.6), E["whip"] - 0.3, 1.0)
put(sfx, whoosh(0.5, 300, 1500), E["arch"] - 0.25, 0.6)
for i, k in enumerate(["btn0", "btn1", "btn2", "btn3"]):
    put(sfx, blip(880 * 2 ** (i / 6)), E[k])
put(sfx, rattle(40, 1.6), E["goli"])
put(sfx, skid(1.0), E["oil_spin"] - 0.2, 0.9)
put(sfx, hiss(1.2), E["smoke"])
put(sfx, sneeze(), E["achoo1"] - 0.05, 0.8); put(sfx, sneeze(), E["achoo2"] - 0.05, 0.8)
put(sfx, whoosh(0.35, 800, 3000), E["egg_throw"], 0.6)
put(sfx, splat(), E["splat"], 1.0)
put(sfx, whoosh(0.3, 800, 3500), E["plate"] - 0.3, 0.5)
put(sfx, clang(), E["plate"], 1.0)
put(sfx, whoosh(0.5), E["heat_flash"] - 0.2, 0.7)
for i, k in enumerate(["heat2", "heat3", "heat4", "heat5"]):
    put(sfx, blip(660 * 2 ** (i / 4), 0.12), E[k], 0.9)
put(sfx, rain(E["rain_end"] - E["bekal"]), E["bekal"])
put(sfx, ding(1318), E["fuel"])
put(sfx, chime((1760, 2349)), E["upgrade"])
put(sfx, whoosh(0.5), E["kasaragod"] - 0.25, 0.6)

write_stems(REEL, voice, music, sfx)
