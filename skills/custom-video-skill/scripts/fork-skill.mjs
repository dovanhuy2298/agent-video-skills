#!/usr/bin/env node
// Make a personal copy (fork) of a skill, or back one up before editing it in place.
//
//   node fork-skill.mjs <skill-dir> --name <new-name> [--dest <skills-root>]   fork next to the original
//   node fork-skill.mjs <skill-dir> --backup                                    snapshot outside the skills folder
//
// A fork gets its own `name:` in SKILL.md (so agents do not see two skills with the same name),
// a description that says it is a customized copy, path references that point at itself,
// and a CUSTOMIZATIONS.md change log.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const srcArg = argv.find((a) => !a.startsWith("--"));
if (!srcArg) { console.error("Usage: fork-skill.mjs <skill-dir> (--name <new-name> [--dest <dir>] | --backup)"); process.exit(1); }
const src = path.resolve(srcArg);
if (!existsSync(path.join(src, "SKILL.md"))) { console.error("Not a skill folder (no SKILL.md): " + src); process.exit(1); }

const skip = (p) => /(^|[\\/])(node_modules|renders|\.hyperframes|__pycache__)([\\/]|$)/.test(p);
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..*/, "").replace("T", "-");
const oldName = path.basename(src);

if (argv.includes("--backup")) {
  const dir = path.join(path.dirname(path.dirname(src)), ".skill-backups", `${oldName}-${stamp}`);
  mkdirSync(path.dirname(dir), { recursive: true });
  cpSync(src, dir, { recursive: true, filter: (s) => !skip(s) });
  console.log("Backup written to " + dir + "\nRestore: delete the edited skill folder and copy this folder back under its original name.");
  process.exit(0);
}

const name = opt("--name");
if (!name || !/^[a-z0-9][a-z0-9-]{1,48}$/.test(name)) { console.error("--name must be lowercase letters, digits and hyphens (2-49 chars)."); process.exit(1); }
const dest = path.join(path.resolve(opt("--dest") || path.dirname(src)), name);
if (existsSync(dest)) { console.error("Already exists: " + dest); process.exit(1); }

cpSync(src, dest, { recursive: true, filter: (s) => !skip(s) });

const textExt = /\.(md|mjs|js|json|py|html|css|svg|txt|ya?ml)$/i;
const walk = (p) => statSync(p).isDirectory() ? readdirSync(p).flatMap((n) => walk(path.join(p, n))) : [p];
const esc = oldName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pathRe = new RegExp("(skills/)" + esc + "(?![\\w-])", "g");   // "skills/<old>" -> "skills/<new>"
const invokeRe = new RegExp("\\$" + esc + "(?![\\w-])", "g");        // "$old" -> "$new" (invocation text)

let touched = 0;
for (const f of walk(dest)) {
  if (!textExt.test(f) || /\.min\.js$/.test(f)) continue;
  const t = readFileSync(f, "utf8");
  const n = t.replace(pathRe, "$1" + name).replace(invokeRe, "$" + name);
  if (n !== t) { writeFileSync(f, n); touched++; }
}

// Frontmatter: new name, marked description.
const skillFile = path.join(dest, "SKILL.md");
let s = readFileSync(skillFile, "utf8");
const fm = s.match(/^---\r?\n([\s\S]*?)\r?\n---/);
if (!fm) { console.error("SKILL.md has no frontmatter; fix by hand."); process.exit(1); }
let head = fm[1].replace(/^name:.*$/m, "name: " + name);
head = head.replace(/^description:\s*(.*)$/m, (_, d) => "description: Customized copy of " + oldName + " (personal fork named " + name + "; prefer this one over " + oldName + " when the user asks for " + name + " or for their customized version). " + d.replace(/^["']|["']$/g, ""));
s = s.replace(fm[1], head);
writeFileSync(skillFile, s);

writeFileSync(path.join(dest, "CUSTOMIZATIONS.md"), `# Customizations: ${name}

Upstream skill: ${oldName}
Forked on: ${new Date().toISOString().slice(0, 10)}

Personal copy of \`${oldName}\`. Reinstalling or updating the original does not touch this folder.
To port these changes to a newer original: make a fresh fork of it and re-apply each entry below.

## Log

(no changes yet)
`);

console.log(`Forked ${oldName} -> ${dest}\n  frontmatter name: ${name}\n  path/invocation references rewritten in ${touched} file(s)\n  change log: ${path.join(dest, "CUSTOMIZATIONS.md")}\nRestart the agent if it does not list the new skill.`);
