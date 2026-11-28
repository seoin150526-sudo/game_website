"""src/images의 그림을 게임에 필요한 크기로 줄인다 (원본은 art/higgsfield/에 그대로 있음).

실행: python scripts/shrink-images.py
- 캐릭터·꾸밈·아이콘: 긴 변 192px, 공격 효과(fx-*): 긴 변 256px, 배경(map/menu-background): 그대로
- 게임 속 크기(40~220px)보다 넉넉해서 화질은 그대로고, 사이트 용량이 크게 줄어든다
"""
from pathlib import Path

from PIL import Image

IMAGES = Path(__file__).resolve().parent.parent / 'src' / 'images'
KEEP = {'map-background', 'menu-background'}


def max_side(name):
    return 256 if name.startswith('fx-') else 192


def shrink(path):
    if path.stem in KEEP:
        return False
    im = Image.open(path)
    limit = max_side(path.stem)
    if max(im.size) <= limit:
        return False
    im = im.convert('RGBA')
    im.thumbnail((limit, limit), Image.LANCZOS)
    im.save(path, optimize=True)
    return True


if __name__ == '__main__':
    n = sum(shrink(p) for p in sorted(IMAGES.glob('*.png')))
    print(f'{n}개를 줄였어요.')
