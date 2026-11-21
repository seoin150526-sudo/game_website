// 직접 만든 이미지로 임시 그림을 바꾸는 장치 (Polish P5)
//
// 쓰는 법: survival/src/images/ 폴더에 "<텍스처 이름>.png"를 넣는다. (예: slime.png, boss.png)
//   - 텍스처 이름과 크기, AI 프롬프트는 survival/ASSETS.md 참고
//   - 크기는 아무래도 된다. 투명한 여백을 잘라내고, 정해진 크기 안에 비율을 지켜 줄여 넣는다
//   - 이미지가 없는 그림은 지금처럼 코드로 그린 임시 그림을 쓴다
//
// Vite가 빌드할 때 images 폴더의 파일을 자동으로 찾아 함께 묶는다. (목록 파일을 따로 고칠 필요 없음)
import { TEX } from './placeholders.js';

const FILES = import.meta.glob('../images/*.{png,webp}', { eager: true, query: '?url', import: 'default' });

// 텍스처 이름 → 이미지 주소
const IMAGE_URLS = {};
Object.entries(FILES).forEach(([path, url]) => {
  const name = path.split('/').pop().replace(/\.[^.]+$/, '');
  IMAGE_URLS[name] = url;
});

// 불러온 원본 이미지는 "raw:<이름>"으로 따로 두고, 게임용 크기로 줄인 것을 원래 이름으로 만든다.
const RAW = (key) => `raw:${key}`;

// 맞추는 방식
//   feet  : 바닥에 서 있는 것. 가로 가운데 + 아래쪽에 붙인다 (발이 바닥에 닿게)
//   fill  : 바닥 타일·안개처럼 칸 전체를 채우는 것. 여백을 자르지 않고 늘려서 채운다
//   center: 나머지(아이콘·투사체·보석 등). 가운데에 놓는다
const FIT = {
  [TEX.playerBody]: 'feet',
  [TEX.slime]: 'feet',
  [TEX.lizard]: 'feet',
  [TEX.lizardStep]: 'feet',
  [TEX.knight]: 'feet',
  [TEX.knightStep]: 'feet',
  [TEX.knightBroken]: 'feet',
  [TEX.knightBrokenStep]: 'feet',
  [TEX.boss]: 'feet',
  [TEX.tree]: 'feet',
  [TEX.rock]: 'feet',
  [TEX.tombstone]: 'feet',
  [TEX.ruin]: 'feet',
  [TEX.mushroom]: 'feet',
  [TEX.ground]: 'fill',
  [TEX.fog]: 'fill',
};

// 기본 그림 하나로 자동으로 만드는 움직임 그림 (placeholders.js의 drawScaled와 같은 값)
// from 그림을 (ax, ay) 기준으로 가로 sx배, 세로 sy배
const DERIVED = {
  [TEX.slimeSquash]: { from: TEX.slime, ax: 12, ay: 18, sx: 1.15, sy: 0.85 },
  [TEX.slimeStretch]: { from: TEX.slime, ax: 12, ay: 18, sx: 0.9, sy: 1.12 },
  [TEX.bossBreathe]: { from: TEX.boss, ax: 48, ay: 90, sx: 1.03, sy: 0.97 },
};

// 따로 이미지가 없으면 대신 쓸 그림. tint가 있으면 그 색으로 물들인다 (밝기는 그대로, 색만 바뀜)
const FALLBACK = {
  [TEX.batDown]: { from: TEX.bat },
  [TEX.lizardStep]: { from: TEX.lizard },
  [TEX.knightStep]: { from: TEX.knight },
  [TEX.knightBroken]: { from: TEX.knight },
  [TEX.knightBrokenStep]: { from: TEX.knightBroken },
  [TEX.fireballPurple]: { from: TEX.fireball, tint: '#a970ff' },
  [TEX.iconFireballPurple]: { from: TEX.iconFireball, tint: '#a970ff' },
  [TEX.swordPurple]: { from: TEX.sword, tint: '#a970ff' },
  [TEX.wavePurple]: { from: TEX.wave, tint: '#a970ff' },
  [TEX.iconSlasherPurple]: { from: TEX.iconSlasher, tint: '#a970ff' },
  [TEX.shurikenRed]: { from: TEX.shuriken, tint: '#ff3b45' },
  [TEX.iconGuardianRed]: { from: TEX.iconGuardian, tint: '#ff3b45' },
  [TEX.iconThunderBlue]: { from: TEX.iconThunder, tint: '#4aa8ff' },
};

