// 힉스필드로 만든 그림으로 임시 그림을 바꾸는 장치 (4단계 그림 준비)
//
// 쓰는 법: tower-defense/src/images/ 폴더에 "<파일 이름>.png"를 넣는다. (예: tower-squirt.png)
//   - 파일 이름과 크기, 힉스필드 프롬프트는 tower-defense/ASSETS.md 참고
//   - 크기는 아무래도 된다. 투명한 여백을 잘라내고, 게임 속 크기 안에 비율을 지켜 줄여 넣는다
//   - 넣은 그림만 바뀌고, 없는 그림은 코드로 그린 임시 그림을 그대로 쓴다
//   - 그림만 바뀐다. 사거리·공격력 같은 숫자는 바뀌지 않는다
//
// Vite가 images 폴더의 파일을 자동으로 찾아 함께 묶는다. (목록 파일을 따로 고칠 필요 없음)
const FILES = import.meta.glob('../images/*.{png,webp,jpg,jpeg}', { eager: true, query: '?url', import: 'default' });

// 파일 이름(확장자 빼고) → 이미지 주소
const IMAGE_URLS = {};
Object.entries(FILES).forEach(([path, url]) => {
  const name = path.split('/').pop().replace(/\.[^.]+$/, '');
  IMAGE_URLS[name] = url;
});

// 불러온 원본 이미지는 "raw:<이름>"으로 따로 두고, 게임용 크기로 줄인 것을 원래 이름으로 만든다.
const RAW = (key) => `raw:${key}`;

// 배경처럼 칸 전체를 채우는 그림: 여백을 자르지 않고 정해진 크기로 늘려 채운다
const FILL = new Set(['map-background', 'menu-background']);

export function hasImage(scene, key) {
  return scene.textures.exists(RAW(key));
}

// 시작 화면(MenuScene)의 preload에서 부른다. images 폴더의 그림을 모두 불러온다.
export function preloadImageAssets(scene) {
  Object.entries(IMAGE_URLS).forEach(([key, url]) => {
    if (!scene.textures.exists(RAW(key))) scene.load.image(RAW(key), url);
  });
}

// 그림이 있으면 w×h 텍스처를 만들고 true. 없으면 false (임시 그림을 그린다)
// trim: 투명한 여백을 잘라낼지. 움직임 프레임은 프레임끼리 위치가 맞아야 해서 자르지 않는다
export function createTextureFromImage(scene, key, w, h, { trim = true } = {}) {
  if (!hasImage(scene, key)) return false;
  const source = scene.textures.get(RAW(key)).getSourceImage();
  const canvas = fitImage(source, w, h, FILL.has(key), trim);
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, w, h);
  tex.getContext().drawImage(canvas, 0, 0);
  tex.refresh();
  return true;
}

// 원본 그림을 w×h 안에 맞춰 넣는다.
function fitImage(source, w, h, fill, trim = true) {
  const { canvas, ctx } = newCanvas(w, h);
  if (fill) {
    const step = shrink(source, 0, 0, source.width, source.height, w, h);
    ctx.drawImage(step.canvas, step.x, step.y, step.w, step.h, 0, 0, w, h);
    return canvas;
  }
  const box = trim ? opaqueBounds(source) : { x: 0, y: 0, w: source.width, h: source.height };
  if (!box) return canvas; // 완전히 투명한 그림
  const scale = Math.min(w / box.w, h / box.h);
  const dw = Math.max(1, Math.round(box.w * scale));
  const dh = Math.max(1, Math.round(box.h * scale));
  const step = shrink(source, box.x, box.y, box.w, box.h, dw, dh);
  ctx.drawImage(step.canvas, step.x, step.y, step.w, step.h, Math.round((w - dw) / 2), Math.round((h - dh) / 2), dw, dh);
  return canvas;
}

// 투명하지 않은 부분의 상자 (여백 자르기)
function opaqueBounds(source) {
  const { ctx } = newCanvas(source.width, source.height);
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
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

// 큰 그림을 한 번에 작게 줄이면 지글거리므로, 반씩 여러 번 줄인다.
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

function newCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx };
}
