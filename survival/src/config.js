// 게임 전체에서 함께 쓰는 값들. 수치를 바꿀 때는 여기부터 본다.

export const VERSION = __APP_VERSION__;

// 게임 박스 웹사이트용으로 빌드했을 때만 true (npm run build:site)
export const IS_SITE_BUILD = import.meta.env.MODE === 'site';

// 게임 박스에서 "게임 목록으로" 버튼이 이동할 주소
export const SITE_HOME_URL = '../../index.html';

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const COLORS = {
  background: 0x0d0b1a,
  silver: '#e6e9f5',
  glowBlue: '#5ab4ff',
  textDim: '#8d89b3',
};

export const FONT_FAMILY = '"Noto Sans KR", "Malgun Gothic", sans-serif';

// 개발용 정보(왼쪽 위 글씨)와 테스트 키(K·T·L·M·B)를 켤지.
// 개발 서버(npm run dev)에서만 켜지고, 빌드한 게임(build, build:site → 게임 박스·itch.io)에서는 자동으로 꺼진다. (Polish P8)
// 개발 중에 잠깐 끄고 보고 싶으면 false로 바꾼다.
export const SHOW_DEBUG_INFO = import.meta.env.DEV;

// 플레이어 루미엔 (GDD 3장)
export const PLAYER = {
  size: 32,
  speed: 180, // 초당 픽셀
  feetOffset: 14, // 그림 중심에서 발까지의 거리 (앞뒤 겹침 순서 계산용)
  maxHp: 100,
  defense: 0, // 받는 피해에서 빼는 값 (최소 1은 받음)
  invulnTime: 2000, // 맞은 뒤 무적 시간 (ms)
  hitFlashTime: 200, // 맞았을 때 빨갛게 깜빡이는 시간 (ms)
  knockbackSpeed: 360, // 맞았을 때 밀려나는 속도
  knockbackTime: 150, // 밀려나는 시간 (ms) → 약 54px 밀려남
  shakeTime: 150, // 화면 흔들림 시간 (ms)
  shakeIntensity: 0.005, // 화면 흔들림 세기 (약하게)
};

// 루미엔 애니메이션 (GDD 3-2, Polish P1). 보이는 그림만 움직이고 충돌 판정은 그대로다.
export const PLAYER_ANIM = {
  idlePeriod: 1200, // 대기: 위아래로 한 번 흔들리는 시간 (ms)
  idleAmount: 1.5, // 대기: 흔들리는 높이 (px)
  walkPeriod: 360, // 걷기: 두 걸음(왼발·오른발)에 걸리는 시간 (ms)
  walkHop: 0, // 걷기: 걸음마다 통통 뜨는 높이 (px) (2.5 → 1 → 0, 사용자 요청: 움직일 때 몸이 떨리지 않게)
  walkTilt: 0, // 걷기: 좌우로 기우는 각도 (도) (5 → 3 → 0)
  staffX: 11, // 지팡이 쥔 곳: 그림 중심에서 오른쪽으로 (px)
  staffY: 7, // 지팡이 쥔 곳: 그림 중심에서 아래로 (px)
  staffGrip: 0.7, // 지팡이 그림에서 쥔 곳의 높이 비율 (0 = 보석, 1 = 끝)
  swingTime: 240, // 공격: 지팡이를 휘둘렀다가 돌아오는 시간 (ms)
  swingAngle: 55, // 공격: 보는 쪽으로 휘두르는 각도 (도)
};

