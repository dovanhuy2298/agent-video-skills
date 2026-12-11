# Spec reference

```
{ "meta": {size:[240,135], scale:8, fps:30, seed:7, fade_in:.6, fade_out:1.2},
  "duration": 30,
  "timeline": [{t, pal}],            // palettes: day sunset night dawn; crossfade between stops, equal stops = hold
  "scene": {type:"ocean", horizon:60, stars:90, mountains:true, clouds:[{x,y,w,speed}], bodies:[...]},
  "actors": [ {type, from?, until?, ...params} ],
  "music": {tempo, progression:[chords], layers:{arp,bass,lead,hat}} }
```

**Keyframes.** Any numeric param may be a number or `[{t, v, ease}]` (`ease`: linear|smooth|in|out, shapes the move *towards* that key; clamped outside the range).

**Scene `ocean`:** `bodies`: `{kind:"sun"|"moon", radius, x, y}` (x/y keyframes; a body below horizon+14 is hidden, so path it under the horizon to set). Bodies cast glints on the water. Stars appear when the palette's `dark` is high (night).

**Scene `forest`:** pine forest, 3 parallax tree layers + mist + grass ground and path. `scroll` = keyframes in px that pan the world (the hero stays at a fixed screen x while the forest scrolls = walking). `foreground`: [{x, w, par, period}] trunks that pass in front. `walk_y` = feet line (default 118).
**Scene `city_night`:** street + 3 skyline layers; windows light up with the palette's `lit` (day .08, sunset .45, night .62), a few blink. `rain`: {density, speed, slant}. `scroll` as above. `walk_y` default 116.

**Scene `desert`:** 2 parallax dune layers, mesas, cacti + rocks fixed in the world, rippled sand. `scroll`, `walk_y` (default 120).
**Scene `space`:** banded deep sky (palette `space`), dithered nebulae (`nebulae`: n), 3 parallax star layers, shooting stars; planets are bodies `{kind:"planet", radius, ring:true}`. No ground: actors need an explicit `y`.
**Scene `room`:** interior with `floor_y`, a `window` {x,y,w,h} that shows the palette's sky (sun/moon/stars/clouds follow the timeline), and `items`: rug, bed, desk (screen glows), shelf, plant, lamp (glows with `lit`), frame, each `{type, x, y?, w?}`. `walk_y` = floor_y+14.
**Weather** (any outdoor scene, cfg `weather`): `{type:"rain"|"snow", density, speed, slant, color}`. Rooms ignore it.

**Camera** (`camera` at top level): `{zoom, x, y, follow, dx, dy}`; zoom is keyframes but **snaps to integers** (1,2,3...: pixel-perfect, every pixel stays the same size; the change is a hard cut). `follow` = an actor's `id` (sprite, sailboat, car, sea_turtle). Zoom in to make small characters readable.

**Captions** (`captions`: [{from, to, text, pos:"bottom"|"top"|"center", size, color, box, weight}]): Be Vietnam Pro drawn at 1920x1080 over the upscaled picture (diacritics stay readable). Use the same mechanism for title cards (`pos:"center"`, big `size`). Specs with captions render ~4x slower (about 2.6 s per video second: full-res frames).

**World actors:** any actor with `"world": true` has `x` in world coordinates and moves with `scroll` (lampposts, campfire, a resting fox). Without it `x` is a screen position.

**Actors:** `sailboat` {x, y, rider:{sprite, glow, actions:[{from,to,do}]}}; `sea_turtle` {x, waterline, width, height, emerge: keyframes 0..1}; `gulls` {birds:[{x0,y0,speed,t0}]} (layer sky);
`sprite` {sprite, x, y(feet; default walk_y), flip, glow, shadow, actions:[{from,to,do}]} stands any sprite on the ground;
`lamppost` {x, y, height} (glow follows `lit`); `car` {x keyframes, y, dir:1|-1, color} (headlight beam at night);
`campfire` {x, y}; `fireflies` {count, x0,x1,y0,y1} (appear when dark). `from`/`until` limit visibility.

**Sprites** (`lib/pixel/sprites/*.json`; have: girl_red 7x9 [idle wave walk], fox [idle walk sit], cat_black [idle], and 14x20 generated humanoids nomad/astro/kid/wanderer [idle walk wave]).
Make more: `python tools/pixel-art-video.py char NAME --coat hex --hair hex --skin hex --pants hex --hat hood|cap|beanie|none --scarf hex --carry lantern|bag|none` (variety without hand-drawing). Plug in licensed pixel art: `python tools/pixel-art-video.py import SHEET.png NAME --cell 16x24 --anim idle:0 --anim walk:1-4@7 --source URL --license CC0` (an imported sprite without a license fails `check`). Format: `rows` of chars, `legend` (`#hex` tinted by palette lum, `!#hex` never tinted, `@role` palette role), `anchors`, `animations` {name: {fps, frames:[[ [dx,dy,char] ]]}}. A frame may also be `{rows:{"8":"dd...dd"}, px:[...]}` to replace whole rows (legs). `idle` is the fallback.

**Music:** chords `C Am F G Dm` are hand-voiced, any other root/`m` is generated. Layers: `arp{from_bar}`, `bass`, `lead{from_bar, soften_after_s, final_hold}`, `hat{from_bar,to_bar}`. Length = `len(progression)*4*60/tempo`.

**Palettes:** day, sunset, night, dawn, space. **Palette roles** (in `lib/pixel/palette.py`): sky(5), sea_top, sea_bot, hi, light, halo, far, near, cloud, cloud_sh, sail, sail_sh, creature, creature_skin, ground, ground_hi, trunk, leaf_far, leaf_mid, leaf_near, bld_far, bld_near, bld_front, window, asphalt, lamp, sand, sand_hi, sand_sh, rock, cactus, wall, floor, furn, accent, nebula_a, nebula_b, planet, lum, dark, lit. (Roles added after the first three scenes are derived from a day colour automatically for every palette.)
