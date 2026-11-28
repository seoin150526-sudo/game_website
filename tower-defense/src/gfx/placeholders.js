// 코드로 그린 임시 그림. src/images에 같은 이름의 그림을 넣으면 그 그림으로 바뀐다 (imageAssets.js).
// 시점: 완전히 위에서 내려다본 모습. 물고기와 사람은 오른쪽을 보고 있게 그린다 (게임이 방향에 맞춰 돌린다).
import { createTextureFromImage, hasImage } from './imageAssets.js';

// ---------- 움직임 프레임 ----------
// src/images에 "<이름>-1.png, <이름>-2.png ..."가 있으면 차례로 넘기는 움직임(애니메이션)을 만든다.
// 예: tower-squirt-1.png ~ tower-squirt-4.png → 'tower-squirt-anim'
// 1초에 몇 장 넘길지 (기본 6장). 적은 헤엄을 조금 더 빨리
const ANIM_FPS = { default: 6, enemy: 8 };
export const animKey = (key) => `${key}-anim`;

function createFrameAnimation(scene, key, w, h, { fps, repeat = -1 } = {}) {
  const frames = [];
  for (let i = 1; i <= 12 && hasImage(scene, `${key}-${i}`); i += 1) {
    createTextureFromImage(scene, `${key}-${i}`, w, h, { trim: false });
    frames.push({ key: `${key}-${i}` });
  }
  if (frames.length < 2) return false;
  // 기본 그림도 1번 프레임과 똑같이 맞춘다 (움직임이 없을 때 위치가 튀지 않게)
  createTextureFromImage(scene, key, w, h, { trim: false });
  if (!scene.anims.exists(animKey(key))) {
    const rate = fps ?? (key.startsWith('enemy-') ? ANIM_FPS.enemy : ANIM_FPS.default);
    scene.anims.create({ key: animKey(key), frames, frameRate: rate, repeat });
  }
  return true;
}

// 공격 효과 프레임: src/images/<이름>-1.png ~ -4.png (ASSETS.md 7장)
// size: 텍스처 크기 (게임에서는 상황에 맞게 늘이거나 줄여서 보여 준다)
export const FX = {
  'fx-splash': { size: [96, 96], fps: 16 }, // 물총고기 물줄기가 맞을 때, 날치가 떨어질 때
  'fx-shockwave': { size: [160, 160], fps: 14 }, // 복어가 부풀 때 퍼지는 충격파
  'fx-lightning': { size: [192, 64], fps: 16 }, // 전기뱀장어 번개 (물고기 → 적으로 늘여서)
  'fx-slash': { size: [224, 72], fps: 16 }, // 청새치 관통 물살 (사거리 끝까지 늘여서)
  'fx-whirl': { size: [112, 112], fps: 12 }, // 조개가 삼킬 때 소용돌이
  'fx-ink': { size: [96, 96], fps: 14 }, // 해마·해룡 먹물이 맞을 때
  'fx-glow': { size: [160, 160], fps: 12 }, // 초롱아귀 빛이 퍼질 때
};

// ---------- 방향별 자세 ----------
// 옆모습(오른쪽)이 기본이고, 왼쪽은 좌우를 뒤집는다. 위·아래는 따로 그린 자세가 있으면 그걸 쓴다
const DIRECTIONS = ['up', 'down'];
const VERTICAL_ANGLE = 30; // 이 각도(도)보다 위/아래면 위·아래 자세

// (dx, dy) 쪽을 보게 한다. 자세가 바뀌어도 헤엄치던 프레임 순서는 이어서 재생한다
export function faceToward(sprite, key, dx, dy) {
  if (Math.abs(dx) > 0.5) sprite.setFlipX(dx < 0);
  const elevation = (Math.atan2(-dy, Math.abs(dx)) * 180) / Math.PI;
  let pose = key;
  if (elevation > VERTICAL_ANGLE && sprite.scene.anims.exists(animKey(`${key}-up`))) pose = `${key}-up`;
  else if (elevation < -VERTICAL_ANGLE && sprite.scene.anims.exists(animKey(`${key}-down`))) pose = `${key}-down`;
  const want = animKey(pose);
  if (!sprite.scene.anims.exists(want) || sprite.anims.currentAnim?.key === want) return;
  const index = sprite.anims.currentFrame ? sprite.anims.currentFrame.index - 1 : 0;
  const frames = sprite.scene.anims.get(want).frames.length;
  const paused = sprite.anims.isPaused;
  sprite.play({ key: want, startFrame: index % frames });
  if (paused) sprite.anims.pause();
}