// 끝없는 맵 (GDD 9장)
// 맵을 512px 정사각형 "구역"으로 나눠, 화면 주변 구역만 만들고 멀어진 구역은 지운다.
export const MAP = {
  chunkSize: 512,
  loadMargin: 1, // 화면 밖으로 몇 구역까지 미리 만들어 둘지
  safeRadius: 180, // 시작 지점 주변은 장애물 없이 비워 둔다
  edgePadding: 32, // 구역 경계에 너무 붙지 않게 (옆 구역 장애물과 겹침 방지)
  obstacleGap: 90, // 장애물끼리 최소 거리 (사이로 지나갈 수 있게)
  // 장애물: 플레이어와 몬스터 모두 통과 불가. radius = 막히는 원의 반지름
  trees: { min: 2, max: 4, radius: 10 },
  rocks: { min: 0, max: 2, radius: 15 },
  // 장식: 통과 가능
  grass: { min: 8, max: 14 },
  mushrooms: { min: 0, max: 3 },
  dirt: { min: 0, max: 2 },
  tombstoneChance: 0.55,
  ruinChance: 0.2,
};

// 몬스터 (GDD 5장)
// radius = 충돌 원 반지름, feetOffset = 그림 중심에서 바닥까지 거리
// 몬스터 애니메이션 (Polish P2). 그림 순서는 gfx/placeholders.js의 ANIM_FRAMES
// frameTime: 그림 한 장을 보여주는 시간 (ms), sway: 걸음마다 좌우로 기우는 각도 (도)
export const ENEMY_ANIM = {
  slime: { frameTime: 150 }, // 납작 → 원래 → 길쭉, 통통 튀기
  bat: { frameTime: 110 }, // 날갯짓
  lizard: { frameTime: 180, sway: 4 },
  knight: { frameTime: 260, sway: 3 },
  boss: { frameTime: 450 }, // 천천히 숨쉬기
};

// 몬스터가 쓰러질 때 (Polish P2): 납작해지며 사라지고 몸 색 입자가 흩어진다.
export const ENEMY_DEATH = {
  time: 260, // 사라지는 시간 (ms)
  squashX: 1.4, // 옆으로 퍼지는 배율
  squashY: 0.15, // 납작해지는 배율
  particles: 6, // 흩어지는 입자 수
  maxAtOnce: 120, // 한꺼번에 보여줄 수 있는 쓰러짐 연출 수 (넘으면 입자만)
  colors: {
    slime: [0x7b3fc4, 0xa98be0, 0x4e2585],
    bat: [0x3d3166, 0x8a7cc0, 0xff4d4d],
    lizard: [0x2a2540, 0x4a3d7a, 0x3e3758],
    knight: [0x9a93b5, 0x2b2838, 0xb3202a],
  },
};

// 타격감 (Polish P3): 맞은 자리의 불꽃과 머리 위로 떠오르는 피해 숫자
export const HIT_SPARK = {
  count: 3, // 한 번 맞을 때 튀는 불꽃 수 (화상 피해는 불꽃 없음)
  lifespan: 200, // 불꽃이 보이는 시간 (ms)
};
export const DAMAGE_NUMBERS = {
  lifetime: 650, // 숫자가 보이는 시간 (ms)
  rise: 22, // 떠오르는 높이 (px)
  spreadX: 6, // 같은 몬스터가 여러 번 맞아도 겹치지 않게 좌우로 흩는 범위 (px)
  popTime: 100, // 처음에 톡 커졌다가 원래 크기로 돌아오는 시간 (ms)
  popScale: 1.5, // 처음 크기 배율
  fadeStart: 0.6, // 이 비율이 지나면 흐려지기 시작
  maxAtOnce: 80, // 한꺼번에 보여줄 수 있는 숫자 수 (넘으면 건너뜀)
  color: 0xffffff, // 보통 피해: 흰색
  burnColor: 0xffa04d, // 화상 피해: 주황색
  bigValue: 25, // 이 이상이면 큰 피해: 노랗고 크게
  bigColor: 0xffe14d,
  bigScale: 1.3,
  fontSize: 14, // 숫자 글꼴 크기 (px)
  cellWidth: 12, // 숫자 한 칸 크기 (px)
  cellHeight: 18,
  letterSpacing: -2,
};

