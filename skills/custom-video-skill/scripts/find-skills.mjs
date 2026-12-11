#!/usr/bin/env node
// List installed video skills and personal forks across the skill folders of all supported agents.
// Usage: node find-skills.mjs [--json] [--root <extra skills dir>]...
import { existsSync, readdirSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = ["doodle-3d-story", "relief-map-video", "editorial-explainer", "pixel-art-video", "cutout-shorts"];
const PROJECT_DIRS = [".claude/skills", ".codex/skills", ".opencode/skills", ".agent/skills", ".agents/skills"];
const USER_DIRS = ["~/.claude/skills", "~/.agents/skills", "~/.config/opencode/skills", "~/.gemini/antigravity/skills", "~/.gemini/antigravity-cli/skills", "~/.gemini/skills"];

const argv = process.argv.slice(2);
const extra = argv.flatMap((a, i) => (a === "--root" ? [path.resolve(argv[i + 1])] : []));
const roots = [
  ...PROJECT_DIRS.map((d) => ({ dir: path.resolve(d), scope: "project" })),
  ...USER_DIRS.map((d) => ({ dir: d.replace(/^~/, os.homedir()), scope: "user" })),
  ...extra.map((dir) => ({ dir, scope: "custom" })),
];

const frontName = (file) => {
  const m = readFileSync(file, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const n = m && m[1].match(/^name:\s*(.+)$/m);
  return n ? n[1].trim().replace(/^["']|["']$/g, "") : null;
};

const found = [], seen = new Set();
for (const { dir, scope } of roots) {
  if (!existsSync(dir)) continue;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (!(entry.isDirectory() || entry.isSymbolicLink()) || !existsSync(path.join(p, "SKILL.md"))) continue;
    const name = frontName(path.join(p, "SKILL.md")) || entry.name;
    const fork = existsSync(path.join(p, "CUSTOMIZATIONS.md"));
    const base = BASE.includes(name) && !fork;
    if (!base && !fork) continue;
    const real = path.resolve(p);
    if (seen.has(real)) continue;
    seen.add(real);
    let upstream = null;
    if (fork) { const m = readFileSync(path.join(p, "CUSTOMIZATIONS.md"), "utf8").match(/^Upstream skill:\s*(\S+)/m); upstream = m ? m[1] : null; }
    found.push({ name, kind: fork ? "fork" : "original", upstream, scope, path: p });
  }
}

if (argv.includes("--json")) console.log(JSON.stringify(found, null, 2));
else if (!found.length) console.log("No video skills found. Install them first: node install.mjs --tool <agent>");
else for (const f of found) console.log(`${f.kind.padEnd(8)} ${f.name.padEnd(24)} ${f.scope.padEnd(8)} ${f.path}${f.upstream ? "  (fork of " + f.upstream + ")" : ""}`);

const missing = BASE.filter((b) => !found.some((f) => f.kind === "original" && f.name === b));
if (missing.length && !argv.includes("--json")) console.log("\nNot installed: " + missing.join(", "));
