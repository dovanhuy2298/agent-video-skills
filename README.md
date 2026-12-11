# Video skills for AI coding agents

**English** | [Tiếng Việt](README.vi.md)

Five video skills (plus one that customizes them) that turn an idea into a finished YouTube video (MP4), rendered with [HyperFrames](https://www.npmjs.com/package/hyperframes). They work with **Claude Code, Codex, OpenCode and Antigravity**, because all four read skills as folders containing a `SKILL.md`.

> The skill instructions and the default narration are in **Vietnamese**. The workflows are topic-agnostic, and an English voice is supported (Kokoro). Your agent can follow the Vietnamese instructions, and you can talk to it in any language.

| Skill | What it makes | Look |
|---|---|---|
| [`what-if-toon`](skills/what-if-toon) | "What if…?" animated stories with real survival or practical knowledge: full multi-part script, narration, subtitles, thumbnail | Doodle characters walking and working in a 3D night scene |
| [`map-3d-history`](skills/map-3d-history) | History or campaign map videos on real terrain | Relief 2.5D map, tilted camera, glowing march routes, flags, big numbers |
| [`pixel-video`](skills/pixel-video) | 8-bit pixel art videos with chiptune music: scenes, characters and a soundtrack described in one JSON spec, rendered by a shared engine | Retro pixel art, upscaled to 1080p |
| [`short-toon`](skills/short-toon) | Vertical 9:16 YouTube Shorts: 2D cut-out characters, first-person stories with a twist, chat and dialogue scenes, synthetic voice, music and sound effects, from one JSON spec | Flat cut-out dolls and animals, big captions |
| [`vox-style`](skills/vox-style) | Documentary explainers with maps, highlighted documents and collage | Paper texture, cut-out photos, typography, plus an audio finishing workflow |


### Previews

| | |
|---|---|
| ![what-if-toon preview](docs/media/what-if-toon.webp)<br>`what-if-toon` · [▶ with sound](docs/media/what-if-toon.mp4) | ![map-3d-history preview](docs/media/map-3d-history.webp)<br>`map-3d-history` · [▶ with sound](docs/media/map-3d-history.mp4) |
| ![pixel-video preview](docs/media/pixel-video.webp)<br>`pixel-video` · [▶ with sound](docs/media/pixel-video.mp4) | ![vox-style preview](docs/media/vox-style.webp)<br>`vox-style` · [▶ with sound](docs/media/vox-style.mp4) |
| ![short-toon preview](docs/media/short-toon.webp)<br>`short-toon` · [▶ with sound](docs/media/short-toon.mp4) | |

Short clips rendered from each skill's starter template (about 8 seconds, with no narration), not finished productions. The sound is a synthetic Vietnamese voice (VieNeu-TTS, made with the `tts-local` container) and the pixel-video chiptune music, both generated, with no third-party audio.

### Make them yours: `custom-video-skill`

A fourth skill, [`custom-video-skill`](skills/custom-video-skill), helps you adapt the three above. Say "customize the what-if-toon skill" (or `/custom-video-skill`) and the agent asks which skill, interviews you with short questions (voice and language, fonts and colors, characters, map look, script length, thumbnail, approval gates...), shows a change plan, then applies it to a **personal copy** so updates to the originals never overwrite your changes. It verifies with a short preview and keeps a change log.

## Quick install

Requirements: Node.js 20+, ffmpeg, Chrome/Chromium (HyperFrames renders with it), Python 3.10+ (`pip install numpy pillow` for `pixel-video` and `short-toon`). Docker with an NVIDIA GPU is only needed for local narration.

```bash
git clone <repo-url> agent-video-skills
cd agent-video-skills
node install.mjs --tool <claude|codex|opencode|antigravity|antigravity-cli> [--global] [--docker]
```

The script copies the skills into the folder your agent reads and rewrites the paths inside the skill docs to match. Run it from your project folder (or add `--target <project-path>`), then **restart your agent**.

| `--tool` | Project install (default) | Global install (`--global`) |
|---|---|---|
| `claude` (Claude Code) | `skills/` | `~/skills/` |
| `codex` (Codex CLI) | `.codex/skills/` | `~/.agents/skills/` |
| `opencode` | `.opencode/skills/` | `~/.config/opencode/skills/` |
| `antigravity` (IDE) | `.agent/skills/` | `~/.gemini/antigravity/skills/` |
| `antigravity-cli` | `.agents/skills/` | `~/.gemini/antigravity-cli/skills/` |
| `agents` (shared convention) | `.agents/skills/` | `~/.agents/skills/` |

OpenCode also reads `skills/` and `.agents/skills/`. If you use several agents, one install into `.agents/skills/` (`--tool agents`) covers OpenCode and Antigravity CLI.

Options: `--skills what-if-toon,vox-style` installs a subset (`map-3d-history` always pulls in `vox-style`), `--dry` previews without writing anything.

`pixel-video` and `short-toon` also need their engines in the project where you make videos: `lib/pixel/` + `tools/pixel-video.py`, and `lib/toon/` + `tools/toon-video.py` (the toon engine reads its font from `lib/pixel/`). A project-level install copies them for you; existing engine folders are never overwritten. For a `--global` install, run once in your project: `node install.mjs --tool <tool> --skills pixel-video,short-toon --engine`. The synthetic voice of `short-toon` needs Docker (see Narration); without it you can still build silent drafts with `--fake`.

### Manual install (no script)

Copy `skills/<skill-name>` into the path from the table. Install `vox-style` together with `map-3d-history`. In the skill docs, paths like `skills/<name>/...` mean that skill's folder, so replace them with where you installed it.

### Narration (optional)

`what-if-toon` and `map-3d-history` generate voice through Docker: VieNeu-TTS (Vietnamese) and Kokoro (English), then Whisper for word timing. No account or API key is needed. `docker-compose.yml` and `docker/` must sit in the root of the project where you make videos (`--docker` copies them for you):

```bash
docker compose build tts-local ai
```

Without Docker, supply your own `narration.mp3` and word timings and skip this step.

## Usage

Open your agent in the project and ask in plain words:

- "Make a what-if video: 100 ordinary people vs 20 experts in a desert" → `what-if-toon`
- "Make a campaign map video about the Bạch Đằng battle" → `map-3d-history`
- "Make a Vox-style explainer about …" → `vox-style`

Each skill interviews you first, then goes through approval gates before rendering. Read each skill's `SKILL.md` for the exact steps. If your agent does not pick a skill up on its own, name it in the prompt (for example "use the what-if-toon skill").

To let an agent set everything up for you, point it at [SETUP_FOR_AGENT.md](SETUP_FOR_AGENT.md).

## License

[Agent Video Skills License](LICENSE) (source-available, not OSI open source):

- You can use the skills to make videos, including monetized ones. You own your output.
- You can modify the skills and sell your modified version.
- You cannot sell the original (unmodified or trivially changed) skills, alone or inside a paid bundle, course or marketplace listing. Giving them away for free is fine.

Bundled fonts and libraries keep their own licenses (see the license file). This summary is not legal advice; the license text is what counts.
