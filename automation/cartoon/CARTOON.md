# Cartoon reels: the daily reel from 1 Dec 2026

Abr, 29 Nov 2026: from **1 December 2026** every daily reel is a **3D cartoon promo made the way the CID Moosa voiced
reel was made** (posted 30 Nov 2026, `2026-11-30-cidmoosa-voiced-reel/` in this repo; Abr approved it). This file is the
rule book for those reels. Where it disagrees with `PLAYBOOK.md` (story reels, reel style, recipes), **this file wins**.
The playbook's steps for setup, planning, publishing, scheduling and recording still apply, with the changes below.

Abr's choices (29 Nov 2026):
- **A reel every day**, at **9:00 pm India time**. Topics follow the existing rotation (`plan_week.py plan-day`: the
  11 games plus the general topics), each made in this format.
- **About 40 seconds** (35-46 s in all, the opener included), so the ElevenLabs credits last longer.
- **Only each game's own world and characters** on screen. No Ammachi, Kuttan uncle, Appu or Meenu.
- **Voice: ElevenLabs `eleven_v4`, the voice "Sunaina - Relatable Reels Creator"** (`config.json` voice.eleven.cast.sunaina,
  `8VTILyp3oibFrXwPpZJQ`), with audio tags where the read needs them. When credits run short, the **open-source Piper voice
  meera** reads the same lines (tags dropped). Credits reset on the 24th of each month.
- **Scheduling: Postlytics** (from 3 Dec 2026; Abr, 2 Dec 2026), our own Instagram MCP server: no monthly cap, and it
  DMs the game link to anyone who comments "link". `plan-day` says which in `item.scheduler`. Metricool (20 a month)
  then Buffer are only a fallback when Postlytics is missing or fails twice.
- **No time limit.** Take as long and work as carefully as the reel needs. If it still can't be made properly, **skip the
  day**: post nothing, send a push notification saying what failed.

## What the reel is

