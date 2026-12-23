# Alwan Qamar (ألوان قمر): the first version

> This is the first version, kept as it was. The new game at the top of the repository replaced it in December 2026. It stays playable at https://f900le.github.io/Alwan-qamar/dist/v1/ and still opens what was made in it. Build it with `python3 build.py` here; the main build copies `v1/dist/index.html` to `dist/v1/`.

A colouring and beauty-salon game for a 3-year-old. It builds into a single self-contained file, `dist/index.html` (about 2.4 MB), that holds:

- all the code and icons
- 16 colouring pages and a blank sheet
- 350 voice clips
- 17 sound effects

It runs in any modern browser, including Safari on iPadOS 15.5, and needs no server or install. What Qamar makes grows in a garden in front of her house, and her coloured animals come alive there. Opened from its web address it can also be added to the home screen as an app that works offline (see *Install as an app*).

## Quick start

| What | How |
| --- | --- |
| Play | Online at https://f900le.github.io/Alwan-qamar/ , or open `dist/index.html` in a browser. |
| Install | On the iPad: open https://f900le.github.io/Alwan-qamar/dist/ in Safari, then Share → Add to Home Screen. |
| Build | Run `python3 build.py`, which writes `dist/index.html`, `dist/sw.js`, `dist/manifest.webmanifest` and the app icons. |
| Test | Run `npm install`, then `node tests/t_regress.js` (or any `tests/t_*.js`). `t_homec.js` checks the home world and `t_learn.js` plays every learning game to the end; both check six screen shapes and exit with 1 when something fails. `t_p3d.js` needs a face photo at `shots/test_face.jpg`. Tests need Chromium; set `CHROME=/path/to/chrome` if it isn't at the default path. `t_pwa.js` and `t_backup_touch.js` need the game on a web address: run `python3 -m http.server 8765` inside `dist/` first, and give `t_backup_touch.js` `URL=http://localhost:8765/index.html`. |

`build.py` does two checks when it builds:

- It refuses to build if two modules declare the same top-level name. All modules share one script, so a duplicate silently overwrites the first.
- It reports any line in `lines.json` that has no recorded clip.

## Layout

```
build.py               concatenates everything into dist/index.html, writes the app files (32 lines)
src/template.html      page markup + CSS + the colouring room + shared engine (1510)
src/salon_core.js      room framework (defineRoom), the hand, nails, nail art (849)
src/dress.js           full-body figure, wardrobe, clothes room, photo room (595)
src/girl.js            customers model, face/hair drawing, hair room, makeup room (545)
src/guide.js           Lulu the guide, spoken button names, ghost hand, journey, hints switch (317)
src/house.js           the dollhouse home screen: room art, the world canvas fitted to the screen, time of day (289)
src/world.js           the home world drawn as SVG: sky, lawn, house, porch, balloons, easel, album, garden pieces (224)
src/scenes.js          room backgrounds drawn once into cached canvases (238)
src/life.js            the living girl: blinks, gaze, reactions, hair spring (158)
src/surprises.js       hidden tap surprises in rooms and around the house (119)
src/occasions.js       Ramadan/Eid: kaftan, lantern, photo backdrops, house deco (118)
src/bedtime.js         play timer, dusk on the home, yawn warning, night scene, lullaby (116)
src/icons.js           the custom SVG icon set (107)
src/shell.js           home screen behaviour, zoom in/out of rooms, parents corner (100)
src/customers.js       customer picker, Mum/Dad photo pick + crop (78)
src/stage.js           the dance stage and its synthesized tune (74)
src/album.js           sticker album, earned-sticker animation, discovery stickers; none at bedtime (62)
src/gallery.js         «ذكرياتي»: finished drawings and photos by month, small copies, the newest on the easel, saving behind the grown-ups' number (118)
src/garden.js          the garden: flowers in her colours, butterflies, her drawings cut out and alive (229)
src/colorgame.js       the balloons: the choice of 15 learning games, the «find it» rounds, levels, speech fallback (334)
src/learn_art.js       the learning games' drawings: 21 pictures for letters and foods, four faces (87)
src/learn_games.js     numbers, letters, shadows, what comes next, which one is different, what it eats, who says it, faces (176)
src/learn_modes.js     the games played their own way: writing with a finger, memory cards, the girl's face and hands (205)
src/greet.js           Lulu remembers: the greeting by time of day and what is really new (27)
src/bedvoice.js        the parents' bedtime story, recorded in the parents corner, played at bedtime (69)
src/backup.js          parents' backup export/import, and offerFile() for every file handed out (108)
src/pwa.js             links the manifest and icons and registers sw.js on https only (16)
src/sw.js              the offline service worker (copied to dist/ with the build id) (18)
src/manifest.webmanifest  app name, icons, full screen (copied to dist/)
src/app-icons/         the home-screen icons, 180/192/512 px
src/fonts/             the license of the home's lettering (the font itself is embedded in template.html)
src/handgeom.js        precomputed hand outline geometry (1 long line)
src/animals.json       the 16 colouring pages as shape data (a 'text' shape draws «قمر»)
src/voices.json        350 voice clips: { "exact Arabic text": base64 MP3 }
src/sfx.json           17 sound effects as base64 MP3
src/lines.json         voice line list [text, voweled text] (321 lines, all recorded)
src/elevenlabs_todo.json  stand-in sounds still to record, with descriptions
el/                    the ElevenLabs voice pipeline (see below)
tools/make_sfx.py      builds sfx.json (Tux Paint + freedesktop recordings + synthesized)
tools/app-icon.svg     the app icon drawing; tools/make_icons.js renders it to src/app-icons/
tools/record.py        legacy: the old edge-tts voice recorder (Noura), kept for reference
tests/                 Playwright scripts (t_*.js), one per feature area
dist/                  the built game (index.html) plus sw.js, manifest and icons for the app
index.html, .nojekyll  GitHub Pages: the site root forwards to dist/
```

