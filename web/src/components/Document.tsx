import type { ReactNode } from "react";
import { site } from "@/content/site";
import { SIGNAL_SCRIPT } from "@/lib/signal";
import { ussdData } from "@/content/ussd";
import Header from "./Header";
import Footer from "./Footer";
import Ussd from "./Ussd";

export type Meta = { title: string; description: string; path: string };

/** The HTML shell every page shares. Rendered to static HTML at build time. */
export default function Document({ meta, assets, children }: { meta: Meta; assets: { css: string; js: string }; children: ReactNode }) {
  const url = `${site.url}${meta.path}`;
  return (
    <html lang="en" data-signal="4g" data-tier="rich">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* sets the signal level before anything paints */}
        <script dangerouslySetInnerHTML={{ __html: SIGNAL_SCRIPT }} />
        <title>{meta.title}</title>
        <meta name="description" content={meta.description} />
        <link rel="canonical" href={url} />
        <meta name="theme-color" content="#efede6" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={site.name} />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={`${site.url}/og.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="stylesheet" href={assets.css} />
        <script type="module" src={assets.js} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <p className="edge-note">
          <strong>You&rsquo;re on EDGE.</strong> Web fonts, images and styling are switched off to save data. Everything is
          still here.
        </p>
        {children}
        <Footer />
        <Ussd />
        <p className="sr-only" aria-live="polite" id="signal-announce" />
        {/* the USSD menus ship with the page, so the no-data level needs no data */}
        <script type="application/json" id="ussd-data" dangerouslySetInnerHTML={{ __html: JSON.stringify(ussdData()) }} />
      </body>
    </html>
  );
}
