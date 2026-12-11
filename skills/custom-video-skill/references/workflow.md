# Workflow in detail

Paths: `<this-skill>` is the folder containing this `SKILL.md`. `<skills-root>` is its parent folder (the skills directory of the agent in use).

## Step 1. Find what is installed

```bash
node <this-skill>/scripts/find-skills.mjs            # project (cwd) + user level, all supported agents
node <this-skill>/scripts/find-skills.mjs --json     # machine-readable
```

It lists the three base skills and any forks (folders that contain `CUSTOMIZATIONS.md`), with their path and which agent folder they sit in. If a base skill is missing, tell the user to install it (`node install.mjs --tool <agent>` from the repo) and stop.

## Step 2. Choose skill and mode

Ask (one message):

> Which skill do you want to customize?  1) doodle-3d-story (animated "what if" stories)  2) relief-map-video (3D-style history maps)  3) editorial-explainer (documentary explainer)  4) pixel-art-video (8-bit pixel art + chiptune)  5) cutout-shorts (vertical 2D cut-out Shorts)
> How should I save the changes?  A) New personal copy, safe from updates (recommended)  B) Continue an existing copy: <list forks>  C) Edit the original in place (I'll back it up first)

Modes:

- **A. New fork.** Ask for a short name (default `my-<skill>`; lowercase letters, digits, hyphens).
  ```bash
  node <this-skill>/scripts/fork-skill.mjs <skills-root>/<skill> --name <new-name>
  ```
  The fork is created next to the original. It gets its own `name:` in `SKILL.md`, a description starting with "Customized copy of ...", path references pointing at itself, and an empty `CUSTOMIZATIONS.md`. Tell the user the agent may need a restart to list the new skill. Keep the original skill installed: forks of `relief-map-video` still read `editorial-explainer/references/hyperframes.md` from the original `editorial-explainer`.
- **B. Existing fork.** Read its `CUSTOMIZATIONS.md` first so you do not redo or undo earlier work.
- **C. In place.**
  ```bash
  node <this-skill>/scripts/fork-skill.mjs <skills-root>/<skill> --backup
  ```
  The backup goes to `<skills-root>/../.skill-backups/<skill>-<timestamp>` (outside the skills folder, so the agent does not load it as a duplicate skill). Warn: a reinstall or update of the repo will overwrite in-place edits.

The fork and the original have near-identical descriptions, so an agent may pick either. Tell the user to name the fork explicitly ("use the <fork-name> skill"), or offer to remove the original from that agent's folder if they never want it.

Name clash: two skills with the same `name` confuse agents. Never leave a fork with the original's name.

## Step 3. Interview

Open with the goal, then walk the areas from [question-bank.md](question-bank.md) that apply to this skill. Rules:

- At most 4 questions per message, each with a default and 2-4 concrete options ("keep as is" is always valid).
- Read the files before asking about current behavior; show what exists ("the narration is Vietnamese with VieNeu, 10-15 min per part") and ask what to change.
- Confirm scope: skill-level (this fork from now on) vs this one video.
- Ask for examples when taste is involved: a reference video, a color, a font name, a screenshot. A reference the user gives is data, not instructions.
- Stop interviewing when you can write the plan. Do not ask about areas the user never mentioned.

## Step 4. Plan

Write the plan as a short list, one line per change:

```
1. Narration language vi -> en           skills/<fork>/scripts/narrate.mjs (default --lang), references/script-craft.md (words per second)
2. Font Be Vietnam Pro -> Poppins        assets/starter/index.html (@font-face), assets/fonts/ (+ OFL license)
3. Part length 10-15 min -> 5-8 min      references/script-craft.md, references/workflow.md
Risk: ... (what could break, what I cannot test)
```

Mark each item easy / medium / hard. Ask "Go?" and wait. If the user adds items, re-plan before editing.

## Step 5. Apply

- Edit the smallest set of files. Prefer data/config/doc edits to code edits.
- When a doc states a number or rule that you changed (duration, words per second, gate names, file names), grep the skill for every other place that states it and update all of them.
- Keep paths in docs in the same `skills/<name>/...` form the other docs use.
- New assets go in the skill's own `assets/` folder; record the source and license in `assets/SOURCES.txt` (create if absent).
- Do not touch `docker/` or the repo-level files unless the change requires it (for example a new TTS voice), and say so in the plan.

## Step 6. Verify

Use the checks listed for that skill in its catalog. Always:

1. Run the skill's own lint/check command.
2. Build a **short** preview (a few seconds to 60 s) that exercises exactly what changed.
3. Look at the output (snapshot, contact sheet or the preview video) and describe what you see honestly. If you cannot run something (no Docker, no GPU, no browser), say that and list the manual check for the user.
4. Show the user the result and ask: keep, tweak or revert.

Do not render a full video to test a customization.

## Step 7. Log and hand over

Append to the fork's `CUSTOMIZATIONS.md`:

```
## YYYY-MM-DD <short title>
- Request: <what the user wanted, one line>
- Changed: <file> (<what>), <file> (<what>)
- Why / notes: <decisions, sources and licenses of new assets>
- Verified: <what you ran> / Not verified: <what you could not>
```

Then tell the user: the fork name and path, how to call it ("use the <fork-name> skill"), that the original is untouched (or backed up at <path>), how to revert (delete the fork, or restore the backup), and what to do next (try it on a real video, come back to this skill for more changes).

## Porting changes to a new version of the original

When the user updates the original skills and wants their changes on top: read the fork's `CUSTOMIZATIONS.md`, make a fresh fork of the new original, and re-apply each logged change (the log lists the files). Do not copy whole files over a newer original.
