// 게임 전체에서 함께 쓰는 값들. 숫자를 바꾸고 싶으면 여기만 고치면 된다.
// (GDD.md의 숫자와 같다.)

export const VERSION = __APP_VERSION__;

// 게임 박스 웹사이트용으로 빌드했을 때만 true (npm run build:site)
export const IS_SITE_BUILD = import.meta.env.MODE === 'site';

// 게임 박스에서 "게임 목록으로" 버튼이 이동할 주소
export const SITE_HOME_URL = '../../index.html';

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const FONT_FAMILY = '"Noto Sans KR", "Malgun Gothic", sans-serif';

export const COLORS = {
  background: 0x020a16,
  text: '#e8f6ff',
  textDim: '#7f9bb8',
  gold: '#ffd66b',
  danger: '#ff6b6b',
};

// ---------- 맵 (GDD 8장) ----------
// 맵 숫자는 mapData.js에 있다. (맵 배치도 그림을 만드는 스크립트도 같은 숫자를 쓰기 때문)
export { TILE, MAP } from './mapData.js';

// ---------- 경제와 생명 (GDD 4장) ----------
export const ECONOMY = {
  startGold: 300,
  startLives: 20,
  // 웨이브를 막으면 받는 보너스: 20G + 웨이브 번호 × 5G
  waveClearBonus: (waveNumber) => 20 + waveNumber * 5,
  // 앞 웨이브가 아직 진행 중일 때 다음 웨이브를 부르면 받는 보너스
  earlyCallBonus: 15,
  sellRate: 0.5, // 팔 때 쓴 돈의 절반
};

// ---------- 커서 공격: 용왕의 힘 (GDD 3장) ----------
export const CURSOR_ATTACK = {
  damage: 10,
  cooldown: 500, // ms
  hitRadius: 30, // 적 중심에서 이만큼(px) 안을 클릭하면 맞음
};

// ---------- 낮/밤 (GDD 7장) ----------
// 홀수 웨이브 = 낮, 짝수 웨이브 = 밤
export const isNightWave = (waveNumber) => waveNumber % 2 === 0;
export const NIGHT_DARKNESS = 0.5; // 밤에 배경이 어두워지는 정도 (0~1)

// ---------- 물고기 (GDD 5장) ----------
// 사거리 단어 → 칸 수
export const RANGE_TILES = { veryShort: 1.5, short: 2, normal: 3, veryLong: 5, map: Infinity }; // map = 맵 전체

// attack (공격 방식)
//   shot    가장 앞의 적 1마리에게 투사체
//   pulse   사거리 안의 적 모두에게 피해 (+ slow)
//   shock   가장 앞의 적 targets마리를 감전 (stun ms 동안 못 움직임)
//   pierce  가장 앞의 적 쪽으로 찔러서 한 줄에 있는 적 targets마리 관통
//   swallow 적 1마리를 삼켜 즉사 (보스·나룻배 제외), 처치 보상 + bonus
//   ink     먹물 투사체 (+ slow)
//   leap    맵 어디든 체력이 가장 많은 적에게 뛰어올라 떨어짐
//   lure    사거리 안의 적 모두를 홀려 stun ms 동안 멈추게 함 (보스 제외) + 피해
// time: 'any' 언제나 / 'day' 낮에만 상점에서 살 수 있음 / 'night' 밤에만
// slow.factor: 0.5 = 속도 절반, 0.7 = 30% 느려짐
export const TOWERS = {
  squirt: {
    name: '물총고기',
    cost: 50,
    damage: 10,
    interval: 1000, // 공격 간격 (ms)
    range: 'normal',
    attack: 'shot',
    projectileSpeed: 520, // px/초
    time: 'any',
  },
  puffer: {
    name: '복어',
    cost: 100,
    damage: 20,
    interval: 3000,
    range: 'veryShort',
    attack: 'pulse',
    slow: { factor: 0.5, duration: 2000 },
    time: 'any',
  },
  eel: {
    name: '전기뱀장어',
    cost: 200,
    damage: 20,
    interval: 7000,
    range: 'veryShort',
    attack: 'shock',
    targets: 3,
    stun: 3000, // 보스에게는 안 통함
    time: 'any',
  },
  marlin: {
    name: '청새치',
    cost: 350,
    damage: 300,
    interval: 7000,
    range: 'veryLong',
    attack: 'pierce',
    targets: 3,
    time: 'any',
  },
  clam: {
    name: '조개',
    cost: 200,
    interval: 10000,
    range: 'veryShort',
    attack: 'swallow',
    bonus: 10, // 삼키면 그 적의 처치 보상 + 10G
    time: 'any',
  },
  seahorse: {
    name: '해마',
    cost: 300,
    damage: 10,
    interval: 7000,
    range: 'short',
    attack: 'ink',
    slow: { factor: 0.7, duration: 3000 },
    projectileSpeed: 420,
    evolve: { to: 'seadragon', cost: 100, after: 5000 }, // 설치 5초 뒤 100G로 진화
    time: 'any',
  },
  // 낮 전용: 낮에만 상점에서 살 수 있다
  flyingfish: {
    name: '날치',
    cost: 250,
    damage: 40,
    interval: 4000,
    range: 'map',
    attack: 'leap',
    time: 'day',
  },
  // 밤 전용: 밤에만 상점에서 살 수 있다
  anglerfish: {
    name: '초롱아귀',
    cost: 250,
    damage: 20,
    interval: 6000,
    range: 'short',
    attack: 'lure',
    stun: 1500, // 보스는 홀리지 않음
    time: 'night',
  },
  // 해마가 진화하면 되는 해룡 (상점에서는 팔지 않음)
  seadragon: {
    name: '해룡',
    cost: 100, // 진화비
    upgradeBase: 300, // 업그레이드 비용 계산 기준 (해마 설치비) → 단계마다 210G
    damage: 50,
    interval: 3000,
    range: 'veryLong',
    attack: 'ink',
    slow: { factor: 0.7, duration: 3000 },
    projectileSpeed: 520,
    time: 'any',
    inShop: false,
  },
};

