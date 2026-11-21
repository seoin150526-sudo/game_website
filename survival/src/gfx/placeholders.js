// AI 이미지가 준비되기 전까지 쓰는 임시 그림들.
// 코드로 간단한 픽셀 도형을 그려 텍스처로 만든다. 나중에 같은 키 이름으로 진짜 이미지를 넣으면 교체된다.
import { createRandom } from '../utils/random.js';

export const TEX = {
  player: 'lumien',
  playerBody: 'lumien-body',
  playerStaff: 'lumien-staff',
  ground: 'ground',
  tree: 'tree',
  rock: 'rock',
  grass: 'grass',
  tombstone: 'tombstone',
  dirt: 'dirt',
  ruin: 'ruin',
  mushroom: 'mushroom',
  slime: 'slime',
  slimeSquash: 'slime-squash',
  slimeStretch: 'slime-stretch',
  bat: 'bat',
  batDown: 'bat-down',
  fireball: 'fireball',
  spark: 'spark',
  gem: 'gem',
  iconHeart: 'icon-heart',
  iconBoots: 'icon-boots',
  iconPotion: 'icon-potion',
  iconPower: 'icon-power',
  iconHourglass: 'icon-hourglass',
  iconFlame: 'icon-flame',
  fog: 'fog',
  fireballPurple: 'fireball-purple',
  iconFireball: 'icon-fireball',
  iconFireballPurple: 'icon-fireball-purple',
  sword: 'slasher-sword',
  swordPurple: 'slasher-sword-purple',
  wave: 'slasher-wave',
  wavePurple: 'slasher-wave-purple',
  iconSlasher: 'icon-slasher',
  iconSlasherPurple: 'icon-slasher-purple',
  shuriken: 'shuriken',
  shurikenRed: 'shuriken-red',
  iconGuardian: 'icon-guardian',
  iconGuardianRed: 'icon-guardian-red',
  iconThunder: 'icon-thunder',
  iconThunderBlue: 'icon-thunder-blue',
  lizard: 'lizard',
  lizardStep: 'lizard-step',
  knight: 'knight',
  knightStep: 'knight-step',
  knightBroken: 'knight-broken',
  knightBrokenStep: 'knight-broken-step',
  boss: 'boss',
  bossBreathe: 'boss-breathe',
  energyBall: 'energy-ball',
  bossWave: 'boss-wave',
};

const DRAWERS = {
  [TEX.player]: drawPlayer,
  [TEX.playerBody]: drawPlayerBody,
  [TEX.playerStaff]: (g) => drawPlayerStaff(g),
  [TEX.ground]: drawGround,
  [TEX.tree]: drawTree,
  [TEX.rock]: drawRock,
  [TEX.grass]: drawGrass,
  [TEX.tombstone]: drawTombstone,
  [TEX.dirt]: drawDirt,
  [TEX.ruin]: drawRuin,
  [TEX.mushroom]: drawMushroom,
  [TEX.slime]: drawSlime,
  [TEX.slimeSquash]: (g) => drawScaled(g, drawSlime, 12, 18, 1.15, 0.85),
  [TEX.slimeStretch]: (g) => drawScaled(g, drawSlime, 12, 18, 0.9, 1.12),
  [TEX.bat]: drawBat,
  [TEX.batDown]: (g) => drawBat(g, true),
  [TEX.fireball]: drawFireball,
  [TEX.spark]: drawSpark,
  [TEX.gem]: drawGem,
  [TEX.iconHeart]: drawIconHeart,
  [TEX.iconBoots]: drawIconBoots,
  [TEX.iconPotion]: drawIconPotion,
  [TEX.iconPower]: drawIconPower,
  [TEX.iconHourglass]: drawIconHourglass,
  [TEX.iconFlame]: drawIconFlame,
  [TEX.fog]: drawFog,
  [TEX.fireballPurple]: (g) => drawFireballColored(g, PURPLE_FIRE),
  [TEX.iconFireball]: (g) => drawIconOrb(g, BLUE_FIRE),
  [TEX.iconFireballPurple]: (g) => drawIconOrb(g, PURPLE_FIRE),
  [TEX.sword]: (g) => drawSword(g, BLUE_BLADE),
  [TEX.swordPurple]: (g) => drawSword(g, PURPLE_BLADE),
  [TEX.wave]: (g) => drawWave(g, BLUE_BLADE),
  [TEX.wavePurple]: (g) => drawWave(g, PURPLE_BLADE),
  [TEX.iconSlasher]: (g) => drawIconSword(g, BLUE_BLADE),
  [TEX.iconSlasherPurple]: (g) => drawIconSword(g, PURPLE_BLADE),
  [TEX.shuriken]: (g) => drawShuriken(g, 30, SILVER_STAR), // 30px (20px에서 1.5배로 키움)
  [TEX.shurikenRed]: (g) => drawShuriken(g, 30, RED_STAR),
  [TEX.iconGuardian]: (g) => drawShuriken(g, 24, SILVER_STAR),
  [TEX.iconGuardianRed]: (g) => drawShuriken(g, 24, RED_STAR),
  [TEX.iconThunder]: (g) => drawIconBolt(g, YELLOW_BOLT),
  [TEX.iconThunderBlue]: (g) => drawIconBolt(g, BLUE_BOLT),
  [TEX.lizard]: drawLizard,
  [TEX.lizardStep]: (g) => drawLizard(g, true),
  [TEX.knight]: (g) => drawKnight(g, true),
  [TEX.knightStep]: (g) => drawKnight(g, true, true),
  [TEX.knightBroken]: (g) => drawKnight(g, false),
  [TEX.knightBrokenStep]: (g) => drawKnight(g, false, true),
  [TEX.boss]: drawBoss,
  [TEX.bossBreathe]: (g) => drawScaled(g, drawBoss, 48, 90, 1.03, 0.97),
  [TEX.energyBall]: drawEnergyBall,
  [TEX.bossWave]: (g) => drawWave(g, RED_BLADE),
};

