# Extending the library (do this instead of one-off code)

- **New palette:** add to `_RAW` in `lib/pixel/palette.py` with every role (copy `day`). `dark` 0..1 drives stars and lantern glow, `lum` tints sprites.
- **New scene** (desert, space, interior, ...): in `lib/pixel/scenes.py` subclass `_Sky` (sky, bodies, stars, clouds, scroll for free), implement `__init__(cfg,W,H,seed)`, `back(ctx)` (everything behind actors; call `self.draw_sky(ctx)` first), optional `water(ctx)` (drawn between sky-layer and front actors), optional `overlay(ctx)` (drawn last: rain, foreground trunks), set `walk_y`, decorate `@scene("name")`. Use `_hash(...)` for stable per-item randomness. Existing: ocean, forest, city_night. Use only palette roles so every time of day works.
- **New actor:** in `lib/pixel/actors.py`, `@actor("name", layer="front"|"sky")`, `fn(ctx, cfg)`; read params with `val(cfg.get(k), ctx.t)` so any can be keyframed. Draw characters through `sprites.draw`, not hard-coded pixels.
- **New sprite:** a JSON file in `lib/pixel/sprites/`. Prefer a ready asset converted into this format; record its license in the video's assets evidence.
- **New chord/melody:** `FIXED`/`MEL` in `lib/pixel/music.py`.
- After any change: re-run `check` + `sheet` on `lib/pixel/examples/*.json` to confirm older specs still render the same.
- Existing scenes: ocean, forest, city_night, desert, space, room. Not built yet: dialogue boxes with speaker names, particles beyond rain/snow (embers, petals, fog), more scene kinds (cave, underwater, village, train), sprites larger than ~20 px, per-sprite scale, animated PNG import beyond fixed grids, parallel chunk rendering for long videos, TTS/Whisper wiring.

- New palette roles: add them to `DERIVED` in `lib/pixel/palette.py` (one day colour; every palette derives its own) instead of editing each palette by hand.
- Rendering a scene that has no ground: set `has_ground = False` on the class; `check` then demands an explicit `y` for ground actors.