// 상점에 나오는 순서
export const SHOP_ORDER = ['squirt', 'puffer', 'eel', 'marlin', 'clam', 'seahorse', 'flyingfish', 'anglerfish'];

// 업그레이드 (GDD 5-2): 3단계까지, 단계마다 설치비의 70%
export const UPGRADE = {
  maxLevel: 3,
  costRate: 0.7,
  damagePerLevel: 0.3, // 공격력 +30%
  speedPerLevel: 0.2, // 공격 속도 +20%
  rangePerLevel: 0.1, // 사거리 +10%
};

// ---------- 적 (GDD 6장) ----------
// speed: 1초에 몇 칸 / gap: 이 적을 내보낸 뒤 다음 적까지 기다리는 시간(ms)
export const ENEMIES = {
  diver: {
    name: '스쿠버다이버',
    hp: 100,
    speed: 0.8,
    reward: 5,
    livesCost: 1,
    gap: 1100,
  },
  angler: {
    name: '낚싯대 어부',
    hp: 500,
    speed: 0.8,
    reward: 10,
    livesCost: 1,
    gap: 1600,
    // 8초마다 2칸 안의 물고기 1마리: 공격 속도 절반 3초
    ability: { kind: 'slowTower', every: 8000, range: 2, duration: 3000 },
  },
  harpoon: {
    name: '작살 어부',
    hp: 200,
    speed: 0.8,
    reward: 20,
    livesCost: 1,
    gap: 1400,
    // 8초마다 2칸 안의 물고기 1마리: 공격 못 함 2초
    ability: { kind: 'disableTower', every: 8000, range: 2, duration: 2000 },
  },
  boat: {
    name: '나룻배',
    hp: 1000,
    speed: 0.5,
    reward: 15,
    livesCost: 1,
    gap: 2200,
    swallowable: false, // 조개가 못 삼킴
  },
  sub: {
    name: '잠수함',
    hp: 8000,
    speed: 0.5,
    reward: 200,
    livesCost: 10,
    gap: 3000,
    boss: true,
    swallowable: false,
    stunImmune: true,
    // 파괴되면 그 자리에서 소환
    onDeath: [
      { type: 'angler', count: 3 },
      { type: 'diver', count: 2 },
      { type: 'harpoon', count: 4 },
    ],
  },
};

// ---------- 웨이브 (GDD 6-4) ----------
// 홀수 = 낮 (다이버·나룻배·낚싯대 어부), 짝수 = 밤 (작살 어부·낚싯대 어부)
const w = (...groups) => groups.map(([type, count]) => ({ type, count }));
export const WAVES = [
  w(['diver', 6]), // 1 낮
  w(['angler', 2]), // 2 밤
  w(['diver', 10], ['angler', 1]), // 3 낮
  w(['angler', 3], ['harpoon', 2]), // 4 밤
  w(['diver', 12], ['boat', 1]), // 5 낮
  w(['angler', 4], ['harpoon', 4]), // 6 밤
  w(['diver', 14], ['angler', 3], ['boat', 1]), // 7 낮
  w(['angler', 5], ['harpoon', 6]), // 8 밤
  w(['diver', 16], ['angler', 4], ['boat', 2]), // 9 낮
  w(['angler', 6], ['harpoon', 8]), // 10 밤
  w(['diver', 20], ['angler', 5], ['boat', 3]), // 11 낮
  w(['angler', 8], ['harpoon', 10]), // 12 밤
  w(['diver', 24], ['angler', 6], ['boat', 4]), // 13 낮
  w(['angler', 10], ['harpoon', 12]), // 14 밤
  w(['diver', 10], ['sub', 1], ['angler', 4], ['boat', 2]), // 15 낮: 보스
];
