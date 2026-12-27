# ألوان قمر · Alwan Qamar

A game for one 3-year-old. A small living planet turns under her finger; every place on it is something to do, and every game leaves a new friend who comes to live there. No reading, no points, no way to lose.

It builds into one file, `dist/index.html`, with all the models, voices, sounds and music inside. It needs WebGL and runs in any browser from Safari 15 on. It is the second version, written from zero in December 2026; the first one is kept whole in [`v1/`](v1/) and stays playable at `dist/v1/`.

| | |
| --- | --- |
| Play | https://f900le.github.io/Alwan-qamar/ |
| Install on the iPad | open that page in Safari → Share → Add to Home Screen. It then opens full screen and works offline |
| The grown-ups' corner | hold the small key, top left on the planet, until its ring is full (a short tap says so): play-time limit, music, the backup file, the TV on the laptop, the first version |
| Build | `npm install`, then `node build.mjs` (`--dev`: not minified) |
| Test | `node tests/shot.mjs tests/sound.mjs` and the others below |

## The places

| Place | What she does |
| --- | --- |
| البالونات | pops balloons: hears each colour, then finds the one Lulu asks for, then counts |
| التلوين | rubs paint on a white toy that turns; the wand wakes it and it moves in, in her colours |
| الحيوانات | finds who is hiding, then gives each one its food |
| البطات | sends ducklings into the pond one by one, counted, then colours the number |
| الكيكة | drops layers, pours cream, decorates where she touches, counts candles, blows, eats |
| الصالون | soap, water, dryer, brush; then hair, dress and jewels, which Qamar keeps wearing |
| الموسيقى | bars that ring true, and a song that comes out right whatever she touches |
| النوم | lamps out, blanket up, stars that play a lullaby |
| الرسم السحري | whatever she draws swells up, gets eyes and feet and walks out |
| الحروف | colours a big letter; it says its sound, then its name, and what begins with it jumps out — then «قولي معي!» and a pause for her to say it back. Her own name comes first |
| الأشكال | puts shapes in their places; what she built drives, flies or swims away |
| كتاب التلوين | 23 pictures of the same friends with thick lines, and a blank sheet. Thirteen crayons, the rainbow and a colour she copies below; brush, bucket, eraser, shapes, stickers, dropper and *inside the lines* on the left; the neighbour pages, three sizes, undo and the bin on the right; a small coloured picture in the corner. The wand lets the friend out of the page in her colours; the colours of the small picture make a feast |

After a game an egg falls, three knocks open it, and the friend inside stays on the planet. Then the two friends walk on to the next place by themselves.

## The pen

The same in the colouring book, on the magic board and on the white toys (`src/pen.js`): the tip colours, and pressed harder the line is wider; the other end rubs out; the button on the side changes the size (thin, middle, wide), with its name and a picture of it; a ring shows where the tip will land. A tap with a finger pours colour over the whole part, a finger that moves draws, and the hand that rests on the glass does nothing.

On a Windows laptop [`pc/`](pc/) starts the game together with a small helper that hears the side button while the pen is in the air and knows which end is near the glass (Edge 159 no longer tells a page), and that sends the screen to the TV. The TV button is in the grown-ups' corner, behind four digits.

## Rules it is built on

- **What she hears is what she touched.** `named(id)` says the name of the thing under her finger at once, over anything but a big moment. `tell(id)` says what to do now and replaces an older instruction; one that a touch cut short comes back once, if it still holds. (`src/audio.js`)
- A line is an id in `voice/lines.json`; nothing else can stand in for it. A line without a recording is skipped, and things without a name stay out of the games until they have one.
- Nothing is wrong, some things are just not it. A tap works wherever a drag does. A hand shows how after a few quiet seconds.
- Nothing newer than Safari 15 in the code, WebGL 1 is enough.
- What she makes is kept on the device only: `localStorage` `qamar2` and IndexedDB `qamar2`. The save is repaired field by field if it is ever torn, a second copy is kept beside the pictures in IndexedDB and brought back by itself if `localStorage` is lost, and the grown-ups' corner can take the whole world out as one backup file (save, drawings and painted toys) and put it back on this device or another; a file that is not a sound backup changes nothing. Her drawings from the first version (`kidcolor`) are read and hung on a line between two trees; they are never written to.

## Layout

```
src/          engine (one renderer, one clock, fingers), figures, the toy shader, sound, the planet, one file for each game
bake/         every model is a formula: signed distances → mesh, colours, two bones for each vertex → build/models.bin
              node bake/bake.mjs   (only after changing a model)
tools/book/   makes the pages of the colouring book out of the models → assets/book.json
pc/           the installed copy on a Windows laptop: launcher and pen helper
voice/        lines.json (every sentence), the scripts that cut the recordings and listen to every clip
assets/       voice (one clip for each line), sfx, music, font
sound/        where the effects and the music come from; check_sfx.py asks a sound recogniser what each effect is
app/          icon, manifest, offline worker
tests/        below
v1/           the first version, complete, with its own README
dist/         what GitHub Pages serves
```

### Voice

Lulu's voice is a designed ElevenLabs voice (`zr9HBT5v3pIy4aHCTXfn`, model `eleven_v4`). `voice/mklines.py` holds every line and `voice/mkbatches.py` groups the ones to record. The generator returns the time of every word with a take, and `voice/cut.py` cuts by those times, never by guessing at the silences: that is what once gave a colour another colour's name. It then listens to each piece with Whisper and keeps the best take. `voice/level.py` brings all clips to one loudness, and `voice/check.py` listens to the finished clips once more and compares each with its text.

## Tests

They need Chromium; set `CHROME=/path/to/chrome` if it isn't at the default path. The game's clock only moves when a test moves it, except in `real.mjs`. The tests reach inside the game through `window.G`, which the game only exposes with `?test` (clock stopped) or `?tools` (clock running) in the address; ordinary play has no such handle.

CI (`.github/workflows/ci.yml`) runs on every pull request and push to `main`: it fails if the committed `dist/` is not what the source builds, then runs the save, pen and sound tests and two games in Chromium. It publishes nothing.

| Script | Checks |
| --- | --- |
| `tests/sound.mjs` | every object in every game: identified by its model, colour or glyph on the screen and compared with the line that was really played (build with `--all` first) |
| `tests/games.mjs` | plays every game from the first touch to the end; `WH=820x1180 IDS=cake,bed` choose the screen and the games |
| `tests/pen.mjs` | pressure, the other end, the side button, the resting hand, the tap that pours: in the book, on the board, on the toys |
| `tests/helper.mjs` | the TV button and its four digits, the side button in the air, the other end by the helper's word |
| `tests/toddler.mjs` | a very small child who touches everything, for as long as you like |
| `tests/save.mjs` | a torn save repaired, a backup file out and back whole, a bad file refused without touching anything |
| `tests/real.mjs` | a whole visit in real time with real touches: start, planet, a game, the egg, home, close and open again |

Sounds and their makers: [CREDITS.md](CREDITS.md).
