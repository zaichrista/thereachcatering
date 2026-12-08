# Turns the originals in photos-originals/ into web images in deploy/images/photos/.
# Blurs private details, converts to sRGB, applies a light exposure lift where needed, and cuts the close-up crops.
# Run: python3 scripts/prepare-photos.py   (needs Pillow). Originals are never published.
import io, json, pathlib
from PIL import Image, ImageOps, ImageCms, ImageDraw, ImageFilter
root = pathlib.Path(__file__).resolve().parent.parent
src, out = root / 'photos-originals', root / 'deploy/images/photos'
out.mkdir(parents=True, exist_ok=True)
# Coordinates below are on a copy scaled to the "ref" width.
BLUR = {  # photo: (ref width, [polygons])
    1: (1500, [[(905, 702), (968, 696), (975, 790), (915, 798)]]),            # event organiser's logo on the dietary sign
    3: (1500, [[(662, 1608), (730, 1522), (908, 1628), (832, 1718)]]),        # business card: QR code, phone and email
    4: (2000, [[(232, 230), (340, 232), (343, 386), (236, 392)]]),            # framed Wi-Fi name and password
    27: (2000, [[(208, 652), (290, 660), (290, 728), (208, 720)],             # event organiser's logo, first sign
                [(314, 668), (392, 676), (390, 730), (312, 722)],             # event organiser's logo, second sign
                [(878, 1006), (1150, 1002), (1152, 1052), (880, 1056)],       # company name on the tea packets
                [(702, 394), (760, 396), (760, 470), (702, 468)]]),           # framed Wi-Fi sign
    28: (1500, [[(928, 886), (990, 868), (1004, 968), (944, 990)]]),          # event organiser's logo
    34: (2000, [[(385, 0), (850, 0), (850, 45), (782, 70), (775, 200), (600, 232), (520, 215), (515, 138), (385, 132)]]),  # guests seated behind
    36: (1500, [[(134, 642), (206, 642), (206, 683), (134, 683)],         # price stickers on the honey bottles
                [(1266, 662), (1350, 668), (1346, 738), (1262, 732)]]),
}
GAMMA = {1: .86, 9: .9, 6: .93}  # below 1 brightens the mid-tones
# name: (photo, ref width, crop box or None)
SHOTS = {
    'team-buffet': (1, 1500, None), 'dips': (1, 1500, (520, 740, 1440, 1300)), 'dining-pink': (2, 1500, None),
    'sandwich-counter': (3, 1500, None), 'coffee-cups': (3, 1500, (700, 60, 1500, 660)), 'buffet-wide': (4, 2000, None),
    'bar-guests': (5, 2000, None), 'macarons': (6, 1500, None), 'sweets': (6, 1500, (180, 620, 1330, 1500)),
    'red-wine': (7, 2000, None), 'chef-serving': (8, 2000, None), 'sandwiches': (8, 2000, (0, 800, 1650, 1500)),
    'dining-chandeliers': (9, 1500, None), 'sharing-spread': (10, 1500, None), 'skewers': (10, 1500, (0, 1240, 1500, 1980)),
    'sliders': (10, 1500, (230, 700, 1360, 1240)), 'salads': (11, 1500, None), 'salad-bowl': (11, 1500, (30, 345, 725, 1040)),
    'pastry-table': (12, 1500, None), 'pastries': (12, 1500, (0, 600, 1380, 1450)), 'yoghurt': (12, 1500, (420, 30, 1500, 800)),
    'hot-buffet': (13, 1500, None),
    'drinks-station': (27, 2000, None), 'tea-and-juice': (27, 2000, (180, 700, 1750, 1180)),
    'sandwich-platters': (29, 2000, None), 'two-chefs': (31, 1500, None), 'sweet-counter': (32, 2000, None),
    'canapes': (34, 2000, (110, 330, 1750, 960)), 'drinks-table': (34, 2000, (0, 80, 1100, 540)),
    'mezze': (35, 1500, None), 'breakfast-pots': (36, 1500, None), 'granola-pots': (36, 1500, (100, 520, 1450, 1180)),
    'grill-skewers': (37, 1500, None), 'restaurant-buffet': (38, 1500, None), 'cauliflower': (39, 1500, None),
    'dishes-above': (40, 1932, None), 'pasta': (41, 1500, None), 'cheese-salad': (42, 1500, None),
    'arancini-halloumi': (43, 2000, None),
    'tiramisu': (44, 1500, None),
}
srgb = ImageCms.createProfile('sRGB')
cache = {}
def load(n):
    if n not in cache:
        im = ImageOps.exif_transpose(Image.open(src / f'{n}.jpg'))
        icc = im.info.get('icc_profile')
        im = im.convert('RGB')
        if icc:
            im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), srgb, outputMode='RGB')
        if n in BLUR:
            ref, polys = BLUR[n]; s = im.width / ref
            mask = Image.new('L', im.size, 0); d = ImageDraw.Draw(mask)
            for p in polys: d.polygon([(x * s, y * s) for x, y in p], fill=255)
            soft = im.filter(ImageFilter.GaussianBlur(16 * s))
            # grow the mask a little and feather it, keeping the whole marked area fully blurred
            m = mask.filter(ImageFilter.GaussianBlur(3 * s)).point(lambda v: min(255, v * 2))
            im = Image.composite(soft, im, m)
        if n in GAMMA:
            lut = [round(255 * (i / 255) ** GAMMA[n]) for i in range(256)]
            im = im.point(lut * 3)
        cache[n] = im
    return cache[n]
meta = {}
for name, (n, ref, box) in SHOTS.items():
    im = load(n)
    if box:
        s = im.width / ref; im = im.crop(tuple(round(v * s) for v in box))
    widths = sorted({w for w in (480, 960, 1600, 2200) if w < im.width} | {min(im.width, 2200)})
    for w in widths:
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6, 40, 2)).save(out / f'{name}-{w}.webp', quality=80, method=6)  # saved without camera or location metadata
    meta[name] = {'widths': widths, 'w': widths[-1], 'h': round(im.height * widths[-1] / im.width)}
(root / 'scripts/photos.json').write_text(json.dumps(meta, indent=1))
print(len(meta), 'photos,', len(list(out.glob('*.webp'))), 'files,', round(sum(f.stat().st_size for f in out.glob('*.webp')) / 1e6, 1), 'MB')