## How the pieces fit

- **One shared script, no imports.** `build.py` inlines the salon modules in this fixed order: handgeom, salon_core, girl, dress, life, scenes, world, house, shell, surprises, stage, occasions, customers, guide, album, gallery, garden, learn_art, learn_games, colorgame, learn_modes, backup, pwa, greet, bedvoice, bedtime. Later modules use globals from earlier ones, so the order matters. Function declarations are hoisted across modules, but a `const`/`let` of a later module doesn't exist yet while an earlier module runs; code that runs at load and needs one waits with `setTimeout(..., 0)`.
- **Rooms are objects.** `defineRoom(id, { tools, bottom(), pick(), down/move/up(), draw(), hint(), buildSide() })` registers a room. The shell builds the tool column, the bottom tray and the side column from that object. `hint()` returns the next tool Lulu should suggest.
- **Placeholders in `template.html`:**

  | Placeholder | Filled with |
  | --- | --- |
  | `/*__ICONS__*/` | icons.js |
  | `__ANIMALS__` | animals.json |
  | `__VOICES__` | voices.json |
  | `__SFX__` | sfx.json |
  | `/*__SALON__*/` | the salon modules |

- **Speech.** `say(text)` and `sayClip(text, priority)` look the text up in `VOICE_CLIPS`, which is built from voices.json. A key with no clip falls back to the device's Arabic speech voice. Keys must match the spoken text exactly. The 29 cheer phrases live in the code (`CHEERS` and the `cheer()` / `celebrate()` calls), not in lines.json.
- **Main state objects:**

  | Object | Holds |
  | --- | --- |
  | `S` | hand and nails |
  | `LOOK` | skin tone and hand build |
  | `G` | the customers: hair and face per person, outfit, character |
  | `P` | photo room |
  | `J` | the "يلا نتجهز" journey |
  | `GUIDE` | Lulu's intro counters |
  | `STK` | stickers |
  | `BED` | bedtime |
  | `DECO` | season decoration |
  | `CG` | the learning-game round: `kind` (colors, shapes, animals, sizes), round, target (null between games) |
  | `GARDEN` | flowers (colour, slot, kind), butterflies, friends (page), `seen`, `n` |
  | `HINTS` | Lulu's hints on/off |

  `G.hair`, `G.face` and `G.said` are accessors onto `G.people[G.cur]`, so room code always edits the current customer.

## Saved data (per device, in the browser; nothing leaves the device)

