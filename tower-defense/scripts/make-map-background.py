"""힉스필드로 만든 재료로 맵 배경(src/images/map-background.png)을 조립한다.

실행: python scripts/make-map-background.py

재료 (art/higgsfield/)
  tex-seabed.png   바다 밑 바닥 (반복해서 깐다)
  tex-sand.png     흙길 (길 모양대로 오려 붙인다)
  parts/*.png      용궁, 해초, 불가사리, 말미잘, 바위, 산호, 거북이 (cut-sprites.py로 자른 것)

길·용궁·꾸밈 위치는 src/mapData.js에서 가져오므로, 게임 속 길과 그림 속 길이 항상 정확히 맞는다.
mapData.js를 바꾸면 이 스크립트만 다시 실행하면 된다.
"""
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'art' / 'higgsfield'
OUT = ROOT / 'src' / 'images' / 'map-background.jpg'

# mapData.js의 숫자를 node로 읽어 온다
data = json.loads(subprocess.check_output(
    ['node', '-e', "import('./src/mapData.js').then(m=>console.log(JSON.stringify({TILE:m.TILE,MAP:m.MAP})))"],
    cwd=ROOT, text=True))
TILE, MAP = data['TILE'], data['MAP']
W, H = MAP['cols'] * TILE, MAP['rows'] * TILE  # 1280 × 576


def center(c, r):
    return c * TILE + TILE // 2, r * TILE + TILE // 2


def tiled(path, tile_size):
    tex = Image.open(path).convert('RGB').resize((tile_size, tile_size), Image.LANCZOS)
    out = Image.new('RGB', (W, H))
    for y in range(0, H, tile_size):
        for x in range(0, W, tile_size):
            out.paste(tex, (x, y))
    return out


def road_mask(width):
    mask = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(mask)
    pts = [center(c, r) for c, r in MAP['path']]
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        d.rectangle([min(x1, x2) - width // 2, min(y1, y2) - width // 2, max(x1, x2) + width // 2, max(y1, y2) + width // 2], fill=255)
    return mask


def paste_sprite(base, name, cx, cy, box_w, box_h, anchor='center'):
    im = Image.open(ART / 'parts' / f'{name}.png').convert('RGBA')
    im.thumbnail((box_w, box_h), Image.LANCZOS)
    x = cx - im.width // 2
    y = cy - im.height // 2 if anchor == 'center' else cy - im.height
    base.alpha_composite(im, (int(x), int(y)))


# 1. 바다 바닥
img = tiled(ART / 'tex-seabed.png', 384).convert('RGBA')

# 2. 흙길: 어두운 테두리 → 모래 → 가장자리 살짝 그늘
# 모래가 너무 밝으면 진지한 바닷속 분위기와 안 맞아서 조금 어둡게 (0.75배)
sand = tiled(ART / 'tex-sand.png', 256).point(lambda v: int(v * 0.75)).convert('RGBA')
edge = road_mask(TILE - 2).filter(ImageFilter.GaussianBlur(1.5))
dark = Image.new('RGBA', (W, H), (30, 22, 14, 0))
dark.putalpha(edge.point(lambda v: int(v * 0.9)))
img.alpha_composite(dark)
inner = road_mask(TILE - 12).filter(ImageFilter.GaussianBlur(1))
sand.putalpha(inner)
img.alpha_composite(sand)
# 길 가장자리 안쪽 그늘 (입체감)
shade = road_mask(TILE - 12).filter(ImageFilter.GaussianBlur(6))
shade_arr = 255 - np.array(shade)
shade_arr = np.where(np.array(inner) > 0, shade_arr * 0.45, 0).astype(np.uint8)
shadow = Image.new('RGBA', (W, H), (20, 12, 4, 0))
shadow.putalpha(Image.fromarray(shade_arr))
img.alpha_composite(shadow)

# 3. 용궁: 은은한 빛 + 건물
p = MAP['palace']
px, py = p['col'] * TILE, p['row'] * TILE
pw, ph = p['cols'] * TILE, p['rows'] * TILE
glow = Image.new('L', (W, H), 0)
ImageDraw.Draw(glow).ellipse([px - 40, py - 20, px + pw + 40, py + ph + 20], fill=110)
glow = glow.filter(ImageFilter.GaussianBlur(40))
light = Image.new('RGBA', (W, H), (95, 208, 255, 0))
light.putalpha(glow)
img.alpha_composite(light)
paste_sprite(img, 'palace', px + pw // 2, py + ph // 2 + 8, pw + 16, ph)

# 4. 꾸밈 (mapData.js의 decor 칸)
DECOR_BOX = {'seaweed': 56, 'starfish': 44, 'anemone': 50, 'rock': 56, 'coral': 50, 'turtle': 58}
for d in MAP['decor']:
    cx, cy = center(d['col'], d['row'])
    s = DECOR_BOX.get(d['type'], 52)
    paste_sprite(img, d['type'], cx, cy, s, s)

# 5. 위쪽은 조금 밝게, 가장자리는 어둡게 (깊은 바다 느낌)
yy, xx = np.mgrid[0:H, 0:W]
vignette = np.clip(((xx - W / 2) / (W / 2)) ** 2 * 0.35 + ((yy - H / 2) / (H / 2)) ** 2 * 0.35, 0, 1)
top_light = np.clip(1 - yy / H, 0, 1) * 0.10
arr = np.array(img).astype(np.float32)
arr[..., :3] *= (1 - vignette[..., None] * 0.55)
arr[..., :3] += top_light[..., None] * np.array([90, 170, 230])
img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')

img.convert('RGB').save(OUT, quality=90)
print(f'맵 배경을 만들었어요: {OUT} ({W}×{H})')