1. **Brand opener, about 2.5-3 s.** The finished end card (the game's name, PLAY FREE, playkeralam.com) with the last
   line's "<Game>, പ്ലേകേരളം ഡോട്ട് കോമിൽ!" part. It is made from the last line, so it costs no extra voice
   (`tools/opener.py`). This is the one exception to "the first frame is the hook": Abr asked for the game and the site up
   front.
2. **Hook, straight after.** One huge English caption, mid-action, and the narrator's first line saying the same thing
   ("Kerala's most wanted... is a detective!"). A paradox, a dare, a surprising true fact about the game. No greeting.
3. **4-6 features, each shown as action** in the game's own cartoon world, one per line, each caption landing with its
   line (anchors). Show, don't list: a gadget firing, tiles flipping, a pin dropping on the map. Only true features, from
   `games.json` and `facts.json`. Something must move in every frame.
4. **Payoff**: the most fun moment (the twist, the reward, the big reveal).
5. **End card + last line**: a question to the viewer, then "<Game>, പ്ലേകേരളം ഡോട്ട് കോമിൽ!". The end card shows the
   game's name (English, with its Malayalam name), PLAY FREE and playkeralam.com, held about 1 s after the last word.

The model is the CID Moosa reel: its script is `example-cidmoosa/script.json` (16 lines, 740 characters, about 60 s;
today's reels are shorter), its code is `kit/web/` and its sound is `example-cidmoosa/audio.py`.

### The script (Malayalam voice, English on screen)

- **9-11 lines, about 420-470 characters in all, audio tags included** (1 credit per character; `voice_lines.py plan`
  stops a reel above 480). Each line 25-50 characters, one idea, natural spoken Malayalam the way young Keralites talk
  online; English words people really use are written in Malayalam script (ഫുൾ ലോഡഡ്, ഫ്ലാറ്റ്). Numbers as words.
- **Audio tags (eleven_v4)**, inline where the read changes, 3-6 per reel: `[dramatically]`, `[excited]`,
  `[mischievously]`, `[laughs]`, `[curious]`, `[surprised]`, `[whispers]`, `[sarcastic]`. A tag may sit mid-line
  ("തിരുവനന്തപുരം ടു കാസർഗോഡ്! [excited] പിന്നാലെ...").
- **The last line** always ends "<question>? [excited] <Game in Malayalam>, പ്ലേകേരളം ഡോട്ട് കോമിൽ!" (general topics:
  "...? [excited] പ്ലേകേരളം ഡോട്ട് കോമിൽ!"). The pause before the game's name is where the opener cuts in.
- Every line has an English caption that says the same thing, **at most 6 words per caption beat**, English only. The only
  Malayalam on screen is the game's own Malayalam name on the end card and a puzzle's own words (Vaakku tiles, Paryayam
  synonyms), always with proper joined conjuncts (never `lang="ml"`, never U+200C).
- **No spoilers**: a daily game (Vaakku, Paryayam, Thaaranira, Katha) shows at most **yesterday's** puzzle
  (`gamedata.js` facts), or none at all. **True facts only.** Don't promise prizes, numbers or features the game hasn't got.
- Films (Thaaranira, Katha, Aadyam, Antakshari, Ashwamedham): film titles as text only. Never draw a real actor, a film
  poster or a film character. No real people, brands or logos other than Play Keralam's own games.

### The world (only the game's own)

Read the game's entry in `games.json` (`pitch_en`, `facts`), its facts file, and look at its real page (`shoot.py`
screenshot, and its code in the Keralamtimes clone) to learn its own world, characters and colours. Build that world:
CID Moosa = the detective, his car, dog and the Kerala police on the highway; SAT = the tharavad with the nadumuttam, the
well, the haystack and the mango-tree swing; Kerala Guesser = a relief map of Kerala with pins; Vaakku and Paryayam =
giant letter tiles in a playful world; Thurupp = the 28 card table and its cards; the film games = a cinema / film-set
world with title boards (no actors). General topics (daily four, all games) = a place that holds several games at once,
such as a festival ground with one stall per game. Vary worlds and moods from day to day; never repeat the last reel's
world for the same game.

## Steps (inside the playbook's run)

Work in `automation/work/<today>/<folder>/` (git-ignored); call it REEL below. T = `automation/cartoon/tools`.

1. **Plan**: playbook step 2 (`plan_week.py plan-day`). The item has `topic`, `scheduler` (postlytics, metricool or buffer) and
   `style: "cartoon"`. Skip rules are as in the playbook.
2. **Skill**: load the `cartoon-audio-short` skill with the Skill tool (`anthropic-skills:cartoon-audio-short`) and use its
   Stage 4 craft rules (shot plan, cameras, motion, look check, engine gotchas). Its `kit/` folder isn't shipped with the
   skill: the working kit is `automation/cartoon/kit` here. If the skill can't be loaded, this file and the kit are enough.
3. **Facts**: `node automation/scripts/gamedata.js --site <site> --date <today> --out REEL/facts.json`; a screenshot of
   the game's page with `shoot.py` if it helps you see the game.
4. **Script and shot plan**: write `REEL/script.json` in the shape of `example-cidmoosa/script.json`:
   `{"game", "date", "folder", "fps": 30, "sourceFrames", "lead": 0.06, "gap": 0.15, "tail": 1.1,
   "voice": {"speaker": "sunaina", "provider": "eleven"}, "music": {"mood": "chase|playful|mystery|festive"},
   "opener": {"line": <last n>, "fromPause": <i>}, "events": {name: source frame}, "lines": [{"n", "f0", "f1", "shot",
   "en", "ml", "anchors"}]}`. Also write `REEL/PLAN.md` (one row per shot: source frames, line, setting, camera, action,
   caption, SFX). **Freeze the lines before voicing**: check every fact, every word, the character count.
5. **Voice** (credits are scarce; each line is voiced once, ever):
   1. `python3 T/vo_lines.py spec REEL` (writes REEL/spec.json for the budget tool).
   2. Follow `automation/ELEVENLABS.md` "Connector steps" with that spec: load the tools, `voice_lines.py preflight`,
      `account_get_usage`, `voice_lines.py plan REEL/spec.json --left <character_limit - character_count>`,
      `creative_create_flow`, then ONE `creative_generate_speech` per VOICE line with `model_id` "eleven_v4", the voice id
      and prompt exactly as `plan` prints them, `generations_count` 1, and `voice_lines.py fetch` for each. Commit and push
      `automation/voice-cache/` and `automation/voice-usage.json` right away.
   3. `python3 T/vo_lines.py wav REEL --provider eleven` (wavs + `vo/spans.json`).
   - **Fallback to Piper** when the tools are missing, preflight fails, `plan` exits 3 (not enough credits) or a
     generation or download fails: set `"voice": {"provider": "piper", ...}` in script.json and run
     `python3 T/vo_lines.py wav REEL --provider piper` (Meera, tags dropped). The caption then has no ElevenLabs line.
     Say why in the summary. Exit 2 from `plan` (over 480) means shorten the lines, then plan again.
6. **Fit the source frames to the voice**: from `vo/spans.json`, give each line a source range f0-f1 of about its spoken
   length plus the gap, times 30, so every stretch stays near x1 (between x0.6 and x2.0). Add anchors for the hits that
   must land on a word (`"anchors": [{"frame": F, "pause": i, "off": -0.06}]`). `sourceFrames` = the last f1.
7. **Build**: `bash T/new_reel.sh REEL` copies the kit (the CID Moosa build) into REEL and installs three.js and the
   fonts. Then make it today's reel:
   - `web/main.js`: keep the engine sections (toon materials, ink, helpers, sky, lights, cards, post, `renderFrame`);
     replace the CID Moosa world and vehicles with today's world (`// ---------- world ----------` to the cards section)
     and the `api` object it passes to the story.
   - `web/story.js`: the shots (`shot(f0, f1, name, fn)`), cameras, actors and captions for today's plan, source frames
     0..sourceFrames-1, `N` = sourceFrames. Captions come from your script's English lines.
   - `web/overlay.js`: keep `text`, `caption` and the end card layout; change the end card's titles to today's game
     (English name, Malayalam name, a 3-6 word tagline, PLAY FREE, playkeralam.com); drop CID Moosa-only HUD bits.
   - `web/chars.js`: draw the game's own characters in the same bean-head style (or none, for tile/map/card worlds).
   - Look check: `bash T/render.sh REEL 1 stills:<shot middles and key actions>` then
     `python3 T/sheet.py REEL/stills REEL/stills.jpg` and LOOK at the sheet. Fix the skill's traps (narrow 9:16 frame,
     props in front of faces, mirrored text, missing ink, anything outside the safe zone y 270-1250, x 65-960). Repeat.