// 보스 검기 색: [밝은 쪽, 칼날, 테두리]
const RED_BLADE = [0xffd0d0, 0xff2a3a, 0x5a0a12];

// 번개 색 묶음: [가운데 밝은 빛, 번개, 테두리]
export const YELLOW_BOLT = [0xfffbe0, 0xffe14d, 0xc98a00];
export const BLUE_BOLT = [0xeaf6ff, 0x6fc3ff, 0x1d5fd6];

// 수리검 색 묶음: [날 밝은 쪽, 날, 가운데, 빛]
const SILVER_STAR = [0xffffff, 0xb8c4e0, 0x3f8cff, 0x9fd8ff];
const RED_STAR = [0xffd0d0, 0xe0393e, 0x7a0f14, 0xff7a7a];

// 검 색 묶음: [칼날 밝은 쪽, 칼날, 칼날 테두리]
const BLUE_BLADE = [0xe6f4ff, 0x5ab4ff, 0x2f6fd6];
const PURPLE_BLADE = [0xf0e4ff, 0xb07cff, 0x6a33ad];

// 파이어볼 색 묶음: [바깥 빛, 몸통, 안쪽, 가운데]
const BLUE_FIRE = [0x5ab4ff, 0x3f8cff, 0x9fd8ff, 0xffffff];
const PURPLE_FIRE = [0xb07cff, 0x7b3fc4, 0xd6b8ff, 0xffffff];

// 몬스터 움직임 애니메이션 (Polish P2): 기본 그림 → 차례로 바꿔 보여줄 그림들.
// 그림 크기가 모두 같아서 충돌 판정에는 영향이 없다. 시간 간격은 config.js의 ENEMY_ANIM.
export const ANIM_FRAMES = {
  [TEX.slime]: [TEX.slime, TEX.slimeSquash, TEX.slime, TEX.slimeStretch], // 통통 튀기
  [TEX.bat]: [TEX.bat, TEX.batDown], // 날갯짓
  [TEX.lizard]: [TEX.lizard, TEX.lizardStep], // 다리 번갈아 들기
  [TEX.knight]: [TEX.knight, TEX.knightStep],
  [TEX.knightBroken]: [TEX.knightBroken, TEX.knightBrokenStep],
  [TEX.boss]: [TEX.boss, TEX.bossBreathe], // 숨쉬기
};

// 다른 그림을 (ax, ay)를 기준으로 가로 sx배, 세로 sy배로 늘리거나 줄여서 그린다. (발밑 기준으로 납작/길쭉)
function drawScaled(g, draw, ax, ay, sx, sy) {
  g.translateCanvas(ax, ay);
  g.scaleCanvas(sx, sy);
  g.translateCanvas(-ax, -ay);
  return draw(g);
}

// replaceWithImage(scene, key, w, h): 직접 만든 이미지가 있으면 그걸로 텍스처를 만들고 true (imageAssets.js)
// 크기는 임시 그림과 같게 맞춰서, 충돌 판정과 위치가 바뀌지 않게 한다.
export function createPlaceholderTextures(scene, replaceWithImage) {
  Object.entries(DRAWERS).forEach(([key, draw]) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ add: false });
    const size = draw(g);
    if (!(replaceWithImage && replaceWithImage(scene, key, size.w, size.h))) {
      g.generateTexture(key, size.w, size.h);
    }
    g.destroy();
  });
}

// 사각형 픽셀을 찍는 도우미
const px = (g, color, x, y, w, h, alpha = 1) => g.fillStyle(color, alpha).fillRect(x, y, w, h);

// 루미엔: 파란 후드 로브, 검은 머리, 빛나는 지팡이 (오른쪽을 보는 모습, 32×32)
// 충돌 판정용 기본 그림. 화면에는 몸(lumien-body)과 지팡이(lumien-staff)를 따로 그려서 움직인다.
function drawPlayer(g) {
  drawPlayerBody(g);
  drawPlayerStaff(g, 25, 4);
  return { w: 32, h: 32 };
}

