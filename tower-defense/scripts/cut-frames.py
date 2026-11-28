"""움직임 프레임 시트(초록 배경, 2×2 칸에 같은 캐릭터 4장)를 잘라 src/images/에 넣는다.

쓰는 법:
  python scripts/cut-frames.py <시트.png> <이름> [칸 가로 수] [칸 세로 수]
  예: python scripts/cut-frames.py art/higgsfield/anim/tower-squirt.png tower-squirt
      → src/images/tower-squirt-1.png ~ tower-squirt-4.png  (프레임 순서: 위 줄 왼쪽 → 오른쪽, 다음 줄)
      → src/images/tower-squirt.png  (1번 프레임. 움직임이 없는 곳에서 쓰는 기본 그림)
  잘못 나온 칸을 빼려면 SKIP 환경 변수에 칸 번호를 쉼표로 (예: SKIP=1 → 1번 칸 빼고 나머지를 1번부터 다시 번호)

캐릭터가 프레임마다 흔들리지 않도록, 4장을 모두 **같은 크기의 상자**로 자른다.
(각 칸에서 그림이 있는 부분을 모두 합친 상자 하나로 자름)
"""
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'scripts'))
OUT = ROOT / 'src' / 'images'


def key_out_green(rgb):
    r, g, b = [rgb[..., i].astype(np.int16) for i in range(3)]
    greenness = g - np.maximum(r, b)
    alpha = np.clip(255 - (greenness - 60) * 4, 0, 255).astype(np.uint8)
    g2 = np.where(greenness > 60, np.maximum(r, b), g)
    return np.dstack([r, g2, b, alpha]).astype(np.uint8)


def main_object_mask(alpha):
    """칸 안에서 가장 큰 덩어리(+가까운 조각)만 남긴다. 옆 칸에서 넘어온 조각이나 잡티를 지운다."""
    solid = alpha > 40
    # 얇은 선(시트에 그려진 칸 테두리)은 덩어리 고르기에서 뺀다: 두께 6px 이하는 깎아 내고 고른다
    thick = ndimage.binary_opening(solid, iterations=3)
    if not thick.any():
        thick = solid
    grown = ndimage.binary_dilation(thick, iterations=8)
    labels, n = ndimage.label(grown)
    if n == 0:
        return solid
    sizes = ndimage.sum(thick, labels, range(1, n + 1))
    keep = labels == (int(np.argmax(sizes)) + 1)
    # 고른 덩어리 근처의 원래 픽셀(가는 낚싯줄·지느러미 끝 등)은 살린다
    near = ndimage.binary_dilation(keep, iterations=4)
    return solid & near


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    sheet, name = Path(sys.argv[1]), sys.argv[2]
    cols = int(sys.argv[3]) if len(sys.argv) > 3 else 2
    rows = int(sys.argv[4]) if len(sys.argv) > 4 else 2
    rgba = key_out_green(np.array(Image.open(sheet).convert('RGB')))
    h, w = rgba.shape[:2]
    cw, ch = w // cols, h // rows

    skip = {int(x) for x in os.environ.get('SKIP', '').split(',') if x.strip()}
    cells = []
    for r in range(rows):
        for c in range(cols):
            if r * cols + c + 1 in skip:
                continue
            cell = rgba[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw].copy()
            mask = main_object_mask(cell[..., 3])
            cell[..., 3] = np.where(mask, cell[..., 3], 0)
            cells.append(cell)

    # 그림 무게중심을 맞춰서(프레임마다 조금씩 다른 자리에 그려졌어도) 같은 자리에 오게 한다
    centers = []
    for cell in cells:
        ys, xs = np.nonzero(cell[..., 3] > 40)
        centers.append((ys.mean(), xs.mean()) if len(xs) else (ch / 2, cw / 2))
    cy0, cx0 = np.mean([c[0] for c in centers]), np.mean([c[1] for c in centers])
    aligned = []
    for cell, (cy, cx) in zip(cells, centers):
        dy, dx = int(round(cy0 - cy)), int(round(cx0 - cx))
        moved = np.zeros_like(cell)
        ys0, ys1 = max(0, dy), min(ch, ch + dy)
        xs0, xs1 = max(0, dx), min(cw, cw + dx)
        moved[ys0:ys1, xs0:xs1] = cell[ys0 - dy:ys1 - dy, xs0 - dx:xs1 - dx]
        aligned.append(moved)

    union = np.zeros((ch, cw), bool)
    for cell in aligned:
        union |= cell[..., 3] > 40
    ys, xs = np.nonzero(union)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1

    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob(f'{name}-[0-9]*.png'):  # 예전 프레임 지우기 (프레임 수가 줄었을 때)
        if old.stem[len(name) + 1:].isdigit():
            old.unlink()
    for i, cell in enumerate(aligned, start=1):
        Image.fromarray(cell[y0:y1, x0:x1], 'RGBA').save(OUT / f'{name}-{i}.png')
    Image.fromarray(aligned[0][y0:y1, x0:x1], 'RGBA').save(OUT / f'{name}.png')
    print(f'  {name}-1 ~ {name}-{len(aligned)}  ({x1 - x0}x{y1 - y0})')


if __name__ == '__main__':
    main()
    # 게임에 필요한 크기로 줄이기 (원본 시트는 art/에 그대로)
    import runpy
    if 'OUT_DIR' not in os.environ:
        runpy.run_path(str(ROOT / 'scripts' / 'shrink-images.py'), run_name='__main__')
