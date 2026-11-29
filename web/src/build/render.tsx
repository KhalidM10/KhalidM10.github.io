import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { site } from "@/content/site";
import { visibleProjects } from "@/content/work";
import Document, { type Meta } from "@/components/Document";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import About from "@/components/About";
import Contact from "@/components/Contact";
import CaseStudy from "@/components/CaseStudy";
import NotFound from "@/components/NotFound";

/**
 * Renders every page to static HTML at build time (scripts/build.mjs runs
 * this). No React reaches the browser: the few interactive parts are plain
 * TypeScript in src/client/.
 */

export type Assets = { css: string; js: string };
export type Page = { file: string; html: string };

const description = `${site.role} in ${site.basedIn}, from ${site.from}. ${site.line}`;

function page(file: string, meta: Meta, assets: Assets, body: ReactElement): Page {
  const html = renderToStaticMarkup(
    <Document meta={meta} assets={assets}>
      {body}
    </Document>,
  );
  return { file, html: `<!DOCTYPE html>${html}` };
}

/** Every screenshot on the site, so the build can write one CSS rule per signal level. */
export function shotNames(): string[] {
  const names = new Set<string>();
  for (const p of visibleProjects) {
    if (p.cover.type === "image") names.add(p.cover.name);
    for (const s of p.sections)
      for (const b of s.blocks) if (b.kind === "figure" && b.figure.type === "image") names.add(b.figure.name);
  }
  return [...names];
}

export function renderSite(assets: Assets): Page[] {
  const pages: Page[] = [
    page(
      "index.html",
      { title: `${site.name}, ${site.role.toLowerCase()}`, description, path: "/" },
      assets,
      <main id="main">
        <Hero />
        <Work />
        <About />
        <Contact />
      </main>,
    ),
    ...visibleProjects.map((p) =>
      page(
        `work/${p.slug}/index.html`,
        { title: `${p.title} · ${site.name}`, description: p.line, path: `/work/${p.slug}/` },
        assets,
        <CaseStudy project={p} />,
      ),
    ),
    page("404.html", { title: `No service · ${site.name}`, description, path: "/404.html" }, assets, <NotFound />),
  ];

  pages.push({
    file: "sitemap.xml",
    html: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", ...visibleProjects.map((p) => `/work/${p.slug}/`)]
      .map((path) => `  <url><loc>${site.url}${path}</loc></url>`)
      .join("\n")}\n</urlset>\n`,
  });
  pages.push({ file: "robots.txt", html: `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n` });
  return pages;
}
