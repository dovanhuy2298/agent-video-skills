# Catalog: pixel-art-video

Paths are relative to the skill folder unless they start with `lib/` or `tools/`: those belong to the **engine**, which lives in the working project root (`lib/pixel/`, run through `tools/pixel-art-video.py`), not inside the skill. A video is a `spec.json`; the engine draws at 240x135 and scales 8x with nearest-neighbour to 1920x1080.

**Important:** the engine is shared. A fork of the skill (`scripts/fork-skill.mjs`) copies only the skill folder, so engine edits (`lib/pixel/...`) also change the original skill and every other fork that runs in the same project. Tell the user this. If they want an isolated engine, copy `lib/pixel` and `tools/pixel-art-video.py` into a separate project folder and customize there.

Read first: `SKILL.md`, `references/spec.md`, `references/extending.md`, `references/visual-style.md`.

## Where each customization lives

| User wants | Change here | Level |
|---|---|---|
| **Colors / time-of-day looks** | `_RAW` and `DERIVED` in `lib/pixel/palette.py` (new palette: copy `day`, fill every role; `dark` drives stars and lantern glow) | easy |
| **New scene** (cave, village, underwater, train...) | `lib/pixel/scenes.py`: subclass `_Sky`, implement `back(ctx)`; steps in `references/extending.md`. Existing scenes: ocean, forest, city_night, desert, space, room | medium |
| **New actor** (boat, bird, car, fire...) | `lib/pixel/actors.py`, `@actor("name", layer=...)`; read params via `val(cfg.get(k), ctx.t)` so they can be keyframed | medium |
| **Characters** | parametric people: `python tools/pixel-art-video.py char NAME --coat ... --hair ... --hat ... --carry ...`; stored as JSON in `lib/pixel/sprites/` | easy |
| **Use your own sprite art** | `python tools/pixel-art-video.py import SHEET.png NAME --cell WxH --anim ... --source ... --license ...` (only art with a license that allows commercial video; the command records source and license) | easy |
| **Music** (tempo, chords, layers arp/bass/lead/hat) | `music` block in the spec (`tempo`, `progression`, `layers`); new chords or melodies in `FIXED` / `MEL` in `lib/pixel/music.py` | easy / medium |
| **Text, captions, thumbnail style** | `lib/pixel/text.py`, fonts in `lib/pixel/fonts/` (must cover the language's diacritics and allow commercial use; add the license file) | easy |
| **Resolution / pixel scale** | internal size and scale factor in `lib/pixel/render.py` and `lib/pixel/core.py`; check scene layouts after any change | medium |
| **Spec rules and lint** | `lib/pixel/check.py` (what `check` accepts), `lib/pixel/outline.py` (outline table checker) | medium |
| **Workflow, gates, interview** | `references/workflow.md`, `references/interview.md`, the "Luồng" list in `SKILL.md` | easy |
| **Rules the user always wants** (content bans, style bans, publishing wording) | "Quy tắc xuyên suốt" in `SKILL.md`, or a "House rules" section in the fork's `SKILL.md` | easy |
| **Project scaffold** (files created for each new video) | `scripts/new-project.py` | easy |

## Known limits to tell the user up front

- Characters are code-drawn 14x20 people; sprites larger than ~20 px, speaker-labelled dialogue boxes, particles other than rain and snow, and a built-in TTS/Whisper connection do not exist yet.
- The agent cannot hear the music; the user has to listen and give notes.
- Render time is about 0.65 s per video second (about 2.6 s with captions).

## Verify

1. `python tools/pixel-art-video.py check lib/pixel/examples/<each>.json` passes for every bundled example (older specs must still work after an engine change).
2. `python tools/pixel-art-video.py sheet <spec> <out.png> 6` and look at the contact sheet: characters readable, nothing overlapping, colors as intended.
3. `python tools/pixel-art-video.py render <spec> <out.mp4> --from 0 --to 10` for a 10-second preview only.
4. Needs `numpy`, `Pillow` and `ffmpeg`.
