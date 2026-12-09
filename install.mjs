#!/usr/bin/env node
// Install the skills into the folder that your coding agent reads.
//
//   node install.mjs --tool claude|codex|opencode|antigravity|antigravity-cli|agents [--global]
//                    [--target <project dir>] [--skills a,b,c] [--docker] [--engine] [--dry]
//
// Project install (default): copies into <target>/<tool skills dir>, target defaults to the current dir.
// --global: copies into the tool's user-level skills dir, so every project sees the skills.
// --engine: copy the pixel-video engine (lib/pixel, tools/pixel-video.py) into <target>; automatic for project installs of pixel-video.
// --docker: also copies docker-compose.yml + docker/ (local narration) into <target>.
// Paths inside the skill docs ("skills/<name>/...") are rewritten to the real install location.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const here = import.meta.dirname;
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
const opt = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv[i + 1]; };

// project dir, global dir (verified against each tool's docs)
const TOOLS = {
  claude: [".claude/skills", "~/.claude/skills"],
  codex: [".codex/skills", "~/.agents/skills"],
  opencode: [".opencode/skills", "~/.config/opencode/skills"],
  antigravity: [".agent/skills", "~/.gemini/antigravity/skills"],
  "antigravity-cli": [".agents/skills", "~/.gemini/antigravity-cli/skills"],
  agents: [".agents/skills", "~/.agents/skills"], // shared convention: Codex (user), OpenCode, Antigravity CLI
};

const tool = opt("--tool");
if (!TOOLS[tool]) {
  console.error("Usage: node install.mjs --tool <" + Object.keys(TOOLS).join("|") + "> [--global] [--target dir] [--skills a,b] [--docker] [--dry]");
  process.exit(1);
}
const global = flag("--global"), dry = flag("--dry");
const target = path.resolve(opt("--target", process.cwd()));
const home = (p) => p.replace(/^~/, os.homedir());
const dest = global ? path.resolve(home(TOOLS[tool][1])) : path.join(target, TOOLS[tool][0]);
const base = (global ? dest : path.relative(target, dest)).split(path.sep).join("/");

const srcRoot = path.join(here, "skills");
const all = readdirSync(srcRoot).filter((n) => existsSync(path.join(srcRoot, n, "SKILL.md")));
const want = opt("--skills") ? opt("--skills").split(",") : all;
for (const w of want) if (!all.includes(w)) { console.error("Unknown skill: " + w + ". Available: " + all.join(", ")); process.exit(1); }
// map-3d-history reads vox-style/references/hyperframes.md
if (want.includes("map-3d-history") && !want.includes("vox-style")) want.push("vox-style");

const textExt = /\.(md|mjs|js|json|py|html|css|svg|txt|ya?ml)$/i;
const pathRe = new RegExp("(?<![\\w/.~-])skills/(" + all.join("|") + ")(?![\\w-])", "g");
const rewrite = (file) => {
  if (!textExt.test(file) || /\.min\.js$/.test(file)) return;
  const t = readFileSync(file, "utf8"), n = t.replace(pathRe, base + "/$1");
  if (n !== t) writeFileSync(file, n);
};
const walk = (p) => statSync(p).isDirectory() ? readdirSync(p).flatMap((n) => walk(path.join(p, n))) : [p];

console.log(`Installing ${want.join(", ")}\n  -> ${dest}`);
if (dry) process.exit(0);
mkdirSync(dest, { recursive: true });
for (const s of want) {
  const d = path.join(dest, s);
  rmSync(d, { recursive: true, force: true });
  cpSync(path.join(srcRoot, s), d, { recursive: true });
  walk(d).forEach(rewrite);
}

// pixel-video runs on an engine that lives in the working project: lib/pixel + tools/pixel-video.py
if (flag("--engine") || (want.includes("pixel-video") && !global)) {
  const eng = [["lib/pixel", "lib/pixel"], ["tools/pixel-video.py", "tools/pixel-video.py"]];
  for (const [from, to] of eng) {
    const d = path.join(target, to);
    if (existsSync(d)) { console.log("Engine file already exists, left untouched:", d); continue; }
    mkdirSync(path.dirname(d), { recursive: true });
    cpSync(path.join(here, from), d, { recursive: true });
  }
  console.log("pixel-video engine ready in", target, "(needs: pip install numpy pillow, and ffmpeg)");
} else if (want.includes("pixel-video")) {
  console.log("pixel-video needs lib/pixel + tools/pixel-video.py in the project where you make videos. Run: node install.mjs --tool " + tool + " --skills pixel-video --engine --target <project>");
}

if (flag("--docker")) {
  cpSync(path.join(here, "docker"), path.join(target, "docker"), { recursive: true });
  cpSync(path.join(here, "docker-compose.yml"), path.join(target, "docker-compose.yml"));
  console.log("Copied docker-compose.yml and docker/ ->", target);
} else {
  console.log("Narration needs docker-compose.yml + docker/ in your working project. Re-run with --docker, or see README.");
}
console.log("Done. Restart your agent so it picks up the new skills.");
