/**
 * The site has four signal levels. Each one is a complete, designed version
 * of the portfolio — not a broken one.
 *
 *   4g    rich      web fonts, full-colour images, motion
 *   3g    rich      web fonts, 1-bit dithered images (a few KB each), no motion
 *   edge  plain     system fonts, no images, browser-default styling
 *   ussd  ussd      no data at all: the portfolio becomes a *254# USSD session
 *
 * The level lives on <html data-signal> and <html data-tier>, set before the
 * first paint by SIGNAL_SCRIPT below, so the CSS (and the browser's image and
 * font requests) follow it from the very first frame.
 */

export const SIGNALS = ["ussd", "edge", "3g", "4g"] as const;
export type Signal = (typeof SIGNALS)[number];
export type Tier = "rich" | "plain" | "ussd";

export const SIGNAL_INFO: Record<Signal, { bars: number; label: string; name: string; summary: string }> = {
  "4g": { bars: 4, label: "4G", name: "4G", summary: "Everything: web fonts, full-colour screenshots, motion." },
  "3g": { bars: 3, label: "3G", name: "3G", summary: "Screenshots become 1-bit dithers of a few KB. Motion stops." },
  edge: { bars: 2, label: "E", name: "EDGE", summary: "No web fonts, no images, browser-default styling. Still all here." },
  ussd: { bars: 1, label: "—", name: "No data", summary: "No data at all. The portfolio becomes a USSD menu, like *144#." },
};

export const tierOf = (s: Signal): Tier => (s === "4g" || s === "3g" ? "rich" : s === "edge" ? "plain" : "ussd");

export const isSignal = (v: unknown): v is Signal => typeof v === "string" && (SIGNALS as readonly string[]).includes(v);

export const STORAGE_KEY = "kr-signal";

/** Fonts the rich tier uses; preloaded only when the visitor starts on it. */
export const RICH_FONTS = ["/fonts/anybody-var.woff2", "/fonts/atkinson-next-var.woff2", "/fonts/atkinson-mono-var.woff2"];

/**
 * Runs in <head> before anything paints. Reads a saved choice, otherwise the
 * Network Information API (Chromium browsers), and sets the level. A visitor
 * whose browser reports a slow connection or Data Saver starts on a lighter
 * level automatically, and never downloads what that level leaves out.
 */
export const SIGNAL_SCRIPT = `(function(){var d=document.documentElement,c=navigator.connection,det="4g",s=null;
try{if(c){if(c.saveData||c.effectiveType==="2g"||c.effectiveType==="slow-2g")det="edge";else if(c.effectiveType==="3g")det="3g";}}catch(e){}
try{s=sessionStorage.getItem("${STORAGE_KEY}")}catch(e){}
var lv=/^(4g|3g|edge)$/.test(s||"")?s:det;
d.setAttribute("data-detected",c?det:"unknown");d.setAttribute("data-signal",lv);
d.setAttribute("data-tier",lv==="edge"?"plain":"rich");
if(lv!=="edge"){${JSON.stringify(RICH_FONTS)}.forEach(function(h){var l=document.createElement("link");l.rel="preload";l.as="font";l.type="font/woff2";l.crossOrigin="anonymous";l.href=h;document.head.appendChild(l)});
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){d.setAttribute("data-boot","");
var done=function(){requestAnimationFrame(function(){requestAnimationFrame(function(){d.removeAttribute("data-boot")})})};
setTimeout(done,1800);document.addEventListener("DOMContentLoaded",function(){try{document.fonts.load('800 100px Anybody').then(done,done)}catch(e){done()}});}}
})();`;
