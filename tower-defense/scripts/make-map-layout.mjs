// 맵 배치도 그림을 만든다. 힉스필드에서 맵 배경을 만들 때 "참고 이미지"로 넣는다.
// 실행: npm run layout
//
// 만드는 그림 (tower-defense/art/)
//   map-layout.png       힉스필드 참고 이미지용. 바다·흙길·용궁·꾸밈 자리만 단순한 색으로 (글자 없음)
//   map-layout-grid.png  확인용. 위 그림에 칸 선과 "물고기를 놓을 수 없는 칸"(빨간 칸)을 겹쳐 그림
//
// 숫자는 src/mapData.js에서 가져오므로, 길을 바꾸면 이 스크립트만 다시 실행하면 된다.
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { TILE, MAP } from '../src/mapData.js';

const W = MAP.cols * TILE; // 1280
const H = MAP.rows * TILE; // 576
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'art');

// ---------- 아주 작은 그림 도구 ----------
function makeCanvas() {
  return new Uint8Array(W * H * 4);
}
function hex(c) {
  return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
}
function blend(px, x, y, color, alpha = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (Math.floor(y) * W + Math.floor(x)) * 4;
  const [r, g, b] = hex(color);
  px[i] = px[i] * (1 - alpha) + r * alpha;
  px[i + 1] = px[i + 1] * (1 - alpha) + g * alpha;
  px[i + 2] = px[i + 2] * (1 - alpha) + b * alpha;
  px[i + 3] = 255;
}
function fillRect(px, x, y, w, h, color, alpha = 1) {
  for (let yy = Math.max(0, Math.floor(y)); yy < Math.min(H, Math.ceil(y + h)); yy += 1) {
    for (let xx = Math.max(0, Math.floor(x)); xx < Math.min(W, Math.ceil(x + w)); xx += 1) blend(px, xx, yy, color, alpha);
  }
}
function fillCircle(px, cx, cy, r, color, alpha = 1) {
  for (let yy = Math.floor(cy - r); yy <= cy + r; yy += 1) {
    for (let xx = Math.floor(cx - r); xx <= cx + r; xx += 1) {
      if ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) blend(px, xx, yy, color, alpha);
    }
  }
}
function strokeRect(px, x, y, w, h, t, color, alpha = 1) {
  fillRect(px, x, y, w, t, color, alpha);
  fillRect(px, x, y + h - t, w, t, color, alpha);
  fillRect(px, x, y, t, h, color, alpha);
  fillRect(px, x + w - t, y, t, h, color, alpha);
}

// PNG로 저장 (zlib는 node에 들어 있음)
const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
function savePng(px, file) {
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y += 1) {
    raw[y * (W * 4 + 1)] = 0;
    Buffer.from(px.buffer, y * W * 4, W * 4).copy(raw, y * (W * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // 8비트
  ihdr[9] = 6; // RGBA
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  writeFileSync(file, png);
}

// ---------- 배치도 그리기 ----------
const center = (c, r) => ({ x: c * TILE + TILE / 2, y: r * TILE + TILE / 2 });

function drawLayout(px) {
  // 바다: 위는 조금 밝고 아래로 갈수록 깊은 남색
  for (let y = 0; y < H; y += 1) {
    const t = y / H;
    const color = (Math.round(0x0b + (0x04 - 0x0b) * t) << 16) | (Math.round(0x2a + (0x12 - 0x2a) * t) << 8) | Math.round(0x4a + (0x22 - 0x4a) * t);
    fillRect(px, 0, y, W, 1, color);
  }
  // 흙길: 어두운 테두리 + 밝은 흙
  const segs = MAP.path.slice(1).map((p, i) => [MAP.path[i], p]);
  const road = (width, color) => {
    segs.forEach(([[c1, r1], [c2, r2]]) => {
      const a = center(c1, r1);
      const b = center(c2, r2);
      fillRect(px, Math.min(a.x, b.x) - width / 2, Math.min(a.y, b.y) - width / 2, Math.abs(a.x - b.x) + width, Math.abs(a.y - b.y) + width, color);
    });
  };
  road(TILE - 2, 0x2a2116);
  road(TILE - 12, 0x7a6242);
  // 용궁: 붉은 지붕과 금색 테두리
  const p = MAP.palace;
  const px0 = p.col * TILE;
  const py0 = p.row * TILE;
  fillRect(px, px0 + 4, py0 + 4, p.cols * TILE - 8, p.rows * TILE - 8, 0x1b3a4f);
  fillRect(px, px0 + 14, py0 + 14, p.cols * TILE - 28, p.rows * TILE - 28, 0xb32a3c);
  strokeRect(px, px0 + 14, py0 + 14, p.cols * TILE - 28, p.rows * TILE - 28, 4, 0xe8b64c);
  // 꾸밈: 해초(초록), 불가사리(주황), 말미잘(분홍)
  const DECOR_COLOR = { seaweed: 0x1f7a4d, starfish: 0xc4562a, anemone: 0xb8447a };
  MAP.decor.forEach((d) => {
    const { x, y } = center(d.col, d.row);
    fillCircle(px, x, y, 20, DECOR_COLOR[d.type]);
  });
}

function drawGridCheck(px) {
  const blocked = new Set();
  MAP.path.slice(1).forEach((b, i) => {
    const [c1, r1] = MAP.path[i];
    const [c2, r2] = b;
    const steps = Math.max(Math.abs(c2 - c1), Math.abs(r2 - r1));
    for (let s = 0; s <= steps; s += 1) blocked.add(`${c1 + Math.sign(c2 - c1) * s},${r1 + Math.sign(r2 - r1) * s}`);
  });
  const p = MAP.palace;
  for (let c = p.col; c < p.col + p.cols; c += 1) for (let r = p.row; r < p.row + p.rows; r += 1) blocked.add(`${c},${r}`);
  MAP.decor.forEach((d) => blocked.add(`${d.col},${d.row}`));
  for (let c = 0; c < MAP.cols; c += 1) {
    for (let r = 0; r < MAP.rows; r += 1) {
      if (blocked.has(`${c},${r}`)) fillRect(px, c * TILE, r * TILE, TILE, TILE, 0xff3b3b, 0.28);
      strokeRect(px, c * TILE, r * TILE, TILE, TILE, 1, 0xffffff, 0.35);
    }
  }
}

mkdirSync(outDir, { recursive: true });
const clean = makeCanvas();
drawLayout(clean);
savePng(clean, path.join(outDir, 'map-layout.png'));

const grid = makeCanvas();
drawLayout(grid);
drawGridCheck(grid);
savePng(grid, path.join(outDir, 'map-layout-grid.png'));

console.log(`맵 배치도를 만들었어요 (${W}×${H}):`);
console.log(`  ${path.join('art', 'map-layout.png')}       ← 힉스필드 참고 이미지`);
console.log(`  ${path.join('art', 'map-layout-grid.png')}  ← 확인용 (빨간 칸 = 물고기를 놓을 수 없음)`);