// 루미엔 몸 (지팡이 없음, 32×32)
function drawPlayerBody(g) {
  px(g, 0x2f6fd6, 9, 4, 14, 12); // 후드
  px(g, 0x2f6fd6, 11, 2, 10, 3);
  px(g, 0x2f6fd6, 8, 14, 16, 14); // 로브
  px(g, 0x2f6fd6, 6, 26, 20, 4);
  px(g, 0x24549f, 15, 16, 2, 14); // 로브 가운데 그림자
  px(g, 0xf2d3b5, 11, 8, 10, 7); // 얼굴
  px(g, 0x151320, 11, 7, 10, 3); // 앞머리
  px(g, 0x151320, 13, 11, 2, 2); // 눈
  px(g, 0x151320, 18, 11, 2, 2);
  return { w: 32, h: 32 };
}

// 루미엔 지팡이 (4×26). (x, y)는 그림 왼쪽 위
function drawPlayerStaff(g, x = 0, y = 0) {
  px(g, 0x7a5130, x + 1, y + 5, 2, 21); // 막대
  px(g, 0x9fd8ff, x, y, 4, 5); // 보석
  px(g, 0xffffff, x + 1, y + 1, 2, 2);
  return { w: 4, h: 26 };
}

// 바닥: 어두운 보라·녹색 풀밭. 128px 타일을 반복해서 깐다.
function drawGround(g) {
  const size = 128;
  px(g, 0x1a2120, 0, 0, size, size);
  const rand = createRandom(7);
  const colors = [0x1f2a25, 0x222b27, 0x1d1b2c, 0x252f29, 0x201d33];
  for (let i = 0; i < 260; i += 1) {
    const color = colors[Math.floor(rand() * colors.length)];
    px(g, color, Math.floor(rand() * 64) * 2, Math.floor(rand() * 64) * 2, 2, 2);
  }
  for (let i = 0; i < 18; i += 1) {
    px(g, 0x2a3a30, Math.floor(rand() * 126), Math.floor(rand() * 124), 1, 3);
  }
  return { w: size, h: size };
}

// 오래된 나무 (48×64): 아래쪽 줄기 부분만 막힌다.
function drawTree(g) {
  g.fillStyle(0x000000, 0.35).fillEllipse(24, 60, 34, 8); // 그림자
  px(g, 0x2e211c, 20, 38, 8, 22); // 줄기
  px(g, 0x3b2b24, 21, 38, 3, 22);
  px(g, 0x2e211c, 16, 56, 16, 4); // 뿌리
  g.fillStyle(0x1c2b25).fillCircle(24, 22, 20); // 잎 (어두운 녹색)
  g.fillStyle(0x2a2440).fillCircle(14, 28, 11); // 보랏빛 그늘
  g.fillStyle(0x24382f).fillCircle(30, 16, 12);
  g.fillStyle(0x2f4a3b).fillCircle(26, 12, 6); // 하이라이트
  px(g, 0x6a5aa8, 12, 18, 2, 2, 0.8); // 반딧불 같은 점
  px(g, 0x6a5aa8, 34, 30, 2, 2, 0.6);
  return { w: 48, h: 64 };
}

// 큰 바위 (40×32)
function drawRock(g) {
  g.fillStyle(0x000000, 0.35).fillEllipse(20, 28, 38, 8);
  g.fillStyle(0x3a3850).fillEllipse(20, 18, 36, 24);
  g.fillStyle(0x4b4865).fillEllipse(17, 15, 26, 16);
  g.fillStyle(0x5f5c7a).fillEllipse(14, 12, 12, 6);
  px(g, 0x2c2a3d, 22, 20, 8, 2);
  px(g, 0x2f4a3b, 4, 22, 6, 3); // 이끼
  return { w: 40, h: 32 };
}

// 작은 풀 (14×10, 통과 가능)
function drawGrass(g) {
  px(g, 0x2a3f33, 2, 4, 2, 6);
  px(g, 0x335040, 5, 1, 2, 9);
  px(g, 0x2a3f33, 8, 3, 2, 7);
  px(g, 0x3a3060, 11, 5, 2, 5);
  return { w: 14, h: 10 };
}

// 묘비 (18×22, 통과 가능)
function drawTombstone(g) {
  g.fillStyle(0x000000, 0.3).fillEllipse(9, 20, 18, 4);
  px(g, 0x45435c, 2, 6, 14, 14);
  px(g, 0x45435c, 4, 3, 10, 3);
  px(g, 0x56547a, 3, 6, 4, 13);
  px(g, 0x2c2a3d, 8, 8, 2, 8); // 십자
  px(g, 0x2c2a3d, 6, 10, 6, 2);
  return { w: 18, h: 22 };
}

// 흙길 조각 (96×40, 바닥에 깔림)
function drawDirt(g) {
  g.fillStyle(0x2a231e, 0.85).fillEllipse(48, 20, 92, 34);
  g.fillStyle(0x332a22, 0.8).fillEllipse(40, 18, 60, 18);
  const rand = createRandom(3);
  for (let i = 0; i < 14; i += 1) {
    px(g, 0x3d3329, 20 + Math.floor(rand() * 56), 10 + Math.floor(rand() * 20), 2, 2);
  }
  return { w: 96, h: 40 };
}

