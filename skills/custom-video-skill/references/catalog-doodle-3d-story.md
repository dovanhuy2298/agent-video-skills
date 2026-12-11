# Catalog: doodle-3d-story

Paths are relative to the skill folder (the fork's folder if you forked). "Starter" means `assets/starter/`, the project template copied by `scripts/new-project.mjs`. Edits to the starter apply to **new** projects; an existing video project picks them up with `build-story.mjs --refresh`.

Read first: `SKILL.md`, `references/workflow.md`, `references/extending.md` (the skill's own guide for adding places, actions, props, diagrams).

## Where each customization lives

| User wants | Change here | Level |
|---|---|---|
| **Narration language** (vi/en) | `scripts/narrate.mjs` default `--lang`; `references/script-craft.md` (words per second); Vietnamese keyword lists in `scripts/acts-grammar.mjs` (`VERBS`, `ITEM_WORDS`) and the `need` pairs in `scripts/check-script.mjs` are written for Vietnamese. A new script language needs those keyword lists translated, otherwise action matching and checks will not fire. | medium |
| **Voice** | `docker/tts-local/synth.py` (repo-level, not in the skill): English = Kokoro voice `am_puck`, Vietnamese = VieNeu default preset. Another Kokoro voice is a one-word change; a new language needs a new model and image rebuild. Bring-your-own audio: skip `narrate.mjs`, put `narration/narration.mp3` and `narration/cues.json` (word timings) in the project. | easy / hard |
| **Part length** (D: 10-15 min, ~4.1 words/s) | `references/script-craft.md`, `references/workflow.md`; mention in `SKILL.md` if stated there. Grep for "10-15" and "2500" to catch every place. | easy |
| **Fonts** | `assets/fonts/` and `assets/starter/assets/fonts/` (keep both in sync), `@font-face` and `font-family` in `assets/starter/index.html`, font notes in `references/visual-style.md`. Font must support the language's diacritics and allow commercial use; copy its license next to the files. | easy |
| **Colors, caption / narration chip, name bubbles** | CSS block at the top of `assets/starter/index.html` (`.chip`, `.bub`, etc.) | easy |
| **Resolution / aspect ratio** | `data-width`, `data-height` on the root in `assets/starter/index.html` (D: 1920x1080), `package.json` render script (`--fps 30`, `--crf`). Vertical 9:16 also needs camera and layout checks in `assets/starter/js/scene.js` and `assets/story-auto/engine.js`; test with a snapshot. | medium |
| **Characters** (names, outfits, catchphrases, camps) | `assets/story-auto/cast-default.json` (a project can override with its own `cast.json`); drawing in `assets/starter/js/actor.js`; writing rules in `references/character-depth.md` | easy |
| **New place / terrain** | `assets/starter/js/world.js` (`marks`, `places`), `assets/starter/js/scene.js` (`hgt`, colors, decor). Steps: `references/extending.md` section 1 | medium |
| **A different environment kit** (forest, city, island, indoor) | copy `scene.js` as a new kit with the same `GL.update(t)` contract; extending.md section 1 item 3 and `references/visual-style.md` | hard |
| **New action or prop** | `ACTS`, `ITEMS`, `DEFAULT_HOLD` in `assets/starter/js/actor.js`; keywords in `scripts/acts-grammar.mjs`; preview poses with `node scripts/pose-gallery.mjs`. extending.md section 2 | medium |
| **Explainer diagram** | `TEMPLATES` in `assets/story-auto/inset.js` (rules in extending.md section 3: GSAP tweens only, at most 4 captions of 40 characters) | medium |
| **Story flow, gates, who approves what** | `references/workflow.md` (10 steps, gates A-D), the "Luồng" list in `SKILL.md` | easy |
| **Interview questions** | `references/interview.md` | easy |
| **Hook and retention rules** | `references/hook.md`, research notes in `references/research/` | easy |
| **Sourcing strictness** | `references/knowledge.md`, "Quy tắc xuyên suốt" in `SKILL.md` | easy |
| **Script format** | `references/script-template.md`, `scripts/check-script.mjs` (validator must match any format change) | medium |
| **Thumbnail** | `assets/thumbnail/template.html`, `references/thumbnail.md`, `scripts/make-thumbnail.mjs` | easy |
| **Publish pack** (title, description, tags) | step 9 in `references/workflow.md` | easy |
| **Lessons / house rules** | `references/lessons.md` (the skill's own list of past mistakes), or a "House rules" section in the fork's `SKILL.md` | easy |

## Known limits to tell the user up front

- The only built-in 3D kit is a desert with two camps; other settings are new work.
- Available actions: walk, run, carry, drag, pick up/scoop, place, dig, hammer, drink, wipe, look, point, write, sit, lie, cheer, shiver, argue, wave. Not available: climb, throw, hug, cook, multiple props at once.
- Only one explainer diagram exists (`bay-hoi`).
- Docker + GPU are needed for local narration.

## Verify

1. `node scripts/check-script.mjs <a 2-scene test script.md>` returns 0 errors (when script rules or keywords changed).
2. Make a scratch project: `node scripts/new-project.mjs <scratch-dir> --install`, then `npx hyperframes check <scratch-dir>`.
3. 15-second test: `references/extending.md` section 5 (two scenes, narrate, `prep-part`, `build-story`, `hyperframes snapshot`, render only if the snapshot looks right).
4. For visual changes, view the snapshot contact sheet. For font changes, check diacritics are not cut and text fits the chip. For pose changes, run `scripts/pose-gallery.mjs`.
5. Delete the scratch project afterwards.