// 시작 화면(MenuScene)의 preload에서 부른다. images 폴더의 이미지를 모두 불러온다.
export function preloadImageAssets(scene) {
  Object.entries(IMAGE_URLS).forEach(([key, url]) => {
    if (!scene.textures.exists(RAW(key))) scene.load.image(RAW(key), url);
  });
}

// 이미지로 바꿀 수 있으면 w×h 텍스처를 만들고 true. 없으면 false (임시 그림을 그린다)
export function createTextureFromImage(scene, key, w, h) {
  const canvas = buildCanvas(scene, key, w, h);
  if (!canvas) return false;
  const tex = scene.textures.createCanvas(key, w, h);
  tex.getContext().drawImage(canvas, 0, 0);
  tex.refresh();
  return true;
}

// 지금 이미지로 바뀐 텍스처 이름 목록 (개발용 확인)
export function replacedTextureKeys(scene) {
  return Object.values(TEX).filter((key) => buildPlan(scene, key) !== null);
}

function buildPlan(scene, key) {
  if (scene.textures.exists(RAW(key))) return 'image';
  if (DERIVED[key] && buildPlan(scene, DERIVED[key].from)) return 'derived';
  if (FALLBACK[key] && buildPlan(scene, FALLBACK[key].from)) return 'fallback';
  return null;
}

function buildCanvas(scene, key, w, h) {
  if (scene.textures.exists(RAW(key))) {
    return fitImage(scene.textures.get(RAW(key)).getSourceImage(), w, h, FIT[key] ?? 'center');
  }
  const derived = DERIVED[key];
  if (derived) {
    const base = buildCanvas(scene, derived.from, w, h);
    if (base) {
      const { canvas, ctx } = newCanvas(w, h);
      ctx.translate(derived.ax, derived.ay);
      ctx.scale(derived.sx, derived.sy);
      ctx.translate(-derived.ax, -derived.ay);
      ctx.drawImage(base, 0, 0);
      return canvas;
    }
  }
  const fallback = FALLBACK[key];
  if (fallback) {
    const base = buildCanvas(scene, fallback.from, w, h);
    if (base) return fallback.tint ? recolor(base, fallback.tint) : base;
  }
  return null;
}

// 원본 이미지를 w×h 안에 맞춰 넣는다.
function fitImage(source, w, h, mode) {
  const { canvas, ctx } = newCanvas(w, h);
  if (mode === 'fill') {
    const step = shrink(source, 0, 0, source.width, source.height, w, h);
    ctx.drawImage(step.canvas, step.x, step.y, step.w, step.h, 0, 0, w, h);
    return canvas;
  }
  const box = opaqueBounds(source);
  if (!box) return canvas; // 완전히 투명한 이미지
  const scale = Math.min(w / box.w, h / box.h);
  const dw = Math.max(1, Math.round(box.w * scale));
  const dh = Math.max(1, Math.round(box.h * scale));
  const dx = Math.round((w - dw) / 2);
  const dy = mode === 'feet' ? h - dh : Math.round((h - dh) / 2);
  const step = shrink(source, box.x, box.y, box.w, box.h, dw, dh);
  ctx.drawImage(step.canvas, step.x, step.y, step.w, step.h, dx, dy, dw, dh);
  return canvas;
}

// 투명하지 않은 부분의 상자 (여백 자르기)
function opaqueBounds(source) {
  const { canvas, ctx } = newCanvas(source.width, source.height);
  ctx.drawImage(source, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, source.width, source.height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  canvas.width = 0; // 메모리 정리
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

// 큰 이미지를 한 번에 작게 줄이면 지글거리므로, 반씩 여러 번 줄인다.
function shrink(source, x, y, w, h, targetW, targetH) {
  let current = { canvas: source, x, y, w, h };
  while (current.w / 2 >= targetW && current.h / 2 >= targetH) {
    const nw = Math.ceil(current.w / 2);
    const nh = Math.ceil(current.h / 2);
    const { canvas, ctx } = newCanvas(nw, nh);
    ctx.drawImage(current.canvas, current.x, current.y, current.w, current.h, 0, 0, nw, nh);
    current = { canvas, x: 0, y: 0, w: nw, h: nh };
  }
  return current;
}

// 밝기는 그대로 두고 색(색상·채도)만 color로 바꾼다. 투명한 곳은 그대로.
function recolor(base, color) {
  const { canvas, ctx } = newCanvas(base.width, base.height);
  ctx.drawImage(base, 0, 0);
  ctx.globalCompositeOperation = 'color';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, base.width, base.height);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(base, 0, 0);
  return canvas;
}

function newCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx };
}