// 무너진 집터 벽 (56×26, 통과 가능)
function drawRuin(g) {
  g.fillStyle(0x000000, 0.3).fillEllipse(28, 23, 54, 6);
  const brick = 0x3d3340;
  const light = 0x4a3f50;
  px(g, brick, 2, 10, 52, 12);
  px(g, brick, 2, 4, 14, 6);
  px(g, brick, 30, 6, 10, 4);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      px(g, light, 3 + col * 9 + (row % 2) * 4, 11 + row * 4, 6, 2);
    }
  }
  px(g, 0x2a3f33, 44, 18, 6, 4); // 풀
  return { w: 56, h: 26 };
}

// 빛나는 버섯 (10×10, 통과 가능)
function drawMushroom(g) {
  g.fillStyle(0x8a5cff, 0.25).fillCircle(5, 5, 5);
  px(g, 0xd8d0f0, 4, 5, 2, 4);
  px(g, 0x8a5cff, 2, 3, 6, 3);
  px(g, 0xc9b3ff, 3, 3, 2, 1);
  return { w: 10, h: 10 };
}

// 어둠의 슬라임 (24×20): 보라색 작은 슬라임, 검은 눈 두 개 (오른쪽을 보는 모습)
function drawSlime(g) {
  g.fillStyle(0x000000, 0.3).fillEllipse(12, 18, 22, 4); // 그림자
  px(g, 0x6a33ad, 3, 8, 18, 10); // 몸통
  px(g, 0x6a33ad, 5, 5, 14, 3);
  px(g, 0x6a33ad, 8, 3, 8, 2);
  px(g, 0x7b3fc4, 5, 6, 12, 8); // 밝은 부분
  px(g, 0xa98be0, 7, 5, 3, 2); // 반짝임
  px(g, 0x4e2585, 3, 16, 18, 2); // 아래 그늘
  px(g, 0x0d0b1a, 11, 9, 3, 4); // 눈
  px(g, 0x0d0b1a, 16, 9, 3, 4);
  return { w: 24, h: 20 };
}

// 푸른 파이어볼 (16×16): 바깥은 은은한 빛, 가운데는 하얗게 빛나는 구슬
function drawFireball(g) {
  g.fillStyle(0x5ab4ff, 0.3).fillCircle(8, 8, 8);
  g.fillStyle(0x3f8cff).fillCircle(8, 8, 5);
  g.fillStyle(0x9fd8ff).fillCircle(8, 8, 3);
  px(g, 0xffffff, 7, 6, 2, 2);
  return { w: 16, h: 16 };
}

// 작은 빛 입자 (4×4, 흰색. 색은 쓰는 쪽에서 입힌다)
function drawSpark(g) {
  px(g, 0xffffff, 0, 0, 4, 4);
  return { w: 4, h: 4 };
}

// 경험치 보석 (28×30): 밝은 파란 마름모(14×20) + 주변의 푸른 빛무리
// 어두운 바닥에서도 잘 보이도록 바깥에 은은한 빛을 두르고, 테두리를 밝게 했다.
function drawGem(g) {
  const cx = 14;
  const cy = 15;
  // 빛무리 (바깥쪽일수록 옅게)
  g.fillStyle(0x5ab4ff, 0.1).fillCircle(cx, cy, 14);
  g.fillStyle(0x5ab4ff, 0.16).fillCircle(cx, cy, 10);
  g.fillStyle(0x9fd8ff, 0.22).fillCircle(cx, cy, 7);
  // 밝은 테두리
  g.fillStyle(0xb8e6ff).fillTriangle(cx, cy - 11, cx + 8, cy, cx, cy + 11).fillTriangle(cx, cy - 11, cx - 8, cy, cx, cy + 11);
  // 몸통 (아래쪽은 진하게, 위쪽은 밝게)
  g.fillStyle(0x2f86ff).fillTriangle(cx, cy - 9, cx + 6, cy, cx, cy + 9).fillTriangle(cx, cy - 9, cx - 6, cy, cx, cy + 9);
  g.fillStyle(0x6fc3ff).fillTriangle(cx, cy - 9, cx + 6, cy, cx, cy).fillTriangle(cx, cy - 9, cx - 6, cy, cx, cy);
  // 반짝이는 점
  px(g, 0xffffff, cx - 2, cy - 5, 2, 4);
  px(g, 0xffffff, cx - 3, cy - 3, 4, 1);
  return { w: 28, h: 30 };
}

// ---------- 강화 카드 아이콘 (24×24, 카드에서는 3배로 키워 보여준다) ----------

// 최대 체력 증가: 빨간 하트
function drawIconHeart(g) {
  const rows = [
    '..XXX....XXX..',
    '.XXXXX..XXXXX.',
    'XXWWXXXXXXXXXX',
    'XXWXXXXXXXXXXX',
    'XXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXX',
    '.XXXXXXXXXXXX.',
    '..XXXXXXXXXX..',
    '...XXXXXXXX...',
    '....XXXXXX....',
    '.....XXXX.....',
    '......XX......',
  ];
  drawPixelRows(g, rows, 5, 6, { X: 0xe0393e, W: 0xffc2c2 });
  return { w: 24, h: 24 };
}

