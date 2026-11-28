// Renders public/og.png (the 1200×630 social preview) from HTML, using the
// site's own fonts. Needs Chrome; run after `npm run build`:
//   node scripts/make-og.mjs
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const web = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// fonts inlined as data URLs, so the page needs no server
const font = (f) => `data:font/woff2;base64,${readFileSync(join(web, "public", "fonts", f)).toString("base64")}`;

const html = `<!doctype html><html><head><style>
@font-face{font-family:Anybody;src:url(${font("anybody-var.woff2")}) format("woff2");font-weight:100 900;font-stretch:50% 150%}
@font-face{font-family:Mono;src:url(${font("atkinson-mono-var.woff2")}) format("woff2");font-weight:200 800}
html,body{margin:0;width:1200px;height:630px;background:#efede6;color:#131312;overflow:hidden}
.wrap{position:absolute;inset:0;padding:56px 64px;display:flex;flex-direction:column;justify-content:space-between}
.top,.bottom{display:flex;justify-content:space-between;font:500 22px Mono}
.name{font-family:Anybody;font-variation-settings:"wdth" 150,"wght" 820;font-size:176px;line-height:.8;letter-spacing:-.015em}
.bars{display:inline-flex;align-items:flex-end;gap:12px;height:.72em;margin-left:.09em;vertical-align:baseline}
.bars i{display:block;width:26px;background:#2433f0;border-radius:4px}
.blue{color:#2433f0}
</style></head><body><div class="wrap">
<div class="top"><span>Software engineer · Istanbul, from Nairobi</span><span class="blue">4G</span></div>
<div class="name">Khalid<br>Rabe<span class="bars"><i style="height:28%"></i><i style="height:52%"></i><i style="height:76%"></i><i style="height:100%"></i></span></div>
<div class="bottom"><span>Works on 4G, 3G, EDGE and no data at all.</span><span>khalidm10.github.io</span></div>
</div></body></html>`;

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(web, "public", "og.png") });
await browser.close();
console.log("og: wrote public/og.png");
