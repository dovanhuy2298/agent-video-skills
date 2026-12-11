# Setup instructions for an AI agent

You are setting up this repo so the user can make videos with its skills in `skills/`: `doodle-3d-story`, `relief-map-video`, `editorial-explainer`, `pixel-art-video`, `cutout-shorts`, plus `custom-video-skill` (helps the user customize the other three; install it too). Works for Claude Code, Codex, OpenCode and Antigravity. Run the steps in order. Do not ask questions unless a step says so. Report a short summary at the end.

## 1. Check prerequisites

Run each check and note what is missing:

```bash
node -v          # need >= 20
npm -v
ffmpeg -version
python --version # need >= 3.10 (python3 on macOS/Linux)
python -c "import numpy, PIL"  # needed by pixel-art-video and cutout-shorts; if it fails: pip install numpy pillow
docker --version # optional, only for local narration
nvidia-smi       # optional, GPU for local TTS
```

Chrome or Chromium must be installed (HyperFrames renders with it).

Install missing Node, ffmpeg or Python with the system package manager (winget, brew, apt). Do not install Docker or GPU drivers yourself. Tell the user instead.

## 2. Install the skills

Pick `--tool` from the agent that will use the skills. If the user did not say, use the agent you are: `claude` (Claude Code), `codex` (Codex CLI), `opencode`, `antigravity` (IDE) or `antigravity-cli`. Ask once only if you cannot tell.

```bash
# project install: run from the project where videos will be made
node <path-to-this-repo>/install.mjs --tool <tool> --target <project-dir> --docker
# or user-level install, visible in every project
node <path-to-this-repo>/install.mjs --tool <tool> --global
```

Use `--docker` only if Docker is available (step 1). Where each tool reads skills:

| tool | project | global |
|---|---|---|
| claude | `skills/` | `~/skills/` |
| codex | `.codex/skills/` | `~/.agents/skills/` |
| opencode | `.opencode/skills/` | `~/.config/opencode/skills/` |
| antigravity | `.agent/skills/` | `~/.gemini/antigravity/skills/` |
| antigravity-cli | `.agents/skills/` | `~/.gemini/antigravity-cli/skills/` |

The installer rewrites `skills/<name>/...` paths in the skill docs to the install location. If you copy by hand instead, keep `editorial-explainer` next to `relief-map-video` (it reads `editorial-explainer/references/hyperframes.md`).

## 3. Verify the toolchain

From the project directory:

```bash
node <skills-dir>/doodle-3d-story/scripts/new-project.mjs ./_smoke --install
cd _smoke && npx hyperframes check . ; cd ..
rm -rf _smoke
```

`check` should pass. If `npm install` fails, fix the cause (network, Node version) and retry once.

## 3b. Verify pixel-art-video and cutout-shorts (if installed)

From the project directory (the installer copies `lib/pixel` and `tools/pixel-art-video.py` there for project installs; for global installs add `--engine` once):

```bash
python tools/pixel-art-video.py check lib/pixel/examples/desert-walk.json
```

```bash
python tools/toon-video.py check lib/toon/examples/chat-nham-nhom
```

Each should report no errors. `cutout-shorts` voice needs Docker (step 4); without it only `--fake` drafts work. Do not render a full video.

## 4. Narration (only if Docker and an NVIDIA GPU exist)

```bash
docker compose build tts-local ai
```

Run it where `docker-compose.yml` is. The first real narration run downloads models into Docker volumes, which takes a few minutes. If Docker or a GPU is missing, say narration needs the user's own `narration.mp3` plus word timings.

On Windows with Git Bash, set `MSYS_NO_PATHCONV=1` before `docker compose run`.

## 5. Finish

Tell the user:

- which prerequisites were already present, installed, or still missing;
- the exact folder the skills were installed into, and that the agent must be restarted to see them;
- that they can now ask, for example, "make a what-if video about ...", "make a campaign map video about ..." or "make a Vox-style explainer about ...";
- that `custom-video-skill` ('customize the doodle-3d-story skill') lets them change voice, style, fonts, rules and more safely, on a personal copy;
- that each skill interviews them first and waits for approval at each gate before rendering.

Do not render a full video as a test.