// 이동 속도 증가: 날개 달린 파란 장화
function drawIconBoots(g) {
  const rows = [
    '..........WW..',
    '.....BBB.WWW..',
    '.....BBBWWWW..',
    '.....BBBWWW...',
    '.....BBB......',
    '.....BBB......',
    '.....BBBB.....',
    '.....BBBBBBB..',
    '....BBBBBBBBB.',
    '....DDDDDDDDD.',
  ];
  drawPixelRows(g, rows, 4, 7, { B: 0x3f8cff, D: 0x1d3f80, W: 0xe6f4ff });
  // 빠르게 움직이는 느낌의 선
  g.fillStyle(0x9fd8ff, 0.8).fillRect(1, 13, 5, 1).fillRect(0, 16, 6, 1).fillRect(2, 19, 4, 1);
  return { w: 24, h: 24 };
}

// 체력 회복: 초록 물약
function drawIconPotion(g) {
  const rows = [
    '....CCCC....',
    '....WWWW....',
    '.....WW.....',
    '....WWWW....',
    '..WGGGGGGW..',
    '.WGGLGGGGGW.',
    '.WGLGGGGGGW.',
    '.WGGGGGGGGW.',
    '.WGGGGGGGGW.',
    '..WGGGGGGW..',
    '...WWWWWW...',
  ];
  drawPixelRows(g, rows, 6, 6, { C: 0x7a5130, W: 0xc9c3ff, G: 0x3fbf6a, L: 0xb8f5c9 });
  return { w: 24, h: 24 };
}

// 공격력 증가: 위로 솟는 붉은 화살표 (패시브 카드)
function drawIconPower(g) {
  const rows = [
    '......WW......',
    '.....WRRO.....',
    '....WRRRRO....',
    '...WRRRRRRO...',
    '..WRRRRRRRRO..',
    '.WRRRRRRRRRRO.',
    'DDDDRRRRRRDDDD',
    '....WRRRRO....',
    '....WRRRRO....',
    '....WRRRRO....',
    '....WRRRRO....',
    '....WRRRRO....',
    '....DDDDDD....',
  ];
  g.fillStyle(0xff5a2a, 0.22).fillCircle(12, 12, 11); // 붉은 빛무리
  drawPixelRows(g, rows, 5, 5, { W: 0xffd0b0, R: 0xe0393e, O: 0xff8a3a, D: 0x7a1418 });
  return { w: 24, h: 24 };
}

// 쿨타임 감소: 금색 테두리 모래시계 (패시브 카드)
function drawIconHourglass(g) {
  const rows = [
    'GGGGGGGGGG',
    '.WSSSSSSW.',
    '.W.SSSS.W.',
    '..W.SS.W..',
    '...W..W...',
    '....WW....',
    '...WSSW...',
    '..W.SS.W..',
    '.W.SSSS.W.',
    '.WSSSSSSW.',
    'GGGGGGGGGG',
  ];
  drawPixelRows(g, rows, 7, 6, { G: 0xffd75e, W: 0xbfe6ff, S: 0x5ab4ff }, 0x1d2550);
  // 빠르게 도는 느낌의 선
  g.fillStyle(0x9fd8ff, 0.8).fillRect(2, 9, 3, 1).fillRect(1, 12, 4, 1).fillRect(2, 15, 3, 1);
  return { w: 24, h: 24 };
}

// 글자 그림(rows)을 1글자 = 1픽셀로 찍는다. '.'은 빈칸.
// outline 색을 주면 그림 바깥에 1픽셀 테두리를 둘러 어두운 바닥에서도 잘 보이게 한다.
function drawPixelRows(g, rows, left, top, palette, outline) {
  if (outline !== undefined) {
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (palette[ch] === undefined) return;
        px(g, outline, left + x - 1, top + y, 3, 1);
        px(g, outline, left + x, top + y - 1, 1, 3);
      });
    });
  }
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (palette[ch] !== undefined) px(g, palette[ch], left + x, top + y, 1, 1);
    });
  });
}

