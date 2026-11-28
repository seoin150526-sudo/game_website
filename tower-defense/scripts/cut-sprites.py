"""힉스필드로 만든 스프라이트 시트(초록 배경 위에 그림 여러 개)를 잘라 src/images/에 넣는다.

쓰는 법:
  python scripts/cut-sprites.py <시트.png> <이름1> <이름2> ...
  - 이름 순서: 시트에서 위 줄부터, 왼쪽에서 오른쪽으로
  - 이름 대신 '-'를 쓰면 그 그림은 건너뛴다
예:
  python scripts/cut-sprites.py art/higgsfield/sheet-fish.png tower-squirt tower-puffer ...

하는 일:
  1. 초록 배경(#00FF00 근처)을 투명하게 지우고, 가장자리에 묻은 초록빛을 뺀다
  2. 서로 떨어진 그림 덩어리를 찾아 하나씩 자른다 (작은 반짝이·물방울은 가까운 큰 그림에 붙인다)
  3. 위→아래, 왼쪽→오른쪽 순서로 이름을 붙여 src/images/<이름>.png 로 저장한다
"""
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent

# 저장할 곳 (기본: src/images). OUT_DIR 환경 변수로 바꿀 수 있다
OUT = Path(os.environ['OUT_DIR']) if os.environ.get('OUT_DIR') else ROOT / 'src' / 'images'


def key_out_green(rgb):
    r, g, b = [rgb[..., i].astype(np.int16) for i in range(3)]
    # 초록이 빨강·파랑보다 얼마나 센지 (배경 #00FF00 이면 아주 큼)
    greenness = g - np.maximum(r, b)
    alpha = np.clip(255 - (greenness - 60) * 4, 0, 255).astype(np.uint8)
    # 가장자리 초록빛 빼기: 배경과 섞인 가장자리(초록이 아주 센 곳)만 초록을 빨강·파랑 중 큰 값까지 낮춘다
    # (해초·거북이처럼 원래 초록인 그림의 색은 그대로 둔다)
    spill = greenness > 60
    g2 = np.where(spill, np.maximum(r, b), g)
    out = np.dstack([r, g2, b, alpha]).astype(np.uint8)
    return out


def find_sprites(rgba, min_area):
    solid = rgba[..., 3] > 40
    # 가까운 조각(지느러미 사이 틈, 반짝이)을 한 덩어리로 묶는다
    grown = ndimage.binary_dilation(solid, iterations=10)
    labels, n = ndimage.label(grown)
    boxes = []
    for i, sl in enumerate(ndimage.find_objects(labels), start=1):
        area = int((labels[sl] == i).sum())
        if area < min_area:
            continue
        ys, xs = sl
        boxes.append((ys.start, ys.stop, xs.start, xs.stop))
    return boxes


def order_boxes(boxes, img_h):
    # 줄 나누기: 세로 가운데가 비슷한 것끼리 한 줄
    boxes = sorted(boxes, key=lambda b: (b[0] + b[1]) / 2)
    rows, row = [], []
    tol = img_h * 0.12
    for b in boxes:
        cy = (b[0] + b[1]) / 2
        if row and abs(cy - np.mean([(x[0] + x[1]) / 2 for x in row])) > tol:
            rows.append(row)
            row = []
        row.append(b)
    if row:
        rows.append(row)
    ordered = []
    for r in rows:
        ordered.extend(sorted(r, key=lambda b: b[2]))
    return ordered


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    sheet = Path(sys.argv[1])
    names = sys.argv[2:]
    img = Image.open(sheet).convert('RGB')
    rgba = key_out_green(np.array(img))
    h, w = rgba.shape[:2]
    boxes = order_boxes(find_sprites(rgba, min_area=(w * h) // 400), h)
    if len(boxes) != len(names):
        print(f'그림 {len(boxes)}개를 찾았는데 이름은 {len(names)}개예요. 시트를 확인해 주세요.')
        for b in boxes:
            print('  상자', b)
        sys.exit(1)
    OUT.mkdir(parents=True, exist_ok=True)
    for (y0, y1, x0, x1), name in zip(boxes, names):
        if name == '-':
            continue
        crop = rgba[y0:y1, x0:x1].copy()
        Image.fromarray(crop, 'RGBA').save(OUT / f'{name}.png')
        print(f'  {name}.png  ({x1 - x0}×{y1 - y0})')
    print(f'{OUT} 에 저장했어요.')


if __name__ == '__main__':
    main()
    # 게임에 필요한 크기로 줄이기 (원본 시트는 art/에 그대로)
    import runpy
    if 'OUT_DIR' not in os.environ:
        runpy.run_path(str(ROOT / 'scripts' / 'shrink-images.py'), run_name='__main__')
