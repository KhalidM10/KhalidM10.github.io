// Publishes the static export (web/out) to the repository root, where
// GitHub Pages (legacy "main /" source) serves it.
//
//   npm run deploy   →   node scripts/build.mjs && node scripts/deploy.mjs
//
// Only entries this script created are ever removed: the previous run's
// top-level entries are recorded in .deploy-manifest.json.
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(web, "out");
const root = resolve(web, "..");
const manifestPath = join(root, ".deploy-manifest.json");

// never touched, whatever the build or the manifest contains
const PROTECTED = new Set([
  ".git",
  ".github",
  ".gitignore",
  ".gitattributes",
  ".nojekyll",
  ".deploy-manifest.json",
  "web",
  "scripts",
  "output",
  "README.md",
  "CNAME",
]);

if (!existsSync(join(out, "index.html"))) {
  console.error("deploy: web/out/index.html not found — run `npm run build` first.");
  process.exit(1);
}

const entries = readdirSync(out).filter((e) => !PROTECTED.has(e));
const previous = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")).entries ?? [] : [];

for (const e of new Set([...previous, ...entries])) {
  if (PROTECTED.has(e)) continue;
  rmSync(join(root, e), { recursive: true, force: true });
}
for (const e of entries) cpSync(join(out, e), join(root, e), { recursive: true });

writeFileSync(join(root, ".nojekyll"), "");
writeFileSync(manifestPath, JSON.stringify({ note: "Written by web/scripts/deploy.mjs", entries: entries.sort() }, null, 2) + "\n");

console.log(`deploy: published ${entries.length} entries to the repository root:\n  ${entries.join("\n  ")}`);