| Key | Contents |
| --- | --- |
| IndexedDB `kidcolor` / `pages` | one PNG per colouring page |
| IndexedDB `kidcolor` / `pages`, keys `friend:<page>` | the cut-outs of her finished animals (PNG), for the garden |
| IndexedDB `kidcolor` / `pages`, key `voice:bedtime` | the parents' recorded bedtime story |
| IndexedDB `kidcolor` / `works` (DB version 2) | «ذكرياتي»: `{ id, kind: 'drawing' \| 'photo', page, t, blob, thumb }`, newest 400 kept |
| `kidcolor-page`, `kidcolor-room`, `kidcolor-when` | last page, last room, when the game was left (reopen within 10 min returns to that room) |
| `kidcolor-guide` | the "inside the lines" switch |
| `qamar-salon`, `qamar-look`, `qamar-nailpng-0..4` | nails state, skin/build, each nail's drawn art |
| `qamar-girl` | customers (hair, face per person), outfit, character, said-once flags |
| `qamar-face-dad`, `qamar-face-mom` | the cropped parent photos (540×786 JPEG) |
| `qamar-photo` | photo scene, frame, stickers, last 8 photos |
| `qamar-journey`, `qamar-guide` | journey progress, Lulu's intro counters |
| `qamar-stickers`, `qamar-bed`, `qamar-deco`, `qamar-mute` | album (with `found`: the discovery stickers already given), bedtime timer, season mode, mute |
| `qamar-hints` | `'0'` when the parents turned Lulu's hints off |
| `qamar-works-seen`, `qamar-works-mig` | newest memory already seen (the lawn frame glows otherwise); photos copied into «ذكرياتي» once |
| `qamar-garden` | the garden (see `GARDEN`) |
| `qamar-learn` | how far each learning game has grown with her: `{ game: { lv: 0–3, n: games won, up: 1 when it just grew } }` |
| `qamar-bedvoice` | length and date of the bedtime recording |

Old saves are migrated on load. For example, a pre-customers `qamar-girl` becomes `people.girl`, and photos taken before «ذكرياتي» existed join it.

