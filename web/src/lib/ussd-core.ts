/**
 * USSD basics shared by the build (content/ussd.ts) and the browser
 * (client/ussd.ts). USSD runs over the plain GSM signalling channel, with no
 * mobile data, and a screen holds at most 182 characters. Longer screens are
 * split into pages with "98. More", the way Kenyan operator menus do it.
 */

export const USSD_LIMIT = 182;
export const USSD_CODE = "*254#";

export type Action = { go: string } | { open: string; restore?: boolean } | { end: true };
export type Option = { key: string; label: string; action: Action };
export type Screen = { body: string; options: Option[] };

const optionText = (options: Option[]) => options.map((o) => `${o.key}. ${o.label}`).join("\n");

/**
 * Splits a screen into pages that each fit in 182 characters, counting the
 * menu lines. Every page but the last ends with "98. More".
 */
export function paginate(screen: Screen): Screen[] {
  const full = `${screen.body}\n${optionText(screen.options)}`;
  if (full.length <= USSD_LIMIT) return [screen];

  const more: Option = { key: "98", label: "More", action: { go: "__next" } };
  const room = USSD_LIMIT - optionText([more]).length - 1;
  const words = screen.body.split(/(\s+)/);
  const pages: Screen[] = [];
  let current = "";
  for (const w of words) {
    if ((current + w).length > room) {
      pages.push({ body: current.trim(), options: [more] });
      current = w.trimStart();
    } else current += w;
  }
  // the last page carries the real options; if they don't fit, add one more page
  if (`${current.trim()}\n${optionText(screen.options)}`.length > USSD_LIMIT) {
    pages.push({ body: current.trim(), options: [more] });
    current = "";
  }
  pages.push({ body: current.trim() || "…", options: screen.options });
  return pages;
}

export const screenText = (s: Screen) => `${s.body}\n${optionText(s.options)}`;