8. **Time-warp and render**: `python3 T/timeline.py REEL` (fix any "<-- check" stretch), then `bash T/render.sh REEL`
   (all CPUs; about 10-15 minutes for 40 s on 2 CPUs; safe to re-run). Look at a contact sheet of REEL/frames (every
   20th frame) before going on.
9. **Sound**: copy `example-cidmoosa/audio.py` to REEL/audio.py, rewrite its cue list for your events (sounds from
   `tools/sfxlib.py`: whoosh, blip, rattle, skid, hiss, splat, thud, clang, ding, chime, buzz, pop, tick, siren, sneeze,
   rain, crowd; `groove()` with a mood), run `python3 REEL/audio.py REEL`, then `python3 T/opener.py REEL` (adds the
   opener and level-locks: music exactly -6 dB under the voice, SFX at or below). If it says the opener is too short, set
   `opener.frames` [a, b] (output frames of the settled end card) wider.
10. **Finish**: `bash T/finish.sh REEL` → `REEL/out/reel.mp4` (about -14 LUFS, under 45 MB), `cover.jpg`, `reel.json`
    (`coverMs`, `provider`), `contact-sheet.jpg`. LOOK at the contact sheet and at full-size frames of the opener, the
    hook, two features and the end card. A freeze is fine only on the final end-card hold.
