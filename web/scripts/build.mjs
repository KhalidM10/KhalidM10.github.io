// Builds the site into web/out:
//   1. src/client/main.ts   -> out/assets/site-[hash].js   (the only JS the site ships)
//   2. src/styles/site.css  -> out/assets/site-[hash].css
//   3. src/build/render.tsx -> every page as static HTML (React runs here, at build time only)
//   4. public/              -> copied as is
//
//   node scripts/build.mjs            build once
//   node scripts/build.mjs --watch    rebuild on every change (npm run dev also serves it)
import * as esbuild from "esbuild";
import { cpSync, mkdirSync, rmSync, watch as fsWatch, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(web, "out");
const tmp = join(web, ".build");

const pick = (meta, test) => Object.keys(meta.outputs).find(test);
const url = (file) => "/" + relative(out, join(web, file)).split("\\").join("/");

export async function build() {
  const started = Date.now();
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "assets"), { recursive: true });

  const js = await esbuild.build({
    absWorkingDir: web,
    entryPoints: { site: "src/client/main.ts" },
    bundle: true,
    splitting: true, // EmailJS becomes its own chunk, loaded only when someone sends a message
    format: "esm",
    minify: true,
    target: "es2020",
    outdir: "out/assets",
    entryNames: "[name]-[hash]",
    chunkNames: "chunk-[hash]",
    legalComments: "none",
    metafile: true,
    logLevel: "warning",
  });

  const css = await esbuild.build({
    absWorkingDir: web,
    entryPoints: { site: "src/styles/site.css" },
    bundle: true,
    minify: true,
    outdir: "out/assets",
    entryNames: "[name]-[hash]",
    external: ["/fonts/*"],
    metafile: true,
    logLevel: "warning",
  });

  await esbuild.build({
    absWorkingDir: web,
    entryPoints: ["src/build/render.tsx"],
    bundle: true,
    platform: "node",
    format: "esm",
    jsx: "automatic",
    packages: "external",
    outfile: join(tmp, "render.mjs"),
    logLevel: "warning",
  });

  const { renderSite } = await import(`${pathToFileURL(join(tmp, "render.mjs")).href}?t=${Date.now()}`);
  const assets = {
    js: url(pick(js.metafile, (f) => /\/site-[^/]+\.js$/.test(f))),
    css: url(pick(css.metafile, (f) => f.endsWith(".css"))),
  };
  const pages = renderSite(assets);
  for (const p of pages) {
    const file = join(out, p.file);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, p.html);
  }

  cpSync(join(web, "public"), out, { recursive: true });
  console.log(`build: ${pages.length} files, ${assets.js}, ${assets.css} in ${Date.now() - started} ms`);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  await build();
  if (process.argv.includes("--watch")) {
    let timer;
    const again = () => {
      clearTimeout(timer);
      timer = setTimeout(() => build().catch((e) => console.error(e.message)), 120);
    };
    for (const dir of ["src", "public"]) fsWatch(join(web, dir), { recursive: true }, again);
    console.log("build: watching src/ and public/");
  }
}