// 움직임이 있으면 재생한다 (모두 같은 박자로 움직이지 않게 시작 프레임을 섞는다)
export function playAnim(sprite, key) {
  const anim = sprite.scene.anims.get(animKey(key));
  if (!anim) return false;
  sprite.play({ key: animKey(key), startFrame: Math.floor(Math.random() * anim.frames.length) });
  return true;
}

export const TEX = {
  squirt: 'tower-squirt',
  puffer: 'tower-puffer',
  eel: 'tower-eel',
  marlin: 'tower-marlin',
  clam: 'tower-clam',
  seahorse: 'tower-seahorse',
  seadragon: 'tower-seadragon',
  flyingfish: 'tower-flyingfish',
  anglerfish: 'tower-anglerfish',
  diver: 'enemy-diver',
  angler: 'enemy-angler',
  harpoon: 'enemy-harpoon',
  boat: 'enemy-boat',
  sub: 'enemy-sub',
  water: 'proj-water',
  ink: 'proj-ink',
  sun: 'icon-sun',
  moon: 'icon-moon',
  seaweed: 'deco-seaweed',
  starfish: 'deco-starfish',
  anemone: 'deco-anemone',
  rock: 'deco-rock',
  coral: 'deco-coral',
  turtle: 'deco-turtle',
  coin: 'icon-coin',
  heart: 'icon-heart',
  spark: 'fx-spark',
  bubble: 'fx-bubble',
  // 임시 그림이 없고, 그림을 넣었을 때만 쓰는 배경
  mapBg: 'map-background',
  menuBg: 'menu-background',
};

// 직접 넣은 그림(옆모습)일 때의 게임 속 크기. 그림 비율은 지키고 이 상자 안에 맞춘다
const IMAGE_SIZES = {
  [TEX.squirt]: [58, 58],
  [TEX.puffer]: [56, 56],
  [TEX.eel]: [58, 58],
  [TEX.marlin]: [62, 62],
  [TEX.clam]: [52, 52],
  [TEX.seahorse]: [56, 56],
  [TEX.seadragon]: [62, 62],
  [TEX.flyingfish]: [62, 62],
  [TEX.anglerfish]: [60, 60],
  [TEX.diver]: [60, 42],
  [TEX.angler]: [60, 44],
  [TEX.harpoon]: [60, 44],
  [TEX.boat]: [100, 44],
  [TEX.sub]: [170, 70],
  [TEX.water]: [14, 16],
  [TEX.ink]: [20, 20],
  [TEX.coin]: [18, 18],
  [TEX.heart]: [20, 18],
  [TEX.sun]: [26, 26],
  [TEX.moon]: [24, 26],
};

// 그림 크기 (ASSETS.md의 "게임 속 크기"와 같다)
export const SIZES = {
  [TEX.mapBg]: [1280, 576],
  [TEX.menuBg]: [1280, 720],
};