export const ENEMIES = {
  // selfDestruct: 루미엔에게 닿으면 피해를 주고 사라진다 (보석 없음, 처치 수에 안 들어감)
  slime: { texture: 'slime', hp: 40, speed: 65, damage: 10, xp: 5, radius: 9, feetOffset: 9, selfDestruct: true },
  // 박쥐: 체력은 낮지만 빠르다. 닿아도 사라지지 않는다.
  bat: { texture: 'bat', hp: 10, speed: 130, damage: 5, xp: 3, radius: 8, feetOffset: 14 },
  // 도마뱀: 모든 공격을 50%만 받는다 (damageTaken = 받는 피해 비율)
  lizard: { texture: 'lizard', hp: 200, speed: 80, damage: 10, xp: 15, radius: 11, feetOffset: 10, damageTaken: 0.5 },
  // 저주받은 기사: 방패로 공격 15번을 막는다 (막힌 공격은 피해·넉백·화상·감전 등 효과도 없음). 15번 막으면 방패가 부서진다.
  knight: {
    texture: 'knight',
    textureBroken: 'knight-broken', // 방패가 부서진 뒤 모습
    hp: 100,
    speed: 30,
    damage: 30,
    xp: 20,
    radius: 12,
    feetOffset: 16,
    shieldHits: 15,
  },
};

// 보스: 종말의 군주 (GDD 6장). ENEMIES에 함께 넣어서 무기들이 일반 몬스터처럼 공격할 수 있게 한다.
// 기획서에 없던 수치(공격 피해·주기·속도)는 Alpha 테스트로 조정한다.
ENEMIES.boss = {
  texture: 'boss',
  name: '종말의 군주',
  hp: 4500, // 2026-11-14: 1500 → 4500
  speed: 55,
  damage: 20, // 몸에 닿았을 때 피해 (정한 값)
  xp: 0,
  radius: 30,
  feetOffset: 44,
  isBoss: true,
  immune: true, // 상태이상(발화·화상·약화·감속·감전)과 넉백에 걸리지 않는다
};

export const BOSS = {
  spawnDistance: 300, // 루미엔에게서 이 거리에 나타난다 (화면 안)
  introTime: 2500, // 등장 연출 시간 (이 동안은 공격하지 않음)
  // 일반 공격: 2초마다 붉고 검은 에너지볼 5개를 루미엔 쪽으로 부채꼴로 한꺼번에 (2026-11-14: 1개 → 4개, 2026-11-21: 4개 → 5개)
  // 개수는 홀수로: 가운데 공이 루미엔을 정확히 노린다. 짝수면 정면에 공이 없어 가만히 있어도 사이로 빠져나간다
  energyBall: { interval: 2000, count: 5, spread: 12, damage: 15, speed: 240, maxDistance: 900, radius: 9 },
  // 특수 공격: 8초마다 돌진 + 360도 검기 18개 (2026-11-14: 부채꼴 검기 3개에서 변경)
  // 1초 동안 멈춰서 붉은 경고(돌진 경로와 도착 지점)를 보여준 뒤, 그 지점까지 빠르게 돌진하고, 도착하면 사방으로 검기 18개
  special: {
    interval: 8000,
    warnTime: 1000,
    dashSpeed: 1000, // 돌진 속도 (초당 px) (2026-11-14: 650 → 1000)
    dashMaxDistance: 380, // 한 번에 돌진하는 최대 거리
    burstCount: 18, // 360도로 날리는 검기 수 (20°마다 1개)
    damage: 25,
    speed: 360,
    maxDistance: 700,
    radius: 12,
  },
};

// 게임 시간 (GDD 2장)
export const TIMELINE = {
  bossTime: 360, // 6:00 보스 등장 → 일반 몬스터 생성 중단 (보스는 A8에서 추가)
};

