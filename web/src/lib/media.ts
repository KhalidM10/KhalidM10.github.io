// Build-time only: imported by server components, never by client ones.
import { statSync } from "node:fs";
import { join } from "node:path";
import { RICH_FONTS } from "./signal";

/** Real file sizes, read at build time, so the site can say what each level costs. */

const PUBLIC = join(process.cwd(), "public");
const bytes = (path: string) => {
  try {
    return statSync(join(PUBLIC, path)).size;
  } catch {
    return 0;
  }
};

export type ImageCost = { full: number; dither: number };

export function imageCost(name: string): ImageCost {
  return { full: bytes(`/media/work/${name}.webp`), dither: bytes(`/media/work/${name}-3g.png`) };
}

export function richFontBytes() {
  return RICH_FONTS.reduce((sum, f) => sum + bytes(f), 0);
}

/** The CV lives outside web/ (repo root output/pdf), served at /output/pdf/. */
export function resumeBytes() {
  try {
    return statSync(join(process.cwd(), "..", "output", "pdf", "khalid-mohamed-rabe-resume.pdf")).size;
  } catch {
    return 0;
  }
}

export const kb =(n: number) => `${Math.max(1, Math.round(n / 1024))} KB`;