export function createPlaceholders(scene) {
  if (scene.textures.exists(TEX.squirt)) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  const make = (key, w, h, draw) => {
    // 직접 넣은 그림이 있으면 그걸 쓴다. 힉스필드 그림은 옆모습이라 크기를 따로 정한다 (IMAGE_SIZES)
    const [iw, ih] = IMAGE_SIZES[key] ?? [w, h];
    if (createFrameAnimation(scene, key, iw, ih) || createTextureFromImage(scene, key, iw, ih)) {
      // 방향별 자세: <이름>-up-1.png ~ (위를 보는/올라가는 자세), <이름>-down-1.png ~ (아래)
      DIRECTIONS.forEach((dir) => createFrameAnimation(scene, `${key}-${dir}`, iw, ih));
      SIZES[key] = [iw, ih];
      return;
    }
    SIZES[key] = [w, h];
    g.clear();
    draw(g);
    g.generateTexture(key, w, h);
  };

  // 물총고기: 흰 몸에 검은 줄무늬 (48×48)
  make(TEX.squirt, 48, 48, (g) => {
    g.fillStyle(0x1b2733).fillTriangle(3, 11, 3, 37, 16, 24);
    g.fillStyle(0x0b1320).fillEllipse(28, 24, 36, 24);
    g.fillStyle(0xf2f4f7).fillEllipse(28, 24, 32, 20);
    g.fillStyle(0x15181c).fillEllipse(21, 24, 4, 17).fillEllipse(30, 24, 4, 19);
    g.fillStyle(0xffffff).fillCircle(38, 17, 3).fillCircle(38, 31, 3);
    g.fillStyle(0x000000).fillCircle(39, 17, 1.5).fillCircle(39, 31, 1.5);
    g.fillStyle(0x7fd3ff).fillCircle(45, 24, 2);
  });

  // 스쿠버다이버: 노란 옷, 위에서 본 모습 (40×40)
  make(TEX.diver, 40, 40, (g) => {
    g.fillStyle(0x111111).fillTriangle(1, 9, 1, 18, 12, 15).fillTriangle(1, 22, 1, 31, 12, 25);
    g.fillStyle(0xd9a800).fillRect(9, 12, 9, 5).fillRect(9, 23, 9, 5);
    g.fillStyle(0xf5c518).fillEllipse(23, 20, 20, 18);
    g.fillStyle(0xf5c518).fillEllipse(26, 9, 11, 5).fillEllipse(26, 31, 11, 5);
    g.fillStyle(0x6f7c88).fillRoundedRect(15, 15, 11, 10, 3);
    g.fillStyle(0x2b2b2b).fillCircle(33, 20, 6);
    g.fillStyle(0x7fd3ff).fillRect(35, 17, 3, 6);
  });

  // 복어: 검은 까치복어, 흰 점 (48×48)
  make(TEX.puffer, 48, 48, (g) => {
    g.fillStyle(0x0a0d12).fillTriangle(4, 16, 4, 32, 14, 24);
    g.fillStyle(0x2c3440).fillEllipse(24, 10, 10, 6).fillEllipse(24, 38, 10, 6);
    g.fillStyle(0x10141a).fillCircle(26, 24, 16);
    g.fillStyle(0xe8edf2);
    [[20, 16], [30, 14], [18, 28], [28, 32], [34, 22], [24, 22]].forEach(([x, y]) => g.fillCircle(x, y, 2.2));
    g.fillStyle(0xffffff).fillCircle(36, 17, 3.5).fillCircle(36, 31, 3.5);
    g.fillStyle(0x000000).fillCircle(37, 17, 1.8).fillCircle(37, 31, 1.8);
  });

  // 전기뱀장어: 노란 긴 몸 (56×56)
  make(TEX.eel, 56, 56, (g) => {
    for (let i = 0; i <= 14; i += 1) {
      const x = 6 + i * 3;
      const y = 28 + Math.sin(i * 0.7) * 7;
      g.fillStyle(0x8a6d00).fillCircle(x, y, 7);
    }
    for (let i = 0; i <= 14; i += 1) {
      const x = 6 + i * 3;
      const y = 28 + Math.sin(i * 0.7) * 7;
      g.fillStyle(0xffd21f).fillCircle(x, y, 5);
    }
    g.fillStyle(0xffe86b).fillEllipse(50, 28 + Math.sin(14 * 0.7) * 7, 12, 10);
    g.fillStyle(0x000000).fillCircle(52, 25 + Math.sin(14 * 0.7) * 7, 1.5).fillCircle(52, 31 + Math.sin(14 * 0.7) * 7, 1.5);
    g.lineStyle(2, 0x7fe9ff, 0.9).lineBetween(20, 14, 24, 19).lineBetween(24, 19, 21, 21).lineBetween(34, 40, 38, 44);
  });

  // 청새치: 파란 몸과 긴 주둥이 (56×56)
  make(TEX.marlin, 56, 56, (g) => {
    g.fillStyle(0x0b2f6b).fillTriangle(2, 16, 10, 28, 2, 40);
    g.fillStyle(0x1f5fbf).fillEllipse(24, 28, 32, 15);
    g.fillStyle(0x0e3d8a).fillEllipse(22, 28, 24, 5);
    g.fillStyle(0x6fb4ff).fillEllipse(26, 31, 20, 4);
    g.lineStyle(3, 0x1a3f7a).lineBetween(38, 28, 55, 28);
    g.fillStyle(0xffffff).fillCircle(35, 25, 2).fillCircle(35, 31, 2);
  });

  // 조개: 분홍 가리비 (48×48)
  make(TEX.clam, 48, 48, (g) => {
    g.fillStyle(0x8a3358).fillCircle(24, 22, 19);
    g.fillStyle(0xf28bb5).fillCircle(24, 22, 16);
    g.fillStyle(0xc85c8a).fillRect(17, 36, 14, 6);
    g.lineStyle(2, 0xc85c8a);
    for (let i = -3; i <= 3; i += 1) g.lineBetween(24, 38, 24 + i * 6, 8);
    g.fillStyle(0xffd2e6).fillCircle(18, 13, 2.5);
  });

  // 해마: 붉은 몸, 말린 꼬리 (48×48)
  make(TEX.seahorse, 48, 48, (g) => {
    const pts = [[12, 34], [10, 28], [14, 22], [20, 18], [26, 16], [32, 18], [34, 24]];
    pts.forEach(([x, y]) => g.fillStyle(0x7a1420).fillCircle(x, y, 6));
    pts.forEach(([x, y]) => g.fillStyle(0xd8323f).fillCircle(x, y, 4.5));
    g.fillStyle(0xd8323f).fillCircle(16, 36, 3).fillCircle(20, 35, 2.5);
    g.fillStyle(0xd8323f).fillRect(34, 22, 10, 4);
    g.fillStyle(0xff9aa4).fillCircle(24, 14, 2).fillCircle(30, 14, 2);
    g.fillStyle(0x000000).fillCircle(33, 20, 1.5);
  });

  // 해룡: 잎사귀 같은 지느러미를 단 해마의 친척 (56×56)
  make(TEX.seadragon, 56, 56, (g) => {
    g.fillStyle(0xd9a441);
    [[12, 14], [10, 40], [24, 10], [26, 44], [38, 14], [38, 42]].forEach(([x, y]) => g.fillEllipse(x, y, 12, 8));
    g.fillStyle(0x6b8f2a);
    [[14, 16], [12, 38], [25, 12], [27, 42]].forEach(([x, y]) => g.fillEllipse(x, y, 6, 4));
    g.fillStyle(0x7a2a14).fillEllipse(28, 28, 36, 13);
    g.fillStyle(0xe0642e).fillEllipse(28, 28, 32, 9);
    g.fillStyle(0xe0642e).fillRect(42, 26, 12, 4);
    g.fillStyle(0x000000).fillCircle(40, 25, 1.6).fillCircle(40, 31, 1.6);
  });

  // 날치: 파란 몸에 커다란 날개 지느러미 (56×56)
  make(TEX.flyingfish, 56, 56, (g) => {
    g.fillStyle(0x7fc8ff, 0.9).fillTriangle(22, 26, 14, 4, 40, 24).fillTriangle(22, 30, 14, 52, 40, 32);
    g.lineStyle(1.5, 0x2a6fb8).lineBetween(22, 26, 18, 10).lineBetween(26, 25, 26, 8).lineBetween(22, 30, 18, 46).lineBetween(26, 31, 26, 48);
    g.fillStyle(0x0b3f80).fillTriangle(4, 20, 4, 36, 14, 28);
    g.fillStyle(0x1f6fd1).fillEllipse(28, 28, 34, 12);
    g.fillStyle(0xbfe3ff).fillEllipse(30, 30, 24, 4);
    g.fillStyle(0xffffff).fillCircle(41, 26, 2).fillCircle(41, 30, 2);
  });

  // 초롱아귀: 검은 몸, 머리 위 빛나는 초롱 (56×56)
  make(TEX.anglerfish, 56, 56, (g) => {
    g.fillStyle(0x15161c).fillTriangle(4, 18, 4, 38, 14, 28);
    g.fillStyle(0x0a0b0f).fillCircle(26, 28, 16);
    g.fillStyle(0x23252e).fillCircle(24, 24, 9);
    g.fillStyle(0xe8e8e8).fillTriangle(36, 22, 39, 25, 36, 26).fillTriangle(36, 30, 39, 33, 36, 34);
    g.lineStyle(2, 0x3a3d48).lineBetween(30, 14, 44, 8);
    g.fillStyle(0xfff26b, 0.35).fillCircle(46, 8, 7);
    g.fillStyle(0xfff6a8).fillCircle(46, 8, 4);
    g.fillStyle(0xffffff).fillCircle(32, 21, 2).fillCircle(32, 35, 2);
  });

  // 낚싯대 어부: 갈색 옷, 밀짚모자, 낚싯대 (44×44)
  make(TEX.angler, 44, 44, (g) => {
    g.fillStyle(0x4a3220).fillRect(8, 13, 10, 6).fillRect(8, 25, 10, 6);
    g.fillStyle(0x7a5232).fillEllipse(22, 22, 20, 20);
    g.fillStyle(0x7a5232).fillEllipse(26, 11, 11, 5).fillEllipse(26, 33, 11, 5);
    g.fillStyle(0xc9a35a).fillCircle(26, 22, 10);
    g.fillStyle(0xe3c27a).fillCircle(26, 22, 6);
    g.lineStyle(2, 0x3a2a1a).lineBetween(28, 32, 43, 38);
  });

  // 작살 어부: 짙은 옷, 검은 자루와 하얀 날의 작살 (44×44)
  make(TEX.harpoon, 44, 44, (g) => {
    g.fillStyle(0x1a1f26).fillRect(8, 13, 10, 6).fillRect(8, 25, 10, 6);
    g.fillStyle(0x2f3a48).fillEllipse(22, 22, 20, 20);
    g.fillStyle(0x2f3a48).fillEllipse(26, 11, 11, 5).fillEllipse(26, 33, 11, 5);
    g.fillStyle(0x161616).fillCircle(26, 22, 7);
    g.lineStyle(3, 0x111111).lineBetween(16, 10, 36, 10);
    g.fillStyle(0xf2f2f2).fillTriangle(36, 6, 36, 14, 43, 10);
  });

  // 나룻배: 갈색 나무배 (72×44)
  make(TEX.boat, 72, 44, (g) => {
    g.fillStyle(0x3d2614).fillPoints([{ x: 4, y: 10 }, { x: 52, y: 6 }, { x: 70, y: 22 }, { x: 52, y: 38 }, { x: 4, y: 34 }], true);
    g.fillStyle(0x8a5a2e).fillPoints([{ x: 9, y: 14 }, { x: 50, y: 11 }, { x: 63, y: 22 }, { x: 50, y: 33 }, { x: 9, y: 30 }], true);
    g.fillStyle(0x5c3a1c).fillRect(20, 12, 5, 20).fillRect(38, 12, 5, 20);
  });

  // 잠수함: 검은 보스 (112×52)
  make(TEX.sub, 112, 52, (g) => {
    g.fillStyle(0x3a3f47).fillRect(2, 18, 8, 16);
    g.fillStyle(0x07090c).fillEllipse(58, 26, 100, 38);
    g.fillStyle(0x1b2027).fillEllipse(58, 22, 86, 18);
    g.fillStyle(0x0d1116).fillRoundedRect(48, 15, 28, 22, 6);
    g.fillStyle(0xff4d4d).fillCircle(62, 26, 3);
    g.fillStyle(0x6fc3ff, 0.8).fillCircle(30, 26, 3).fillCircle(90, 26, 3);
  });

  // 해/달 아이콘 (24×24)
  make(TEX.sun, 24, 24, (g) => {
    g.fillStyle(0xffc93d);
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      g.fillCircle(12 + Math.cos(a) * 9, 12 + Math.sin(a) * 9, 2);
    }
    g.fillCircle(12, 12, 6);
  });
  make(TEX.moon, 24, 24, (g) => {
    g.fillStyle(0xdfe8ff).fillCircle(12, 12, 9);
    g.fillStyle(0x031020).fillCircle(16, 9, 8);
  });

  // 먹물 (14×14)
  make(TEX.ink, 14, 14, (g) => {
    g.fillStyle(0x1a0f2e).fillCircle(7, 7, 6);
    g.fillStyle(0x5b3f8a).fillCircle(5, 5, 2);
  });

  // 물줄기 (12×12)
  make(TEX.water, 12, 12, (g) => {
    g.fillStyle(0x4fb8ff).fillCircle(6, 6, 5);
    g.fillStyle(0xd8f1ff).fillCircle(4, 4, 2);
  });

  // 해초 (48×48)
  make(TEX.seaweed, 48, 48, (g) => {
    g.fillStyle(0x0f4d34);
    [[14, 14], [30, 12], [22, 26], [34, 32], [12, 34]].forEach(([x, y]) => g.fillEllipse(x, y, 14, 22));
    g.fillStyle(0x1f7a4d);
    [[15, 13], [29, 11], [23, 25], [33, 31], [13, 33]].forEach(([x, y]) => g.fillEllipse(x, y, 8, 15));
  });

  // 불가사리 (40×40)
  make(TEX.starfish, 40, 40, (g) => {
    const pts = [];
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? 17 : 7;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push({ x: 20 + Math.cos(a) * r, y: 20 + Math.sin(a) * r });
    }
    g.fillStyle(0xc4562a).fillPoints(pts, true);
    g.fillStyle(0xe88a4f).fillCircle(20, 20, 4);
  });

  // 말미잘 (44×44)
  make(TEX.anemone, 44, 44, (g) => {
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI * 2) / 12;
      g.fillStyle(0xb8447a).fillCircle(22 + Math.cos(a) * 14, 22 + Math.sin(a) * 14, 5);
    }
    g.fillStyle(0x7a2450).fillCircle(22, 22, 11);
    g.fillStyle(0xe27aa8).fillCircle(22, 22, 5);
  });

  // 바위·산호·거북이 (맵 배경 그림이 없을 때만 쓰는 꾸밈)
  make(TEX.rock, 48, 40, (g) => {
    g.fillStyle(0x3d4a52).fillEllipse(24, 22, 42, 30);
    g.fillStyle(0x5a6a73).fillEllipse(20, 18, 26, 16);
    g.fillStyle(0x4f6b3a).fillEllipse(30, 10, 10, 5);
  });
  make(TEX.coral, 40, 44, (g) => {
    g.lineStyle(5, 0xd9544f);
    g.lineBetween(20, 42, 20, 10).lineBetween(20, 26, 8, 12).lineBetween(20, 22, 32, 8).lineBetween(26, 16, 34, 20);
  });
  make(TEX.turtle, 52, 44, (g) => {
    g.fillStyle(0x4f7a5a).fillEllipse(12, 10, 14, 8).fillEllipse(12, 34, 14, 8).fillEllipse(34, 10, 12, 7).fillEllipse(34, 34, 12, 7);
    g.fillStyle(0x6f9a7a).fillCircle(46, 22, 6);
    g.fillStyle(0x2f5a44).fillEllipse(24, 22, 34, 28);
    g.fillStyle(0x4a7f5f).fillEllipse(24, 22, 24, 18);
  });

  // 동전 (16×16)
  make(TEX.coin, 16, 16, (g) => {
    g.fillStyle(0xb8860b).fillCircle(8, 8, 7);
    g.fillStyle(0xffd66b).fillCircle(8, 8, 5);
    g.fillStyle(0xfff1b8).fillCircle(6, 6, 1.5);
  });

  // 생명 (18×16)
  make(TEX.heart, 18, 16, (g) => {
    g.fillStyle(0xff5a6e).fillCircle(5, 5, 5).fillCircle(13, 5, 5).fillTriangle(0, 6, 18, 6, 9, 16);
    g.fillStyle(0xffc2cb).fillCircle(4, 4, 1.5);
  });

  // 반짝이 (8×8), 물방울 (10×10)
  make(TEX.spark, 8, 8, (g) => g.fillStyle(0xffffff).fillCircle(4, 4, 4));
  make(TEX.bubble, 10, 10, (g) => {
    g.lineStyle(1.5, 0xbfe7ff, 0.8).strokeCircle(5, 5, 4);
    g.fillStyle(0xffffff, 0.8).fillCircle(3.5, 3.5, 1);
  });

  g.destroy();
  // 배경 그림 (임시 그림 없음: 넣었을 때만 만든다)
  [TEX.mapBg, TEX.menuBg].forEach((key) => createTextureFromImage(scene, key, ...SIZES[key]));
  // 공격 효과 (한 번 재생하고 사라짐). 그림이 없으면 Effects.js가 코드로 그린 효과를 대신 쓴다
  Object.entries(FX).forEach(([key, { size, fps }]) => createFrameAnimation(scene, key, ...size, { fps, repeat: 0 }));
}
