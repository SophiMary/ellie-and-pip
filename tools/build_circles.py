"""Build the small category-circle pictures -> img/circle-<name>-{76,152,228}.webp
Small copies stay sharp; full-size covers look jagged when the browser shrinks them.
Each entry: cover name -> centre x, centre y, crop size, as if the cover were 300 px wide."""
import os
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CROP = {'coffee': (145, 215, 190), 'tomorrow': (150, 190, 150), 'karnataka': (149, 180, 325), 'zoro': (150, 185, 185),
        'yoga': (150, 182, 225), 'dino': (78, 95, 92), 'book-abc': (150, 180, 200),
        'minimalist': (150, 187, 275)}
SRC = {'minimalist': 'chakka-51-art'}  # covers not named img/cover-<name>.webp
for n, (x, y, s) in CROP.items():
    im = Image.open(f"{R}/img/{SRC.get(n, 'cover-' + n)}.webp").convert('RGB'); k = im.width / 300
    pad = im.width // 4; big = Image.new('RGB', (im.width + 2 * pad, im.height + 2 * pad), im.getpixel((3, 3))); big.paste(im, (pad, pad))
    c = big.crop([round(v * k) + pad for v in (x - s / 2, y - s / 2, x + s / 2, y + s / 2)])
    for w in (76, 152, 228):
        c.resize((w, w), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6, 60, 2)).save(f'{R}/img/circle-{n}-{w}.webp', quality=92, method=6)
