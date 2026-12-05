# Bruk: last ned terrarium-fliser z=4 (16x16) fra https://s3.amazonaws.com/elevation-tiles-prod/terrarium/4/{x}/{y}.png
#       til en mappe som {x}_{y}.png, kjør deretter: python3 tools/lag_dybdekart.py <mappe> data/depth-025.png
# Resampler terrarium-fliser (Web Mercator, z=4) til et 0,25°-rutenett og lagrer dybde 0–254 m som gråtone-PNG.
# 0 = land (over havet i dag), n = n meter dypt, 255 = dypere enn 254 m.
import sys, math
from PIL import Image
tiles_dir, out = sys.argv[1], sys.argv[2]
Z, N, T = 4, 16, 256
W = N * T
mosaic = Image.new('RGB', (W, W))
for x in range(N):
    for y in range(N):
        mosaic.paste(Image.open(f'{tiles_dir}/{x}_{y}.png').convert('RGB'), (x * T, y * T))
px = mosaic.load()
STEP, LAT_MAX = 0.25, 84.0
cols, rows = int(360 / STEP), int(2 * LAT_MAX / STEP)
img = Image.new('L', (cols, rows))
o = img.load()
for j in range(rows):
    lat = LAT_MAX - (j + 0.5) * STEP
    phi = math.radians(lat)
    my = (1 - math.log(math.tan(phi) + 1 / math.cos(phi)) / math.pi) / 2 * W
    yy = min(W - 1, max(0, int(my)))
    for i in range(cols):
        lon = -180 + (i + 0.5) * STEP
        xx = min(W - 1, int((lon + 180) / 360 * W))
        r, g, b = px[xx, yy]
        e = r * 256 + g + b / 256 - 32768
        o[i, j] = 0 if e >= 0 else min(255, int(round(-e)))
img.save(out, optimize=True)
print(cols, rows)
