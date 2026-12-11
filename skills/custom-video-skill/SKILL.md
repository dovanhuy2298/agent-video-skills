---
name: custom-video-skill
description: Guided customization of the video skills in this set (doodle-3d-story, relief-map-video, editorial-explainer, pixel-art-video, cutout-shorts). The agent asks which skill the user wants to change, interviews them with short Q&A about what to change (voice and language, visual style, fonts and colors, characters, scenes, map look, script length and tone, thumbnail, workflow gates), maps each answer to the exact files, shows a change plan, applies it to a personal copy (fork) so upstream updates never overwrite it, then verifies with a short preview. Use when the user says "custom skill", "customize the video skill", "change the style/voice/font of my video skill", "make this skill work my way", "/custom-video-skill", or asks to adapt, tweak, rebrand or localize doodle-3d-story, relief-map-video, editorial-explainer, pixel-art-video or cutout-shorts. Not for making a video (use the video skill itself).
---

# Custom Video Skill

Help the user reshape one of the video skills to fit their channel, language, taste and tools. You are the interviewer and the editor: ask, plan, change, verify, log.

**Talk to the user in the language they write in.** Skill files themselves are in Vietnamese; keep their language where it is and add new text in the language the user wants the skill to work in, unless they say otherwise.

## Ground rules

1. **Fork by default.** Never edit an installed original in place unless the user explicitly chooses it. A fork is a full copy under a new name (for example `my-doodle-3d-story`), so reinstalling or updating the original never wipes the changes. Make it with `scripts/fork-skill.mjs`. In-place edits get a backup first (`--backup`).
2. **One question set per round, at most 4 questions, each with a default** the user can accept with "ok". Offer concrete options, not open essays. Never interrogate for things you can read from the files.
3. **Skill-level vs video-level.** First ask whether the change is for the skill from now on (edit the skill) or only for the one video being made (edit that video's project, leave the skill alone). Only skill-level changes belong here.
4. **No change without an approved plan.** Show the plan (files, what changes, risk) and wait for "go". Then apply.
5. **Keep the skill generic.** Put new behavior into the skill's libraries and docs, not into a hard-coded single video. If the user's request is really a one-off, say so and offer the video-level route.
6. **Verify with a short preview, never a full render** (15-60 s). Use each skill's own checks (see the catalog). Report honestly what passed, what you could not test.
7. **Log everything** in the fork's `CUSTOMIZATIONS.md` (date, what, why, files) so the user can review, undo or port it later.
8. Do not invent license-restricted assets. Fonts, music, images and map tiles the user adds must have a license that allows monetized video. Ask if unsure and note the source in the log.

## Flow

Details, scripts and question templates are in [references/workflow.md](references/workflow.md). Summary:

1. **Find the skills.** Run `node <this-skill>/scripts/find-skills.mjs` to list installed video skills and existing forks (all supported agents' folders, project and user level).
2. **Pick the skill** (one at a time) and **pick the mode**: new fork (recommended), continue an existing fork, or in-place with backup.
3. **Interview** with the question bank [references/question-bank.md](references/question-bank.md): start with the goal ("what feels wrong or missing?"), then go area by area from that skill's catalog. Skip areas the user does not care about.
4. **Map answers to change points** with the catalog for that skill:
   - [catalog-doodle-3d-story.md](references/catalog-doodle-3d-story.md)
   - [catalog-relief-map-video.md](references/catalog-relief-map-video.md)
   - [catalog-editorial-explainer.md](references/catalog-editorial-explainer.md)
   - [catalog-pixel-art-video.md](references/catalog-pixel-art-video.md)
   - [catalog-cutout-shorts.md](references/catalog-cutout-shorts.md)
   Anything not in a catalog: read the skill's `SKILL.md` and references, find the file that owns the behavior, then say plainly if it needs new code.
5. **Plan, get approval, apply** (small edits first, one area at a time).
6. **Verify** with a short preview and the skill's checks, show the result to the user, iterate.
7. **Log and hand over**: update `CUSTOMIZATIONS.md`, tell the user the fork's name, where it lives, how to invoke it, and how to restore the original.

## What you can and cannot change

- Easy (config, text, small edits): language and voice choice, fonts, colors, titles, durations, resolution, script length and tone rules, interview questions, approval gates, thumbnail layout, map palette and camera defaults, cast list.
- Medium (new library entries): new places, actions, props, explainer diagrams, map emblems, composition templates.
- Hard (say so before promising): a whole new environment kit for `doodle-3d-story`, new rendering engines, new TTS voices that need new model downloads, features the underlying tool (HyperFrames, three.js) cannot do.

If a request is hard, offer the closest easy version first and let the user decide.