// 마법진 (GDD 8장)
export const MAGIC_CIRCLE = {
  firstAt: 60, // 1:00에 처음 나타나고
  interval: 60, // 그 뒤 60초마다 (1:00, 2:00, 3:00, 4:00, 5:00 → 6:00 보스전에는 안 나옴)
  lifetime: 20000, // 20초 동안 유지 (그 안에 못 채우면 사라짐)
  radius: 80,
  holdTime: 5000, // 안에서 총 5초 버티면 성공 (나가면 진행도가 멈추고, 다시 들어가면 이어서)
  damageMultiplier: 2, // 안에 있는 동안 받는 피해 2배
  spawnDistance: { min: 180, max: 320 }, // 루미엔에게서 이 거리 사이에 나타난다
};

// 몬스터 생성 (GDD 5장)
export const SPAWN = {
  // 시간대별 생성 속도. from = 시작 시각(초)
  schedule: [
    { from: 0, interval: 2000, count: 1 }, // 0:00 ~ 2:00  2초마다 1마리
    { from: 120, interval: 1000, count: 1 }, // 2:00 ~ 4:00  1초마다 1마리
    { from: 240, interval: 1000, count: 2 }, // 4:00 ~ 6:00  1초마다 2마리
  ],
  // 나오는 몬스터 종류. from 시각이 지난 종류 중에서 weight(비중)에 따라 무작위로 고른다.
  // 예) 4:00 이후에는 슬라임 3 : 박쥐 2 : 도마뱀 1.5 : 기사 1 비율 (Alpha 테스트로 조정)
  types: [
    { key: 'slime', from: 0, weight: 3 },
    { key: 'bat', from: 50, weight: 2 }, // 0:50부터
    { key: 'lizard', from: 180, weight: 1.5 }, // 3:00부터
    { key: 'knight', from: 240, weight: 1 }, // 4:00부터
  ],
  maxEnemies: 150, // 동시에 존재할 수 있는 최대 수
  offscreenMargin: 60, // 화면 밖 몇 px 지점에서 생성할지
  recycleDistance: 1100, // 플레이어에게서 이만큼 멀어진 몬스터는 반대편 화면 밖으로 옮긴다
  avoidTime: 450, // 장애물에 부딪힌 뒤 옆으로 돌아가는 시간 (ms)
  avoidAngle: 70, // 돌아갈 때 꺾는 각도
};

// 경험치 (GDD 7장)
export const XP = {
  pickupRadius: 30, // 루미엔과 이 거리 안이면 보석을 자동으로 줍는다
  // 보석 자석 (2026-11-21 정한 값): 이 거리 안에 들어온 보석은 루미엔 쪽으로 빨려온다.
  // 한 번 끌려오기 시작하면 루미엔이 멀어져도 끝까지 따라온다.
  magnet: {
    radius: 100, // 빨려오기 시작하는 거리 (px)
    startSpeed: 120, // 처음 속도 (초당 px)
    acceleration: 1400, // 1초마다 이만큼 빨라짐 (초당 px)
    maxSpeed: 600, // 최고 속도 (초당 px). 루미엔(180)보다 충분히 빨라야 따라잡는다
  },
  firstLevel: 25, // Lv.1 → Lv.2에 필요한 경험치
  perLevel: 10, // 레벨이 오를 때마다 필요한 경험치가 이만큼 늘어난다 (25, 35, 45, ...)
  maxGems: 400, // 바닥에 동시에 있을 수 있는 보석 수. 넘치면 기존 보석에 경험치를 합친다
};

// 레벨업 강화 카드 (GDD 7장). 무기 획득·강화 카드는 Alpha(A1~A4)에서 추가한다.
export const UPGRADES = {
  choices: 3, // 한 번에 보여줄 카드 수
  maxHp: { amount: 20, heal: 40 }, // 최대 체력 +20, 체력 40 회복 (2026-11-14: 회복량 20 → 40)
  speed: { percent: 10 }, // 이동 속도 +10% (기본 속도 기준으로 더해짐)
  // 패시브 카드 (2026-11-21 정한 값)
  attack: { percent: 50, maxLevel: 3 }, // 공격력 +50%씩, 최대 3번 (피해 ×1.5 → ×2.0 → ×2.5). 모든 무기·화상·화염 폭풍
  cooldown: { percent: 10, maxLevel: 5 }, // 무기 쿨타임 -10%씩, 최대 5번 (최대 -50%). 화염 폭풍(SPACE)은 제외
  heal: { amount: 30 }, // 고를 카드가 3장보다 적을 때 채워 넣는 카드
};