// 어둠의 박쥐 (30×22): 검은 날개, 붉은 눈
// 몸은 검지만 연보라 테두리와 빛나는 붉은 눈으로 어두운 바닥에서도 보이게 했다.
function drawBat(g, wingsDown = false) {
  g.fillStyle(0x000000, 0.25).fillEllipse(15, 20, 14, 3); // 그림자 (공중에 떠 있어서 작게)
  // 날개를 내린 모습 (날갯짓 두 번째 그림). 몸과 눈 위치는 같다.
  const downRows = [
    '............................',
    '............................',
    '..........XX....XX..........',
    '..........XXXXXXXX..........',
    '.........XXXXXXXXXX.........',
    '.....XXXXXXRXXXXRXXXXXX.....',
    '..XXXWWXXXXXXXXXXXXXXWWXXX..',
    '.XWWWWWWXXXXXXXXXXXXWWWWWWX.',
    'XWWWWWWX.XXXXXXXXXX.XWWWWWWX',
    'XWWWWX...XXXXXXXXXX...XWWWWX',
    'XWWX......XXXXXXXX......XWWX',
    'XX.........X....X.........XX',
  ];
  const upRows = [
    'X..........................X',
    'XX........................XX',
    'XWX.......XX....XX.......XWX',
    'XWWX......XXXXXXXX......XWWX',
    'XWWWX....XXXXXXXXXX....XWWWX',
    '.XWWWX..XXXRXXXXRXXX..XWWWX.',
    '.XWWWWXXXXXXXXXXXXXXXXWWWWX.',
    '..XWWWWXXXXXXXXXXXXXXWWWWX..',
    '..XXWWXXXXXXXXXXXXXXXXWWXX..',
    '...X.XX..XXXXXXXXXX..XX.X...',
    '..........XXXXXXXX..........',
    '...........X....X...........',
  ];
  const rows = wingsDown ? downRows : upRows;
  drawPixelRows(g, rows, 1, 4, { X: 0x120f1f, W: 0x3d3166, R: 0xff4d4d }, 0x8a7cc0);
  // 붉은 눈 주변의 은은한 빛
  g.fillStyle(0xff3b3b, 0.35).fillCircle(13, 9.5, 2).fillCircle(18, 9.5, 2);
  px(g, 0xff4d4d, 12, 9, 2, 1);
  px(g, 0xff4d4d, 17, 9, 2, 1);
  return { w: 30, h: 22 };
}

// 화염 폭풍 아이콘 (24×24): 주황·노랑 불꽃
function drawIconFlame(g) {
  const rows = [
    '.......R........',
    '......RR........',
    '......RRR...R...',
    '.....RROR..RR...',
    '....RROOR.RRR...',
    '...RROOORRROR...',
    '...ROOOOORROOR..',
    '..RROOYOOOOOOR..',
    '..ROOOYYOOOOORR.',
    '.RROOYYYOOYOOOR.',
    '.ROOOYYYYYYYOOR.',
    '.ROOYYWWYYYYOOR.',
    '.ROOYYWWWYYYOOR.',
    '.RROOYWWWWYYOR..',
    '..RROOYYYYYOOR..',
    '...RRROOOOORR...',
    '.....RRRRRR.....',
  ];
  drawPixelRows(g, rows, 4, 4, { R: 0xd9381e, O: 0xff8a2b, Y: 0xffd75e, W: 0xfff4c2 });
  return { w: 24, h: 24 };
}

// 안개 덩어리 (128×128): 가운데가 진하고 바깥으로 갈수록 투명한 흰 구름. 크게 늘려서 쓴다.
function drawFog(g) {
  for (let r = 64; r > 0; r -= 4) {
    g.fillStyle(0xffffff, 0.035).fillCircle(64, 64, r);
  }
  return { w: 128, h: 128 };
}

// 색을 바꾼 파이어볼 (16×16). Lv5 보라색 파이어볼에 쓴다.
function drawFireballColored(g, [glow, body, inner, core]) {
  g.fillStyle(glow, 0.3).fillCircle(8, 8, 8);
  g.fillStyle(body).fillCircle(8, 8, 5);
  g.fillStyle(inner).fillCircle(8, 8, 3);
  px(g, core, 7, 6, 2, 2);
  return { w: 16, h: 16 };
}

// 파이어볼 무기 아이콘 (24×24): 꼬리가 달린 빛나는 구슬
function drawIconOrb(g, [glow, body, inner, core]) {
  g.fillStyle(glow, 0.35).fillTriangle(2, 20, 12, 9, 15, 14);
  g.fillStyle(glow, 0.25).fillCircle(14, 10, 9);
  g.fillStyle(body).fillCircle(14, 10, 6);
  g.fillStyle(inner).fillCircle(14, 10, 4);
  px(g, core, 12, 7, 3, 3);
  return { w: 24, h: 24 };
}

// 루나 슬래셔 검 (32×10, 오른쪽을 향함): 손잡이 + 빛나는 푸른 칼날
function drawSword(g, [light, blade, edge]) {
  px(g, 0x7a5130, 0, 4, 6, 2); // 손잡이
  px(g, 0xffd75e, 6, 2, 2, 6); // 코등이
  px(g, edge, 8, 3, 21, 4); // 칼날 테두리
  px(g, blade, 8, 4, 22, 2); // 칼날
  px(g, light, 9, 4, 18, 1); // 칼날 빛
  px(g, blade, 30, 4, 2, 2); // 칼끝
  return { w: 32, h: 10 };
}

// 검기 (24×28, 오른쪽으로 날아감): 초승달 모양의 푸른 빛
function drawWave(g, [light, blade, edge]) {
  g.lineStyle(7, edge, 0.5).beginPath().arc(4, 14, 14, -1.15, 1.15).strokePath();
  g.lineStyle(4, blade, 0.95).beginPath().arc(4, 14, 14, -1.05, 1.05).strokePath();
  g.lineStyle(2, light, 1).beginPath().arc(5, 14, 13, -0.85, 0.85).strokePath();
  return { w: 24, h: 28 };
}