**Backup.** The parents corner (behind the grown-ups' number) exports all of the above into one `qamar-backup-YYYY-MM-DD.json`: `{ app: 'alwan-qamar', v: 1, t, ls: { qamar-*/kidcolor-* keys }, pages: { name: dataURL }, works: [{ kind, page, t, blob: dataURL }] }`. Import checks the file, asks before replacing, restores and reloads. Files leave the game through `offerFile()`: the claude.ai artifact's `downloads` capability when it runs there, the share sheet on a touch screen, a plain download elsewhere. The share sheet only opens straight from a tap, so on a touch screen the export takes two taps («تصدير», then «حفظ الملف»).

## The garden and the drawings that come alive

Every new finished drawing plants a flower in its main colour along the front of the house (22 slots, filled from the path outwards, the oldest replaced when full); every learning game won brings a butterfly (three fly round the roof). When she finishes an animal page (or the flower or the car), `garden.js` cuts her colouring out along the black outline: a flood fill from the page edge on the line barrier, at a quarter size, gives the paper around the drawing, which becomes transparent. The cut-out flies off the page towards the house, and lives in the garden: walkers, a hopping rabbit, the turtle, the car, the duck, the fish in a bowl, her flower in the path and her butterfly round the roof. Everything in the garden is drawn inside the house picture (house units 1000 × 720), always below the rooms, so it never covers a button. What is new since the last visit grows in front of her eyes and Lulu points it out.

## The learning games

The balloons on the lawn open 15 games, each a big picture on the choice screen that says its name: colours, shapes, animals, big and small, numbers (١ to ١٠, finding the number and counting things by touching each one), the 28 Arabic letters (each found letter shows its picture and word, «القاف… قمر!»), نكتب (a big dotted letter or number to colour in with a finger), memory cards, shadows, the girl's eyes, nose, mouth, hair, cheeks, hands and feet, what comes next, which one is different, what each animal eats, who says «مياو», and faces.

- **No failing, no timer.** A wrong touch says what it touched and Lulu asks again; after two misses the right one glows. Five rounds (memory: one board), then the party and a butterfly for the garden.
- **Growing with her.** Each game has four levels (more to choose from, look-alike colours and letters, the same colour for all shapes, longer patterns). A win with at most one miss moves it up and Lulu says «يلا نصعّبها شوي!» the next time; six misses or more move it down. The first four start at level 1 once she has played them.
- **Speech.** A line is either one recording or `{ t, parts }`: the whole sentence, and the recorded pieces that say it («وين حرف…» + «الباء»). `cgVoice()` plays Lulu's recording when it exists and otherwise the device's Arabic voice (`ttsSay`, a female voice first when the device has one). All of them are recorded now; the device voice is only a safety net for a line added later and not yet recorded.
- **Letters and numbers** are drawn with the bold QamarDisplay subset, centred on their own ink (`GLYPH_BOX`, measured once from the font).

## The home world

The home is one picture, not a page of buttons: a fixed world canvas that `layoutHome()` (house.js) scales to the screen as a whole and centres; the sky and the lawn reach past its edges, so any spare space is more sky or more grass. There are four shapes of it in `WORLD.LAY` (world.js): 1180 × 820 lying down, 820 × 1180 standing up, and for phones 660 × 1340 and 1476 × 720. Each one places the same things: the house (still in its own 1000 × 720 units, so the rooms and the garden stay where they were), the porch whose door is «يلا نتجهز», the balloons for the learning games, the easel for «ذكرياتي», the album on its stump, the girl, Lulu on her stone, and the stepping-stone path.

- **Only what really happened.** The easel shows her newest drawing or photo, and stays empty until there is one. New stickers and new drawings show as a few sparkles on the book and the easel, never as a red number. The garden draws exactly what is in `GARDEN`.
- **Time of day.** `#home[data-time]` is `day`, `dusk` from two minutes before the bedtime the parents set (`bedtime.js`), and `night` while she sleeps; waking up brings the day back over six seconds. With no bedtime set it stays day.
- **Drawn, not emoji.** The tap surprises (hearts from the chimney, butterflies from the bushes, stars from the sun, flowers on the lawn) are small SVG drawings from world.js.
- **Lettering.** The greeting, the room plaques and the porch sign use a subset of Baloo Bhaijaan 2 (SIL Open Font License) embedded in template.html, holding only the letters of those words. If a label changes, make a new subset that includes its letters (`pyftsubset` with `--layout-features='*'`), or the new letters fall back to the system font.
- **The camera.** A room door still flies the camera into its room: `zoomT()` (shell.js) converts the room's place in the world through the world's scale (`WORLD_FIT`).

## Install as an app

On `https` (GitHub Pages) and at the top level, `pwa.js` links `manifest.webmanifest` and the icons and registers `sw.js`. The service worker caches the page and icons under `qamar-<build id>` (the build id is the page's hash, so every build refreshes it): the page network-first, the rest cache-first. Inside the claude.ai viewer and from `file://` none of this runs. A home-screen app keeps its own storage, separate from the browser's, so moving progress between them goes through the backup file.

## Voice pipeline (`el/`)

1. `python3 el/make_batches.py` (run from the project root) groups the lines into `el/batches.json`:
    - one line per text line
    - a delivery tag on each line: `[cheerful]`, `[excited]`, `[curious]` or `[softly]`
    - vowel marks only where the reading is ambiguous
2. Generate each batch with ElevenLabs:
    - model `eleven_v4`
    - voice "Lulu - Alwan Qamar" (`zr9HBT5v3pIy4aHCTXfn`), designed for this game and kept in the ElevenLabs account (the earlier library voice "Lama" was withdrawn by its owner)
    - 2 takes per batch
3. Save each run status JSON as `el/status*.json` and each take as `el/raw/<generation_id>.mp3`.
4. `cd el && python3 cut.py` cuts each line at the quietest point between its word timestamps. It then normalises loudness and encodes 24 kHz mono 40 kbps MP3 into `el/clips/`.
5. `python3 merge.py` writes the clips into `src/voices.json`. Then rebuild.

All 350 lines were recorded again in December 2026 from `el/batches_lulu.json` (every batch file merged into nine prompts); `cut.py` keeps, for each line, the take whose length best fits its letters. New lines can be recorded on their own: put their batches in a separate file and pass it on, for example `python3 cut.py batches2.json clipmap2.json n` and `python3 merge.py clipmap2.json` (`batches2.json` holds the 21 lines added with the colour game and the new pages).

## Compatibility rules (iPad on iPadOS 15.5)

- Don't use `ctx.filter`, regex lookbehind, or other post-2021 browser features.
- `roundRect` is always guarded with a fallback.
- iPad only starts audio on a finger lift. The engine unlocks audio on the first `pointerup` and plays a silent `<audio>` element once, so sound works even with the silent switch on.
- All UI sizes are in `rem`. `setK()` in template.html picks one scale per screen, so every bar and button resizes together. The one exception is inside the home's `.world`: it is laid out in world pixels and scaled as one by `layoutHome()`, so rem there would scale twice.
- `navigator.share` must be called straight from a tap (see *Backup*).
- Dark mode: the page declares `color-scheme: light dark` and keeps its own colours, so Chrome's auto-dark and Samsung Internet's dark mode leave it alone.

## Credits

- Voice: "Lulu - Alwan Qamar", a voice designed for this game with [ElevenLabs](https://elevenlabs.io).
- Home lettering: a subset of [Baloo Bhaijaan 2](https://github.com/EkType/Baloo2), copyright 2019 The Baloo 2 Project Authors, under the SIL Open Font License 1.1 (`src/fonts/OFL-Baloo-Bhaijaan-2.txt`).
- Some sound effects come from [Tux Paint](https://tuxpaint.org) and the freedesktop sound theme, used under their own licenses. The rest are synthesized by `tools/make_sfx.py` or in the game's code.