// 루미엔 고유 능력: 화염 폭풍 (GDD 3장, 스페이스바)
export const FIRE_STORM = {
  radius: 120, // 루미엔 주변 120px
  damage: 20,
  knockback: 100, // 밀어내는 거리 (px)
  knockbackTime: 200, // 밀려나는 데 걸리는 시간 (ms)
  burnTime: 2000, // 화상 지속 시간 (ms)
  burnDps: 5, // 화상: 초당 피해
  cooldown: 15000, // 재사용 대기시간 15초
};

// 무기 (GDD 4장). 모든 무기는 Lv1(획득)~Lv5(최종 강화).
// levels[i] = Lv(i+1)일 때의 능력치. text = 그 레벨로 올릴 때 강화 카드에 적히는 설명
export const WEAPONS = {
  fireball: {
    name: '푸른 파이어볼',
    icon: 'icon-fireball',
    iconMax: 'icon-fireball-purple', // Lv5 아이콘
    damage: 10, // 슬라임(체력 40)은 4번 맞으면 쓰러진다
    cooldown: 800, // 0.8초마다 발사
    speed: 420, // 투사체 속도 (초당 px)
    targetRange: 700, // 이 거리 안의 몬스터를 가까운 순서로 노린다
    maxDistance: 800, // 이만큼 날아가면 사라진다
    radius: 6, // 충돌 원 반지름
    spreadAngle: 12, // 노릴 몬스터가 투사체보다 적으면 남는 투사체를 이 각도만큼 벌려 쏜다
    burn: { time: 2000, dps: 5 }, // Lv5 발화: 2초 동안 1초마다 5 피해
    levels: [
      { projectiles: 1, text: ['기본 공격력 10'] },
      { projectiles: 2, text: ['투사체 +1 (총 2발)'] },
      { projectiles: 3, text: ['투사체 +1 (총 3발)'] },
      { projectiles: 4, text: ['투사체 +1 (총 4발)'] },
      {
        projectiles: 5,
        burn: true,
        purple: true,
        text: ['투사체 +1 (총 5발)', '★ 최종: 맞은 적 발화', '파이어볼이 보라색으로'],
      },
    ],
  },

  // 루나 슬래셔: 레벨업 카드로 얻는다. 루미엔 주변을 원형으로 베고, 바깥쪽으로 검기를 날린다.
  slasher: {
    name: '루나 슬래셔',
    icon: 'icon-slasher',
    iconMax: 'icon-slasher-purple', // Lv5 아이콘
    acquireText: ['푸른 검으로 주변을 원형으로 베기', '공격력 20 · 12초마다 · 범위 60px', '검기 1개 발사'],
    damage: 20, // 원형 베기 피해
    cooldown: 12000, // 12초마다 (6초 → 사용자 요청으로 2배)
    range: 60, // 루미엔으로부터 60px (기획서 30px → 사용자 요청으로 2배). 몬스터 몸이 이 원에 닿으면 맞는다
    swingTime: 300, // 한 바퀴 베는 연출 시간 (ms)
    // 검기: 기획서에 수치가 없어서 정한 값 (Alpha 테스트로 조정)
    wave: { damage: 15, speed: 360, maxDistance: 420, radius: 10 },
    waveInterval: 150, // 검기를 한꺼번에 쏘지 않고 0.15초 간격으로 하나씩 날린다
    waveSpread: 15, // 검기끼리 벌어지는 각도. 보고 있는 방향으로 부채꼴로 퍼진다 (10개면 -67.5°~+67.5°)
    weakenRatio: 0.5, // Lv5: 베인 적의 공격력 50% (검기에 맞은 적은 해당 없음)
    levels: [
      { waves: 1, text: ['검기 1개'] },
      { waves: 2, text: ['검기 +1 (총 2개)'] },
      { waves: 3, text: ['검기 +1 (총 3개)'] },
      { waves: 4, text: ['검기 +1 (총 4개)'] },
      {
        waves: 10, // 사용자 요청으로 5 → 10 (Lv4보다 6개 많음)
        weaken: true,
        purple: true,
        text: ['검기 +6 (총 10개)', '★ 최종: 베인 적 공격력 50%', '루나 슬래셔가 보라색으로'],
      },
    ],
  },

  // 수호자: 레벨업 카드로 얻는다. 루미엔 주변을 도는 수리검이 닿은 몬스터에게 피해를 주고 바깥으로 밀어낸다.
  guardian: {
    name: '수호자',
    icon: 'icon-guardian',
    iconMax: 'icon-guardian-red', // Lv5 아이콘
    acquireText: ['루미엔 주변을 도는 수리검 2개', '공격력 10 · 15초마다 5초 동안', '닿은 적을 바깥으로 밀어냄'],
    damage: 10,
    cycle: 15000, // 15초마다
    duration: 5000, // 5초 동안 돈다
    // 아래는 기획서에 수치가 없어서 정한 값 (Alpha 테스트로 조정)
    orbitRadius: 70, // 루미엔 중심에서 수리검까지 거리
    orbitSpeed: 4, // 회전 속도 (초당 라디안, 약 1.6초에 한 바퀴)
    hitRadius: 15, // 수리검 충돌 원 반지름 (그림을 1.5배 키우면서 10 → 15)
    hitCooldown: 300, // 같은 몬스터는 0.3초 안에 다시 맞지 않는다
    knockback: { distance: 40, time: 120 }, // 바깥으로 밀어내는 거리와 시간
    slowRatio: 0.7, // Lv5: 맞은 적 이동 속도 70% (= 30% 감소)
    levels: [
      { count: 2, text: ['수리검 2개'] },
      { count: 3, text: ['수리검 +1 (총 3개)'] },
      { count: 4, text: ['수리검 +1 (총 4개)'] },
      { count: 5, text: ['수리검 +1 (총 5개)'] },
      {
        count: 6,
        slow: true,
        red: true,
        text: ['수리검 +1 (총 6개)', '★ 최종: 맞은 적 속도 30% 감소', '수호자가 붉게'],
      },
    ],
  },

  // 썬더볼트: 레벨업 카드로 얻는다. 8초마다 화면 안의 무작위 몬스터에게 번개가 떨어진다.
  thunder: {
    name: '썬더볼트',
    icon: 'icon-thunder',
    iconMax: 'icon-thunder-blue', // Lv5 아이콘
    acquireText: ['하늘에서 노란 번개가 떨어짐', '공격력 25 · 8초마다 무작위 적', '맞은 적 6초 감전 (못 움직임)'],
    damage: 25,
    cooldown: 8000, // 8초마다
    stunTime: 6000, // 감전: 6초 동안 움직이지 못한다 (2026-11-14: 3초 → 6초)
    strikeMargin: 40, // 화면 가장자리에서 이만큼 안쪽에 있는 몬스터만 노린다 (보이는 적에게 떨어지게)
    levels: [
      { bolts: 1, text: ['번개 1개'] },
      { bolts: 2, text: ['번개 +1 (총 2개)'] },
      { bolts: 3, text: ['번개 +1 (총 3개)'] },
      { bolts: 4, text: ['번개 +1 (총 4개)'] },
      { bolts: 5, blue: true, text: ['번개 +1 (총 5개)', '★ 최종: 번개가 파란색으로'] },
    ],
  },
};

// 그림 앞뒤 순서 (숫자가 클수록 위에 그려짐). y좌표 정렬은 0~수만 범위를 쓴다.
export const DEPTH = {
  floor: -100000,
  floorDecor: -90000,
  effects: 500000, // 투사체·마법 효과는 캐릭터와 나무 위에 그린다
  ui: 1000000,
};