// 루나 슬래셔 아이콘 (24×24): 비스듬한 푸른 검
function drawIconSword(g, [light, blade, edge]) {
  for (let i = 0; i < 14; i += 1) {
    px(g, edge, 7 + i, 16 - i, 3, 3);
    px(g, blade, 8 + i, 16 - i, 2, 2);
    if (i % 2 === 0) px(g, light, 8 + i, 16 - i, 1, 1);
  }
  px(g, 0xffd75e, 3, 15, 7, 2); // 코등이
  px(g, 0xffd75e, 6, 12, 2, 7);
  px(g, 0x7a5130, 2, 19, 4, 3); // 손잡이
  return { w: 24, h: 24 };
}

// 수리검 (size×size): 날이 4개인 별 모양. 수호자 무기와 아이콘에 같이 쓴다.
function drawShuriken(g, size, [light, blade, center, glow]) {
  const c = size / 2;
  const r = size / 2 - 1;
  g.fillStyle(glow, 0.25).fillCircle(c, c, r);
  // 날 4개 (위·오른쪽·아래·왼쪽), 살짝 비틀어 회전하는 느낌
  const blades = [
    [c, c - r, c + r * 0.3, c - r * 0.2, c, c],
    [c + r, c, c + r * 0.2, c + r * 0.3, c, c],
    [c, c + r, c - r * 0.3, c + r * 0.2, c, c],
    [c - r, c, c - r * 0.2, c - r * 0.3, c, c],
  ];
  blades.forEach(([x1, y1, x2, y2, x3, y3]) => g.fillStyle(blade).fillTriangle(x1, y1, x2, y2, x3, y3));
  g.fillStyle(light).fillTriangle(c, c - r, c + r * 0.12, c - r * 0.3, c, c);
  g.fillStyle(light).fillTriangle(c + r, c, c + r * 0.3, c + r * 0.12, c, c);
  g.fillStyle(center).fillCircle(c, c, Math.max(2, r * 0.28));
  g.fillStyle(light).fillCircle(c, c, Math.max(1, r * 0.1));
  return { w: size, h: size };
}

// 썬더볼트 아이콘 (24×24): 지그재그 번개
function drawIconBolt(g, [light, bolt, edge]) {
  const rows = [
    '.......EEEEE..',
    '......EBBBBE..',
    '.....EBBBBE...',
    '....EBBBBE....',
    '...EBBBBEEEE..',
    '..EBBBBBBBBBE.',
    '..EEEEEBBBBE..',
    '......EBBBE...',
    '.....EBBBE....',
    '....EBBWE.....',
    '...EBBWE......',
    '..EBWWE.......',
    '..EWWE........',
    '..EEE.........',
  ];
  drawPixelRows(g, rows, 5, 5, { E: edge, B: bolt, W: light });
  return { w: 24, h: 24 };
}

// 어둠의 도마뱀 (34×28, 오른쪽을 봄): 검은 몸과 날개. 동글동글한 몸, 큰 머리, 점 눈의 귀여운 모습
// (2026-11-14: 길쭉한 모습 → 둥글고 귀여운 모습 → 점 눈, 초록 테두리 제거)
// 테두리가 없어도 어두운 바닥과 구분되도록 몸 색을 아주 조금 밝은 검보라로 했다.
function drawLizard(g, step = false) {
  const body = 0x2a2540;
  const shade = 0x1d1a2a;
  const belly = 0x3e3758;
  const wing = 0x4a3d7a;
  g.fillStyle(0x000000, 0.3).fillEllipse(16, 26, 24, 4); // 그림자

  // 말린 꼬리 (뒤쪽)
  g.fillStyle(body).fillCircle(5, 17, 4.6);
  g.fillStyle(shade).fillCircle(5, 17, 1.8);

  // 짧고 통통한 다리 4개
  // 걷는 그림(step)에서는 1·3번째 다리를 살짝 든다.
  [8, 13, 18, 22].forEach((x, i) => g.fillStyle(shade).fillEllipse(x, step && i % 2 === 0 ? 22 : 23.5, 5.2, 4.4));

  // 동그란 몸통 + 밝은 배
  g.fillStyle(body).fillEllipse(15, 17, 23, 16);
  g.fillStyle(belly).fillEllipse(16, 20.5, 14, 6);

  // 작은 날개 (등 위)
  g.fillStyle(wing).fillTriangle(6.5, 6.5, 15.5, 10, 9, 13.5);
  g.fillStyle(wing).fillTriangle(10.5, 3.5, 17.5, 10, 12, 12.5);

  // 큰 동그란 머리와 작은 뿔 두 개
  g.fillStyle(body).fillCircle(25, 12, 8.5);
  g.fillStyle(wing).fillCircle(22, 3.8, 1.7).fillCircle(27, 3.6, 1.7);

  // 점 눈
  g.fillStyle(0xe8f2d8).fillCircle(28, 11, 1.6);

  // 분홍 볼터치와 작은 웃는 입
  g.fillStyle(0xff8fb0, 0.85).fillEllipse(27.5, 15, 3.4, 1.8);
  g.lineStyle(1, 0xe8f2d8, 0.8).beginPath().arc(30.4, 13.8, 1.5, 0.25, Math.PI - 0.25).strokePath();
  return { w: 34, h: 28 };
}

