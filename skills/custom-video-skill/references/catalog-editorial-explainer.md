# Catalog: editorial-explainer

Paths are relative to the skill folder (the fork's folder if you forked). Per-video material (script, photos, documents) lives in the video project. Skill-level customization covers visual branches, templates, typography, toolkits and rules.

Read first: `SKILL.md` ("Chọn ngôn ngữ hình ảnh" lists the visual branches), `references/hyperframes.md` (technical rules for the renderer), `references/reference-analysis.md`.

## Where each customization lives

| User wants | Change here | Level |
|---|---|---|
| **Choose or retire visual branches** (evidence/map, editorial collage, archival scrapbook, red documentary, battle-map diorama) | "Chọn ngôn ngữ hình ảnh" in `SKILL.md`; branch details in `references/approved-red-documentary.md` and `references/battle-map-diorama.md` | easy |
| **A new visual branch** | add a short section in `SKILL.md` (palette, textures, typography, motion, when to use) plus a reference file in `references/` with approved rules; add example compositions under `assets/hyperframes-starter/compositions/` | medium |
| **Paper texture, colors, grain** | `assets/hyperframes-starter/compositions/paper.html`, `assets/hyperframes-starter/assets/paper.png` (replace with your own file; record its source in `assets/hyperframes-starter/assets/SOURCES.txt`) | easy |
| **Typography** | font rules in the "Chất liệu và sự chính xác" section of `SKILL.md`; fonts and CSS in the starter compositions. Fonts must cover your language's diacritics and allow commercial use. | easy |
| **Highlight / evidence / map compositions** | `assets/hyperframes-starter/compositions/evidence.html`, `map.html`; `assets/hyperframes-starter/index.html` | medium |
| **Motion** (camera moves, highlight timing, transitions) | `references/motion-recipes.md`, GSAP timelines inside the compositions | easy / medium |
| **Map toolkit** (projection, symbols, diorama scenes) | `assets/map-toolkit/` (`build.py`, `geo_project.py`, `common.css`, `symbols.frag.svg`, example scenes). Python 3.10+ needed to run. | medium |
| **Resolution / aspect ratio** (starter D: 1280x720) | `data-width`, `data-height` in `assets/hyperframes-starter/index.html` and each composition; re-check layouts | medium |
| **Audio finishing** (Premiere workflow, QA) | `references/premiere-audio-finishing.md`, `references/audio-pipeline-qa.md`; for a different editor, rewrite those two files with the user's steps | easy |
| **Thumbnail** | `assets/thumbnail-toolkit/template.html`, `make_thumbnail.py`, `references/thumbnail.md` | easy |
| **Content and sourcing rules** (credits, no fake quotes, no brand logos) | "Chất liệu và sự chính xác" in `SKILL.md` | easy |
| **House rules** | a "House rules" section in the fork's `SKILL.md` | easy |

Notes:

- The skill must not copy Vox's brand or logo or claim to be Vox's work. If the user rebrands the style under another name, also change the `name:` and display text (the fork script handles the `name:`; edit the title and `agents/openai.yaml` text by hand).
- `agents/openai.yaml` holds the display name and default prompt that Codex shows; update it if the fork's purpose changes.
- `references/approved-red-documentary.md` records an earlier approved result; keep its history, add new decisions below it instead of rewriting.

## Verify

1. Copy `assets/hyperframes-starter/` to a scratch folder, `npm install`, then `npx hyperframes check <scratch>` (lint) and `npx hyperframes snapshot <scratch> --at 0,3,6,9`.
2. Look at the snapshot: text fits, highlights land on the right words, no clipped edges, textures are low-contrast enough for the text to stay readable.
3. For motion changes, scrub the preview forward and back and confirm the same timestamp renders the same frame (rule in `SKILL.md`, "Kiểm tra và bàn giao").
4. For thumbnail changes, build one A/B pair with `make_thumbnail.py` from a short test frame.
5. Delete the scratch folder.
