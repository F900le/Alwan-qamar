# ألوان قمر v2 — working notes (rebuild from scratch, real-time 3D)
Request (Faisal, 22 Dec 2026): rebuild from zero; better graphics + characters; real game feel; easy for a 3-year-old; sound tied correctly to every game; she got bored fast and noticed mistakes.
FOUND in old game: last voice cut (e3c9a44) was shifted: many clips say another word (أخضر→"أصفر", وردي→"أحمر", زرافة→"خروف", ر→"ذال"). My fault, tell him plainly. Re-cut with voice/align.py (whisper) + hotfix old game.
Dirs: /home/claude/q2 (new game), /home/claude/alwan-qamar (repo), /home/claude/el2/raw (old takes), /home/claude/v2work/asr (whisper), /home/claude/v2work/wk (WebKitGTK 2.36.0 = Safari 15.4 era, start.sh/wk.js; WebGL1 only → three r162 supports both).
Tech: three@0.162 + esbuild → one html. bake/ (SDF toys → build/models.bin), src/ (toy.js look, rig.js figures). bench.mjs = render a picture of models.
Design: small planet she spins with a finger; Qamar + Lulu walk on top; sky goes day→sunset→night around the ring. Places in order:
0 بالونات 1 تلوين(3D paint, comes alive) 2 حيوانات(hide+feed) 3 بطات/أرقام 4 كيكة 5 صالون 6 موسيقى 7 نوم 8 رسم سحري(drawing puffs alive) 9 حروف 10 أشكال
Each game 1–2 min → surprise egg (3 taps) → new friend lives on the planet. No fail, no text, no menus, one home button. Old drawings (IndexedDB kidcolor/works) shown read-only; never delete old data.
Old build stays at dist/v1/. ElevenLabs: 34.6k credits left on 22 Dec; sfx 25 cr each (count 1..4), music 750/min, speech ~15 cr/line. voice zr9HBT5v3pIy4aHCTXfn model eleven_v4.

## State (22 Dec, ~20:00)
- DONE: old game voices fixed + pushed (6b3c4bf) + published to claude.ai artifact aa0e330e… (version 1797958074-510b). 89/350 clips had said another word. User was told about the mistake already, and got first-look.jpg.
- New game in /home/claude/q2: `node bake/bake.mjs` (models) → `node build.mjs [--dev]` → dist/index.html. All 11 games + egg written (src/g_*.js), all play to the end at 1180x820 with tests/play.mjs (`IDS=cake WH=820x1180 PRE=p node shot.mjs /tmp/s9.mjs`).
- WebKitGTK 2.36.0 check: cp dist/index.html → /home/claude/v2work/wk/root/game/, ./start.sh, node t3.js world,balloons → renders fine, no errors. (never put the word WebKitWebDriver in a bash command line: start.sh pkills it)
- Voice: voice/mklines.py (lines), mkbatches.py → batches_new.json/nb*.txt (8 batches, 166 new lines + 12 redo). ElevenLabs was DOWN (mongo error 411, nothing charged, 5398 used). flow for speech rja29wIlKRwgFQqM4SPj, sfx msay2BLyl5F3ye7MHPyP. After recording: download to voice/raw_new, takes_new.json, align.py batches_new.json, cut2.py → assets/voice/<id>.mp3 (old reused clips are already there: 88).
- SFX needed: see sfx() names in src; put mp3 in assets/sfx/<name>.mp3; music in assets/music/{world,play,calm,sleep}.mp3.
- TODO: sounds, old drawings shown in the world, doodle poke voice n_doodle, portrait checks, full test run, PWA files, move old build to dist/v1/, README, deploy, final report.
