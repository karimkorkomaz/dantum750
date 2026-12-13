"""Cut the plinth's stone from Poly Haven marble_01 (CC0), one tile per face, so no grout joint shows.

Spec 14, "Stone": crop inside a single tile (6 px clear of the joints), extend by a horizontally
mirrored copy offset 40 px vertically and cross-faded over 60 px, uniform scale only. Diffuse is
warmed by #F2E2CC; roughness is remapped to 0.62-0.85 (honed). The mirrored copy's normal map has
its X (red) channel inverted, so the light still reads correctly across the mirror.

Run: python site/scripts/plinth-textures.py   (writes site/public/textures/plinth/*.jpg)
"""
from pathlib import Path
from PIL import Image, ImageOps, ImageStat

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'assets/textures/marble_01'
OUT = ROOT / 'site/public/textures/plinth'
MAPS = {'diff': 'marble_01_diff_1k.jpg', 'nor': 'marble_01_nor_gl_1k.jpg', 'rough': 'marble_01_rough_1k.jpg'}
PX_PER_M = 537            # the top face's density; every face uses the same (uniform scale)
UPSCALE = 2               # Lanczos x2 so the GPU samples a smoother image (no new detail is claimed)
OFFSET, FADE = 40, 60

def load(k):
    return Image.open(SRC / MAPS[k]).convert('RGB')

def extend(tile_box, out_w, out_h, k, im):
    """Copies of the tile side by side, every other one mirrored and offset vertically, cross-faded."""
    x0, y0, x1, y1 = tile_box
    tw = x1 - x0
    out = Image.new('RGB', (out_w, out_h))
    ramp = Image.linear_gradient('L').rotate(90, expand=True).resize((FADE, out_h))  # 0 left -> 255 right
    ramp = ImageOps.mirror(ramp) if ramp.getpixel((0, 0)) > 128 else ramp
    x, i = 0, 0
    while x < out_w:
        dy = (i % 2) * OFFSET
        piece = im.crop((x0, y0 + dy, x1, y0 + dy + out_h))
        if i % 2:
            piece = ImageOps.mirror(piece)
            if k == 'nor':
                r, g, b = piece.split()
                piece = Image.merge('RGB', (ImageOps.invert(r), g, b))
        mask = Image.new('L', (tw, out_h), 255)
        if i > 0:
            mask.paste(ramp, (0, 0))
        out.paste(piece, (x, 0), mask)
        x += tw - FADE
        i += 1
    return out

WARM = (0xF2, 0xE2, 0xCC)

CALM = 0.62  # review 18 W1: the diffuse compressed 38% around its mean, so the dark crackle veins lighten

def finish(k, im):
    if k == 'diff':
        means = ImageStat.Stat(im).mean
        bands = [b.point(lambda v, w=w, m=m: (m + (v - m) * CALM) * w / 255) for b, w, m in zip(im.split(), WARM, means)]
        return Image.merge('RGB', bands)
    if k == 'rough':
        return im.point(lambda v: 255 * 0.62 + v * 0.23)
    return im

FACES = {
    # name: (tile box inside the joints, face size in m)
    'top': ((71, 221, 469, 449), (0.90, 0.35)),
    'front': ((326, 466, 594, 689), (0.90, 0.09)),
    'side': ((326, 466, 594, 689), (0.35, 0.09)),
}
OUT.mkdir(parents=True, exist_ok=True)
for k in MAPS:
    arr = load(k)
    for name, (box, (wm, hm)) in FACES.items():
        w, h = round(wm * PX_PER_M), round(hm * PX_PER_M)
        avail = box[3] - box[1] - OFFSET
        assert h <= avail, (name, h, avail)
        im = finish(k, extend(box, w, h, k, arr))
        im = im.resize((w * UPSCALE, h * UPSCALE), Image.LANCZOS)
        im.save(OUT / f'{name}_{k}.jpg', quality=88)
        print(name, k, im.size)