// 저주받은 기사 (30×36, 오른쪽을 봄): 검은 갑옷, 붉은 무늬 방패, 붉은 검
// withShield가 false면 방패가 부서진 모습
function drawKnight(g, withShield, step = false) {
  g.fillStyle(0x000000, 0.35).fillEllipse(15, 34, 22, 5); // 그림자
  const outline = 0x9a93b5;
  // 붉은 검 (뒤쪽에 비스듬히 들고 있음)
  for (let i = 0; i < 12; i += 1) px(g, outline, 3 + Math.floor(i / 3), 3 + i, 3, 2);
  for (let i = 0; i < 12; i += 1) px(g, 0xd9303a, 4 + Math.floor(i / 3), 3 + i, 1, 2);
  px(g, 0x7a5130, 6, 15, 3, 3); // 손잡이
  // 다리 (걷는 그림(step)에서는 왼쪽 다리를 2px 든다)
  const lift = step ? 2 : 0;
  px(g, outline, 9, 25, 6, 9 - lift);
  px(g, outline, 15, 25, 6, 9);
  px(g, 0x1a1824, 10, 26, 4, 8 - lift);
  px(g, 0x1a1824, 16, 26, 4, 8);
  // 몸통 갑옷
  px(g, outline, 7, 13, 16, 14);
  px(g, 0x23202f, 8, 14, 14, 12);
  px(g, 0xb3202a, 14, 15, 2, 10); // 붉은 무늬
  px(g, 0xb3202a, 10, 19, 10, 2);
  // 투구
  px(g, outline, 9, 3, 12, 11);
  px(g, 0x2b2838, 10, 4, 10, 9);
  px(g, 0xff3b3b, 14, 8, 6, 2); // 붉게 빛나는 눈구멍
  px(g, 0xb3202a, 14, 2, 2, 3); // 투구 장식
  if (withShield) {
    // 방패 (앞쪽)
    px(g, outline, 18, 12, 11, 18);
    px(g, 0x1b1925, 19, 13, 9, 16);
    px(g, 0xb3202a, 23, 14, 1, 14); // 붉은 십자 무늬
    px(g, 0xb3202a, 20, 18, 7, 2);
    px(g, 0x5c5470, 19, 13, 9, 1); // 테두리 빛
  }
  return { w: 30, h: 36 };
}

// 종말의 군주 (96×96, 오른쪽을 봄): 거대한 하얀 로브, 붉은 보석이 박힌 지팡이. 일반 몬스터의 약 3배
function drawBoss(g) {
  g.fillStyle(0x000000, 0.4).fillEllipse(48, 90, 70, 12); // 그림자
  // 어둠의 기운 (뒤쪽에 은은하게)
  g.fillStyle(0x3a0a20, 0.35).fillCircle(46, 54, 44);
  // 로브 테두리 (어두운 선) → 로브 → 그늘
  g.fillStyle(0x3a3450).fillTriangle(46, 22, 14, 92, 80, 92);
  g.fillStyle(0xe8e4f0).fillTriangle(46, 26, 18, 89, 76, 89);
  g.fillStyle(0xb9b3c9).fillTriangle(46, 40, 34, 89, 52, 89);
  // 붉은 장식 선
  g.fillStyle(0xb3202a).fillRect(44, 48, 4, 40).fillRect(22, 84, 52, 4);
  // 소매와 손
  g.fillStyle(0x3a3450).fillEllipse(66, 56, 22, 14);
  g.fillStyle(0xe8e4f0).fillEllipse(66, 56, 18, 10);
  // 후드와 어두운 얼굴, 붉은 눈
  g.fillStyle(0x3a3450).fillCircle(46, 28, 19);
  g.fillStyle(0xe8e4f0).fillCircle(46, 28, 17);
  g.fillStyle(0x15101f).fillEllipse(48, 32, 22, 18);
  g.fillStyle(0xff2a3a).fillRect(43, 30, 4, 3).fillRect(52, 30, 4, 3);
  g.fillStyle(0xff2a3a, 0.35).fillCircle(45, 31, 5).fillCircle(54, 31, 5);
  // 지팡이와 붉은 보석
  g.fillStyle(0x2a1d16).fillRect(73, 14, 6, 78);
  g.fillStyle(0x4a3426).fillRect(74, 14, 3, 78);
  g.fillStyle(0xff2a3a, 0.3).fillCircle(76, 12, 11);
  g.fillStyle(0x7a0f14).fillCircle(76, 12, 7);
  g.fillStyle(0xff2a3a).fillCircle(76, 12, 5);
  g.fillStyle(0xffd0d0).fillRect(74, 9, 2, 2);
  return { w: 96, h: 96 };
}

// 보스의 에너지볼 (22×22): 붉고 검은 구슬
function drawEnergyBall(g) {
  g.fillStyle(0xff2a3a, 0.3).fillCircle(11, 11, 11);
  g.fillStyle(0xb3202a).fillCircle(11, 11, 8);
  g.fillStyle(0x15101f).fillCircle(11, 11, 5);
  g.fillStyle(0xff7a85).fillRect(8, 7, 3, 2);
  return { w: 22, h: 22 };
}
