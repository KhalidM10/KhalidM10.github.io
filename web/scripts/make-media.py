"""
Builds the project images for every signal level from real screenshots in
web/media-src/:

  4G   ->  public/media/work/<name>.webp        (full colour, 1400 px wide)
  3G   ->  public/media/work/<name>-3g.png      (1-bit ordered dither, 700 px wide)
  EDGE ->  nothing: the page shows the alt text and what it saved

Run from web/:  python3 scripts/make-media.py
"""
from pathlib import Path
import numpy as np
from PIL import Image

SRC = Path("media-src")
OUT = Path("public/media/work")
OUT.mkdir(parents=True, exist_ok=True)

PAPER = (239, 237, 230)
INK = (19, 19, 18)

# name: (source file, crop box or None, gamma for the 3G dither)
# A higher gamma darkens mid-greys, so thin grey text survives on light UIs.
JOBS = {
    "continental-order": ("continental-order.jpg", (0, 0, 1434, 840), 1.0),
    "continental-home": ("continental-home.jpg", (0, 0, 1434, 840), 1.0),
    "medassist-triage": ("medassist-triage.png", None, 2.6),
}


BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32


def dither(img: Image.Image, width: int, gamma: float) -> Image.Image:
    """Ordered (Bayer 4x4) dither to two colours: ink and paper."""
    h = round(img.height * width / img.width)
    g = np.asarray(img.convert("L").resize((width, h), Image.LANCZOS), dtype=float) / 255
    # contrast curve: near-white -> paper, near-black stays dotted so dark UIs keep texture
    g = np.clip((g - 0.04) / (0.9 - 0.04), 0, 1) ** gamma
    threshold = np.tile(BAYER, (h // 4 + 1, width // 4 + 1))[:h, :width]
    bits = (g > threshold).astype(np.uint8)
    out = Image.fromarray(bits, mode="P")
    out.putpalette([*INK, *PAPER] + [0] * (256 - 2) * 3)
    return out


for name, (file, box, gamma) in JOBS.items():
    img = Image.open(SRC / file).convert("RGB")
    if box:
        img = img.crop(box)
    full = img.resize((1400, round(img.height * 1400 / img.width)), Image.LANCZOS)
    full.save(OUT / f"{name}.webp", "WEBP", quality=74, method=6)
    dither(img, 700, gamma).save(OUT / f"{name}-3g.png", optimize=True, bits=1)
    print(name, full.size, (OUT / f"{name}.webp").stat().st_size, (OUT / f"{name}-3g.png").stat().st_size)