11. **Self-check** (fix and re-render until all pass; re-renders and re-mixes are free, voice is not):
    opener shows the game + PLAY FREE + playkeralam.com with the voice; the hook caption is up at once after it; every
    caption is English, at most 6 words, lands with its line, inside the safe zone; every feature shown is true and
    visible; nothing spoiled; only the game's world; no person drawn who isn't a game character; joined conjuncts; motion
    everywhere; 35-46 s; voice clear over the music; no clicks or gaps.
    If after real effort a point that matters (wrong fact, broken picture, missing voice) still fails: **skip the day**
    (don't publish or schedule), send a push notification with what failed, and leave the work folder's state in the
    summary. Paid voice lines stay in the cache.
12. **Caption**: `REEL/out/caption.txt` per the playbook's *Captions* (Malayalam hook first, an English line, a question
    and a "send this to ..." line, `Voice: ElevenLabs (elevenlabs.io)` when the voice is ElevenLabs, the link line, at
    most 5 hashtags including #PlayKeralam). Then `python3 automation/scripts/check.py REEL/out` must pass.
13. **Publish**: copy `reel.mp4`, `cover.jpg`, `caption.txt` and `script.json` into `<folder>/` in this repo, commit and
    push (playbook step 4). Use the **commit-pinned** raw link for scheduling:
    `https://raw.githubusercontent.com/abrahamAbY09/playkeralam-media/<commit sha>/<folder>/reel.mp4` (the `main` link can
    answer 404 for a few minutes after a push; the commit link works at once). Check it answers 200 with the right size.
14. **Schedule at 21:00 today**:
    - `item.scheduler == "postlytics"`: call the Postlytics tool `ig_schedule_post` (its tools are named `ig_*`;
      ToolSearch `ig_schedule_post` if they are deferred) once with `account` "playkeralam", `type` "REEL",
      `mediaUrl` = the commit-pinned reel.mp4 link, `coverUrl` = the commit-pinned link of `<folder>/cover.jpg`,
      `caption` = caption.txt exactly, `publishAt` "<today>T21:00:00+05:30", `shareToFeed` true, `aiGenerated` true,
      `dm` {"keywords": config postlytics.dmKeywords, "message": "Here you go {username} 🎮 <the game's link, the same
      link as the caption's link line>", "publicReply": "Sent you the link in DM 📩"}. The result must show
      `status` scheduled, preparing or ready and `publishAt` 21:00 IST; keep its post `id`. If it answers
      `status` failed or an error, read the error, fix what it says (caption limits, a link not yet live) and call it
      once more. If the Postlytics tools aren't in the session or it fails twice, fall back: Metricool (playbook step 5),
      or Buffer when Metricool's monthly 20 are used, and say so in the report and a push notification.
      Before scheduling, `ig_list_posts` (from <today>T00:00+05:30 to <today>T23:59+05:30): if a post at 21:00 today
      was created by this routine today (same folder's reel), don't schedule a second one.
    - `item.scheduler == "metricool"`: playbook step 5 with the commit-pinned link and `coverMs` from `out/reel.json`. If
      Metricool refuses because the monthly limit is reached, use Buffer instead and note it.
    - `item.scheduler == "buffer"`: load `mcp__Buffer__create_post` (ToolSearch `select:mcp__Buffer__create_post,mcp__Buffer__get_post,mcp__Buffer__list_posts,mcp__Buffer__list_channels`).
      Call it once with `channelId` from `config.json` buffer.channelId (check it with `list_channels` for organization
      `buffer.organizationId` if unsure), `schedulingType` "automatic", `mode` "customScheduled", `dueAt`
      "<today>T21:00:00+05:30", `text` = caption.txt, `assets` [{"video": {"url": <commit-pinned link>,
      "metadata": {"thumbnailOffset": <coverMs>}}}], `metadata` {"instagram": {"type": "reel", "shouldShareToFeed": true,
      "isAiGenerated": true}}. Keep the returned post `id`; confirm `status` "scheduled" and `dueAt` 15:30 UTC. If the
      Buffer tools aren't in the session or the call fails twice, don't post: push notification, report it.
15. **Record**: results.json as in playbook step 6 plus `"scheduler"`, `"postlyticsPostId"` for Postlytics posts, and `"bufferPostId"` for Buffer posts, `"look"`
    {"theme": "cartoon", "world": "<one phrase>", "mood": ...} and `"voice"` {"provider", "model", "speaker",
    "credits"}; `plan_week.py record`; commit and push `automation/rotation.json`.
16. **Report** (playbook step 6.4-6.5): what goes out tonight, the hook, the world, the voice (ElevenLabs credits used and
    left, or Piper and why), the scheduler (Postlytics post id and status, or the Metricool planner link / Buffer post id when it fell back), the reel link, and anything that
    failed. Send reel.mp4 with SendUserFile.

## Kit reference

- `kit/` — the CID Moosa build: `web/index.html`, `web/main.js` (engine + the CID Moosa world), `web/story.js` (shots),
  `web/overlay.js` (captions, HUD, end card), `web/chars.js` (bean-head characters), `web/paint.js` (painted textures),
  `render.mjs` (headless Chromium + SwiftShader, finds Playwright and Chromium by itself), `package.json`.
- `tools/new_reel.sh` copy the kit and install · `tools/vo_lines.py` spec / wav / spans · `tools/timeline.py` time-warp ·
  `tools/render.sh` parallel render · `tools/sfxlib.py` music and SFX · `tools/opener.py` opener + level lock ·
  `tools/finish.sh` encode, loudness, cover, QA · `tools/sheet.py` contact sheets.
- `example-cidmoosa/` — `script.json` (lines, anchors, events, opener), `spans.json`, `audio.py`.
- Engine gotchas (from the build): `#include <fog_vertex>` on its own line; render targets are linear HalfFloat, the
  final pass writes `linearToOutputTexel`; the normal/depth pass swaps materials per mesh (cards become alpha masks);
  ink only on the near side of depth jumps; the 9:16 frame is narrow (at 4 m with fov 40 only ±0.8 m is visible
  sideways), so stage characters in depth; keep the camera out of walls and props; check text isn't mirrored.
