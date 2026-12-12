# Alwan Qamar (ألوان قمر): source

A colouring and beauty-salon game for a 3-year-old. It builds into a single self-contained file, `dist/index.html` (about 2.2 MB), that holds:

- all the code and icons
- the colouring pages
- 163 voice clips
- 17 sound effects

It runs in any modern browser, including Safari on iPadOS 15.5, and needs no server or install.

## Quick start

| What | How |
| --- | --- |
| Play | Online at https://f900le.github.io/Alwan-qamar/ , or open `dist/index.html` in a browser. |
| Build | Run `python3 build.py`, which writes `dist/index.html`. |
| Test | Run `npm install`, then `node tests/t_regress.js`. Tests need Chromium; set `CHROME=/path/to/chrome` if it isn't at the default path. |

`build.py` does two checks when it builds:

- It refuses to build if two modules declare the same top-level name. All modules share one script, so a duplicate silently overwrites the first.
- It reports any line in `lines.json` that has no recorded clip.

## Layout

```
build.py               concatenates everything into dist/index.html (26 lines)
src/template.html      page markup + CSS + the colouring room + shared engine (1348)
src/salon_core.js      room framework (defineRoom), the hand, nails, nail art (849)
src/dress.js           full-body figure, wardrobe, clothes room, photo room (594)
src/girl.js            customers model, face/hair drawing, hair room, makeup room (545)
src/guide.js           Lulu the guide, spoken button names, ghost hand, journey (306)
src/house.js           the dollhouse home screen: SVG house, room art, layout (305)
src/scenes.js          room backgrounds drawn once into cached canvases (238)
src/life.js            the living girl: blinks, gaze, reactions, hair spring (158)
src/surprises.js       hidden tap surprises in rooms and around the house (119)
src/occasions.js       Ramadan/Eid: kaftan, lantern, photo backdrops, house deco (118)
src/bedtime.js         play timer, yawn warning, night scene, lullaby (109)
src/icons.js           the custom SVG icon set (105)
src/shell.js           home screen behaviour, zoom in/out of rooms, parents corner (99)
src/customers.js       customer picker, Mum/Dad photo pick + crop (78)
src/stage.js           the dance stage and its synthesized tune (74)
src/album.js           sticker album and the earned-sticker animation (50)
src/handgeom.js        precomputed hand outline geometry (1 long line)
src/animals.json       the 10 colouring pages as shape data
src/voices.json        163 voice clips: { "exact Arabic text": base64 MP3 }
src/sfx.json           17 sound effects as base64 MP3
src/lines.json         voice line list [text, voweled text] (134 lines)
src/elevenlabs_todo.json  stand-in sounds still to record, with descriptions
el/                    the ElevenLabs voice pipeline (see below)
tools/make_sfx.py      builds sfx.json (Tux Paint + freedesktop recordings + synthesized)
tools/record.py        legacy: the old edge-tts voice recorder (Noura), kept for reference
tests/                 Playwright scripts (t_*.js), one per feature area
dist/index.html        the built game
index.html, .nojekyll  GitHub Pages: the site root forwards to dist/
```

## How the pieces fit

- **One shared script, no imports.** `build.py` inlines the salon modules in this fixed order: handgeom, salon_core, girl, dress, life, scenes, house, shell, surprises, stage, occasions, customers, guide, album, bedtime. Later modules use globals from earlier ones, so the order matters.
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

  `G.hair`, `G.face` and `G.said` are accessors onto `G.people[G.cur]`, so room code always edits the current customer.

## Saved data (per device, in the browser; nothing leaves the device)

| Key | Contents |
| --- | --- |
| IndexedDB `kidcolor` / `pages` | one PNG per colouring page |
| `kidcolor-page`, `kidcolor-room`, `kidcolor-when` | last page, last room, when the game was left (reopen within 10 min returns to that room) |
| `kidcolor-guide` | the "inside the lines" switch |
| `qamar-salon`, `qamar-look`, `qamar-nailpng-0..4` | nails state, skin/build, each nail's drawn art |
| `qamar-girl` | customers (hair, face per person), outfit, character, said-once flags |
| `qamar-face-dad`, `qamar-face-mom` | the cropped parent photos (540×786 JPEG) |
| `qamar-photo` | photo scene, frame, stickers, last 8 photos |
| `qamar-journey`, `qamar-guide` | journey progress, Lulu's intro counters |
| `qamar-stickers`, `qamar-bed`, `qamar-deco`, `qamar-mute` | album, bedtime timer, season mode, mute |

Old saves are migrated on load. For example, a pre-customers `qamar-girl` becomes `people.girl`.

## Voice pipeline (`el/`)

1. `python3 el/make_batches.py` (run from the project root) groups the lines into `el/batches.json`:
    - one line per text line
    - a delivery tag on each line: `[cheerful]`, `[excited]`, `[curious]` or `[softly]`
    - vowel marks only where the reading is ambiguous
2. Generate each batch with ElevenLabs:
    - model `eleven_v4`
    - voice "Lama - Youthful" (`2RafFuS0Cw1Tg2XUL2au`)
    - 2 takes per batch
3. Save each run status JSON as `el/status*.json` and each take as `el/raw/<generation_id>.mp3`.
4. `cd el && python3 cut.py` cuts each line at the quietest point between its word timestamps. It then normalises loudness and encodes 24 kHz mono 40 kbps MP3 into `el/clips/`.
5. `python3 merge.py` writes the clips into `src/voices.json`. Then rebuild.

## Compatibility rules (iPad on iPadOS 15.5)

- Don't use `ctx.filter`, regex lookbehind, or other post-2021 browser features.
- `roundRect` is always guarded with a fallback.
- iPad only starts audio on a finger lift. The engine unlocks audio on the first `pointerup` and plays a silent `<audio>` element once, so sound works even with the silent switch on.
- All UI sizes are in `rem`. `setK()` in template.html picks one scale per screen, so every bar and button resizes together.

## Credits

- Voice: "Lama - Youthful", generated with [ElevenLabs](https://elevenlabs.io).
- Some sound effects come from [Tux Paint](https://tuxpaint.org) and the freedesktop sound theme, used under their own licenses. The rest are synthesized by `tools/make_sfx.py` or in the game's code.
