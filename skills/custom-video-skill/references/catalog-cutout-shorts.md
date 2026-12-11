# Catalog: cutout-shorts

Paths are relative to the skill folder unless they start with `lib/` or `tools/`: those belong to the **engine**, which lives in the working project root (`lib/toon/`, run through `tools/toon-video.py`), not inside the skill. A Short is a `spec.json` in `shorts/NNN-slug/`; the engine draws 720x1280 at 30 fps (supersampled) and outputs 1080x1920.

**Important:** the engine is shared. A fork of the skill (`scripts/fork-skill.mjs`) copies only the skill folder, so engine edits (`lib/toon/...`) also change the original skill and every other fork in the same project. The engine also reads its font from `lib/pixel/fonts/`. Tell the user. If they want an isolated engine, copy `lib/toon`, `lib/pixel` and `tools/toon-video.py` into a separate project folder and customize there.

Read first: `SKILL.md`, `references/spec.md`, `references/library.md`, `references/extending.md`, `references/story-craft.md`.

## Where each customization lives

| User wants | Change here | Level |
|---|---|---|
| **Story formula, series format, tone** | `references/story-craft.md`, the "Quy trình" and "Quy tắc xuyên suốt" parts of `SKILL.md` | easy |
| **Length and pacing** (D: 15-35 s, 5-7 lines, 55-75 words) | `check` command in `tools/toon-video.py` (the 15-35 s window and the words-per-second estimate), plus the numbers in `SKILL.md` and `references/story-craft.md`. Grep for "55-75" and "15-35" to catch every place. | easy |
| **Backgrounds** (D: color, gradient, hearts, hallway, classroom, room, street, office, night, kitchen) | `lib/toon/scenes.py`; steps in `references/extending.md` | medium |
| **Characters** (doll presets ti, thay, crush, me, boss, kid, friend; animals cat, dog, mouse) | presets and drawing in `lib/toon/rigs.py`; any spec can also define a custom outfit, hair, colors, glasses and skin directly | easy (in spec) / medium (new rig) |
| **Moods / faces** (happy shock panic jaw deadpan neutral sad angry) | `lib/toon/rigs.py` | medium |
| **Widgets** (phone, bubble, card, rows, text, stamp, ring, hearts, counter, shape, flash) | `lib/toon/widgets.py`; new widget = new function plus registration, documented in `references/library.md` | medium |
| **Captions** (size, position, color per voice, badge) | `caption` block and `voices` in the spec; drawing code in `lib/toon/engine.py`. Keep text out of the Shorts UI zones (y > 1030 and y < 150) unless the user decides otherwise. | easy / medium |
| **Font** | `FONT` in `lib/toon/core.py` (currently Be Vietnam Pro ExtraBold from `lib/pixel/fonts/`); the font must cover the language's diacritics and allow commercial use; ship its license file next to it | easy |
| **Voice** | `lib/toon/audio.py` and `lib/toon/synth_lines.py` (VieNeu in the `tts-local` container, one voice varied by pitch). Another language or voice needs a new model in `docker/tts-local`; bring-your-own audio is a bigger change to `audio.py`. | hard |
| **Music and sound effects** | synthesized in `lib/toon/audio.py` (sfx names are listed in `references/library.md`) | medium |
| **Resolution / aspect ratio** (9:16) | `W`, `H`, `FPS` in `lib/toon/core.py`; every scene and widget is laid out for 720x1280, so another ratio means relaying them out | hard |
| **Project scaffold** | `scripts/new-project.py` (creates the folder; `--example` copies an example spec) | easy |
| **Publishing pack** (title, description, tags, pinned comment, funnel link) | step 6 of the flow in `SKILL.md` | easy |
| **Lessons / house rules** | `references/lessons.md`, or a "House rules" section in the fork's `SKILL.md` | easy |

## Known limits to tell the user up front

- Characters are static dolls with face changes, shake, tilt and slide; no separate arms or legs, so no walking or waving.
- One TTS voice, varied by pitch only, with limited emotion.
- Music and SFX are simple synthesized sounds. The agent cannot hear them, so the user must listen and give notes.
- No automatic thumbnail.
- A silent draft (`--fake`) works without Docker; the real voice needs Docker and a GPU.

## Verify

1. `python tools/toon-video.py check <project dir>` and for the bundled examples: `lib/toon/examples/chat-nham-nhom`, `lib/toon/examples/me-goi-ho-ten` (older specs must still pass after an engine change).
2. `python tools/toon-video.py sheet <dir> --fake` (one frame per line, no Docker) and look at the sheet: captions not covering faces or bubbles, no overlapping widgets, nothing cut at the edges.
3. `python tools/toon-video.py still <dir> <seconds...> --fake` for a closer look at a specific moment.
4. With Docker: `tts`, then `render <dir> --from S --to S` for a short preview with sound. Do not render the full Short to test a customization.
5. Needs `numpy`, `Pillow` and `ffmpeg`.
