import Phaser from 'phaser';
import { TILE, MAP, GAME_WIDTH } from '../config.js';
import { TEX } from '../gfx/placeholders.js';

const key = (col, row) => `${col},${row}`;

export function cellCenter(col, row) {
  return { x: col * TILE + TILE / 2, y: MAP.top + row * TILE + TILE / 2 };
}

export function cellAt(x, y) {
  return { col: Math.floor(x / TILE), row: Math.floor((y - MAP.top) / TILE) };
}

export function isInsideMap(col, row) {
  return col >= 0 && col < MAP.cols && row >= 0 && row < MAP.rows;
}

// 길의 점(px)과, 물고기를 놓을 수 없는 칸(길·용궁·꾸밈)을 계산한다.
export function buildGrid() {
  const points = MAP.path.map(([c, r]) => cellCenter(c, r));
  const blocked = new Set();

  for (let i = 0; i < MAP.path.length - 1; i += 1) {
    const [c1, r1] = MAP.path[i];
    const [c2, r2] = MAP.path[i + 1];
    const steps = Math.max(Math.abs(c2 - c1), Math.abs(r2 - r1));
    for (let s = 0; s <= steps; s += 1) {
      const c = c1 + Math.sign(c2 - c1) * s;
      const r = r1 + Math.sign(r2 - r1) * s;
      if (isInsideMap(c, r)) blocked.add(key(c, r));
    }
  }

  const p = MAP.palace;
  for (let c = p.col; c < p.col + p.cols; c += 1) {
    for (let r = p.row; r < p.row + p.rows; r += 1) blocked.add(key(c, r));
  }
  MAP.decor.forEach((d) => blocked.add(key(d.col, d.row)));

  return { points, blocked, key };
}

// 바닷속 배경 (메뉴 화면에서도 함께 쓴다)
export function drawSea(scene, top = 0, height = 720) {
  const g = scene.add.graphics().setDepth(0);
  g.fillGradientStyle(0x0a2a4a, 0x0a2a4a, 0x041222, 0x041222, 1).fillRect(0, top, GAME_WIDTH, height);
  // 위에서 비스듬히 내려오는 희미한 빛줄기
  g.fillStyle(0x6fc3ff, 0.035);
  [140, 420, 760, 1050].forEach((x, i) => {
    g.fillTriangle(x, top, x + 120, top, x - 160 + i * 30, top + height);
  });
  // 모래알 같은 점
  for (let i = 0; i < 160; i += 1) {
    const x = Phaser.Math.Between(0, GAME_WIDTH);
    const y = Phaser.Math.Between(top, top + height);
    g.fillStyle(0x9fd4ff, Phaser.Math.FloatBetween(0.03, 0.1)).fillRect(x, y, 2, 2);
  }
  return g;
}

// 떠오르는 물방울 (분위기용)
export function addBubbles(scene, top, bottom, count = 14) {
  for (let i = 0; i < count; i += 1) {
    const b = scene.add
      .image(Phaser.Math.Between(0, GAME_WIDTH), Phaser.Math.Between(top, bottom), TEX.bubble)
      .setAlpha(Phaser.Math.FloatBetween(0.2, 0.6))
      .setScale(Phaser.Math.FloatBetween(0.7, 1.6))
      .setDepth(7);
    scene.tweens.add({
      targets: b,
      y: top - 20,
      x: b.x + Phaser.Math.Between(-30, 30),
      duration: Phaser.Math.Between(7000, 14000),
      delay: Phaser.Math.Between(0, 6000),
      repeat: -1,
      onRepeat: () => {
        b.y = bottom + 10;
        b.x = Phaser.Math.Between(0, GAME_WIDTH);
      },
    });
  }
}

// 게임 맵: 바다, 흙길, 꾸밈, 용궁
export function drawMap(scene, grid) {
  const top = MAP.top;
  const height = MAP.rows * TILE;

  // 힉스필드로 만든 맵 배경(map-background.png)이 있으면 그 그림 한 장을 깔고,
  // 바다·흙길·꾸밈·용궁은 그리지 않는다 (배경 그림 안에 이미 그려져 있으므로).
  if (scene.textures.exists(TEX.mapBg)) {
    const adj = MAP.backgroundAdjust;
    scene.add
      .image(adj.x, top + adj.y, TEX.mapBg)
      .setOrigin(0, 0)
      .setScale(adj.scaleX, adj.scaleY)
      .setDepth(0);
    return;
  }

  drawSea(scene, top, height);

  // 흙길: 넓은 어두운 테두리 위에 밝은 흙을 겹쳐 그린다
  const road = scene.add.graphics().setDepth(1);
  const drawRoad = (width, color, alpha) => {
    road.lineStyle(width, color, alpha);
    road.beginPath();
    road.moveTo(grid.points[0].x, grid.points[0].y);
    grid.points.slice(1).forEach((pt) => road.lineTo(pt.x, pt.y));
    road.strokePath();
    road.fillStyle(color, alpha);
    grid.points.forEach((pt) => road.fillRect(pt.x - width / 2, pt.y - width / 2, width, width));
  };
  drawRoad(TILE - 2, 0x2a2116, 1);
  drawRoad(TILE - 12, 0x5c4a32, 1);
  drawRoad(TILE - 30, 0x6e5a3d, 0.6);
  // 흙길의 자갈
  grid.blocked.forEach((k) => {
    const [c, r] = k.split(',').map(Number);
    const isPath = !MAP.decor.some((d) => d.col === c && d.row === r) && !isPalace(c, r);
    if (!isPath) return;
    const { x, y } = cellCenter(c, r);
    for (let i = 0; i < 3; i += 1) {
      road.fillStyle(0x3b3022, 0.8).fillRect(x + Phaser.Math.Between(-20, 18), y + Phaser.Math.Between(-20, 18), 3, 3);
    }
  });

  // 꾸밈 요소
  MAP.decor.forEach((d) => {
    const { x, y } = cellCenter(d.col, d.row);
    const img = scene.add.image(x, y, TEX[d.type]).setDepth(6);
    if (d.type === 'seaweed') {
      scene.tweens.add({ targets: img, angle: { from: -6, to: 6 }, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  });

  // 용궁 (위에서 본 지붕)
  const p = MAP.palace;
  const px = p.col * TILE;
  const py = top + p.row * TILE;
  const pw = p.cols * TILE;
  const ph = p.rows * TILE;
  const pg = scene.add.graphics().setDepth(8);
  pg.fillStyle(0x5fd0ff, 0.12).fillCircle(px + pw / 2, py + ph / 2, 110);
  pg.fillStyle(0x1b3a4f).fillRect(px + 4, py + 4, pw - 8, ph - 8);
  pg.fillStyle(0x8c1d2c).fillRect(px + 14, py + 14, pw - 28, ph - 28);
  pg.fillStyle(0xb32a3c).fillRect(px + 24, py + 24, pw - 48, ph - 48);
  pg.lineStyle(4, 0xe8b64c).strokeRect(px + 14, py + 14, pw - 28, ph - 28);
  pg.lineStyle(2, 0xe8b64c, 0.8).lineBetween(px + 14, py + 14, px + pw - 14, py + ph - 14).lineBetween(px + pw - 14, py + 14, px + 14, py + ph - 14);
  pg.fillStyle(0xffd34d).fillCircle(px + pw / 2, py + ph / 2, 10);
  pg.fillStyle(0xfff1b8).fillCircle(px + pw / 2, py + ph / 2, 4);

}

function isPalace(c, r) {
  const p = MAP.palace;
  return c >= p.col && c < p.col + p.cols && r >= p.row && r < p.row + p.rows;
}
