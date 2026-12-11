# Catalog: relief-map-video

Paths are relative to the skill folder (the fork's folder if you forked). The starter is `assets/starter/`; `scripts/new-project.mjs` copies it and downloads terrain. Per-video content (places, routes, timing) lives in the project's `scenario.js`, not in the skill. The skill-level things to customize are defaults, look and rules.

Read first: `SKILL.md`, `references/scenario-schema.md`. This skill reuses the HyperFrames conventions in `editorial-explainer/references/hyperframes.md`, so a fork keeps depending on the installed `editorial-explainer`.

## Where each customization lives

| User wants | Change here | Level |
|---|---|---|
| **Map palette** (elevation colors, sea color, paper haze) | `terrain.reliefPalette`, `terrain.water`, `look.haze` defaults in `assets/starter/scenario.js`; defaults documented in `references/scenario-schema.md` and `SKILL.md` | easy |
| **Hillshade strength, relief flatness, contours** | `terrain.shadeExag`, `terrain.flat`, `terrain.exaggeration` in `assets/starter/scenario.js`; shading code in `assets/starter/js/scene.js` | easy (values) / medium (code) |
| **Atmosphere** (fog, vignette, grain, drift) | `look.*` in `assets/starter/scenario.js` | easy |
| **Camera defaults** (pitch 50-65 for relief, distance, easing, speed) | example `camera[]` in `assets/starter/scenario.js`; guidance in `SKILL.md` and `references/scenario-schema.md` | easy |
| **Flags and emblems** | emblem list in `references/scenario-schema.md` (`red-banner`, `yellow-banner`, `stripes-star`, `red-star`, `plain`); drawing code in `assets/starter/js/scene.js`. New emblem = add a drawing function and register the name, then document it. | medium |
| **Route style** (glow vs arrow, colors, particle speed) | `routes[]` options in the schema; rendering in `assets/starter/js/scene.js` | easy / medium |
| **Overlay styling** (stat numbers, clock, cards, callouts, place chips) | CSS in `assets/starter/index.html`; the schema lists each layer | easy |
| **Label language / place-name style** | text in `scenario.js` is free text; fonts in `assets/starter/index.html`; credit line rule in `SKILL.md` | easy |
| **Resolution / aspect ratio** (D: 1920x1080) | `data-width`, `data-height`, scenario `width`/`height`/`uiWidth`; vertical needs camera re-check | medium |
| **Terrain detail and tile area** | zoom table and bbox rule in `SKILL.md` step 3; limits (120 tiles, 4096 px) in `scripts/fetch-terrain.mjs` | easy (docs) / medium (limits) |
| **Data source** (other elevation or map tiles) | `scripts/fetch-terrain.mjs` and `scripts/fetch-osm.mjs`; credit text in `assets/starter/assets/SOURCES.txt`. Paid-license tiles must not be used for monetized video; confirm the license with the user and record it. | hard |
| **Narration sync** | `scripts/narration-beats.mjs` (beat timing), `scripts/add-narration.mjs` (mux, `--start`, `--offset`) | easy |
| **Voice** | not owned by this skill: `docker/tts-local/synth.py` at repo level (Kokoro EN, VieNeu VI) or bring your own `narration.mp3` | easy / hard |
| **Workflow, rules, legal notes** | "Quy trình", "Bẫy đã gặp", "Nội dung và pháp lý" sections of `SKILL.md` | easy |

## Things not to undo without telling the user

`SKILL.md` records design decisions that were approved earlier: relief mode is the recommended look, the old plain 3D mode was rejected as looking fake, diorama style belongs to `editorial-explainer`, and tiles with paid licenses are excluded for monetized video. If the user wants to reverse one, confirm explicitly and record it in `CUSTOMIZATIONS.md`.

## Verify

1. `node scripts/new-project.mjs <scratch-dir> --bbox W,S,E,N --zoom 8 --install` with a small bbox (needs network for tiles; zoom 8 keeps it small).
2. `npx hyperframes check <scratch-dir>`.
3. `npx hyperframes snapshot <scratch-dir> --at 0,5,10,20` and look at the contact sheet: map edges not exposed, text not clipped or overlapping, flags and routes appear at the right time.
4. For a real render check, lower `data-duration` temporarily and render a few seconds; restore it afterwards.
5. Delete the scratch project.
