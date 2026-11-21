// itch.io용 스크린샷·커버 자동 촬영 (개발 서버 전용, Release 단계)
//
// 쓰는 법: npm run dev로 켠 게임의 브라우저 콘솔에서
//   await __release.all()
// 을 실행하면 survival/itch/ 폴더에 PNG가 저장된다. (저장은 vite.config.js의 save-capture가 맡는다)
//   screenshot-1-title.png ~ screenshot-6-victory.png (1280×720), cover.png (630×500)
// AI 이미지를 넣은 뒤 다시 실행하면 새 그림으로 다시 찍힌다.
//
// 게임을 실제 플레이 대신 코드로 진행시킨다: 시간 이동, 몬스터 생성, 무기 강화, 루미엔은 피해를 받지 않음.
import { TIMELINE } from '../config.js';
import { UPGRADE_LIST } from '../systems/Upgrades.js';

const FRAME = 1000 / 60;
let game = null;
let clock = 0;
let coverBase = null; // 커버 바탕으로 쓸 장면 (HUD 없는 몬스터 무리 장면)

export function installReleaseCapture(phaserGame) {
  game = phaserGame;
  window.__release = { all, title, early, swarm, levelUp, boss, victory, cover };
}


// 실제 시간이 frame 하나만큼 흐를 때까지 기다린다.
// setTimeout은 브라우저 창이 가려지면 1초에 한 번으로 느려지므로 시계를 직접 보며 기다린다.
function spinFrame() {
  const end = performance.now() + FRAME;
  while (performance.now() < end) {
    // 기다리는 중
  }
}

// 게임을 frames 프레임만큼 진행한다. 애니메이션(트윈)은 실제 시계를 쓰므로 프레임마다 실제로도 기다린다.
async function run(frames, each) {
  for (let i = 0; i < frames; i += 1) {
    if (each) each(i);
    clock += FRAME;
    game.step(clock, FRAME);
    spinFrame();
  }
  await Promise.resolve(); // setTimeout을 쓰지 않는다 (가려진 창에서는 아주 느려짐)
}

async function runUntil(check, maxFrames, each) {
  for (let i = 0; i < maxFrames && !check(); i += 1) await run(1, each);
}

const scene = (key) => game.scene.getScene(key);

// 지금 화면을 캔버스로 받아 온다.
function grab() {
  return new Promise((resolve) => {
    game.renderer.snapshot((image) => {
      const done = () => {
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        canvas.getContext('2d').drawImage(image, 0, 0);
        resolve(canvas);
      };
      if (image.complete) done();
      else image.onload = done;
    });
    clock += FRAME;
    game.step(clock, FRAME); // 다음 그리기가 끝날 때 찍힌다
  });
}

async function save(canvas, name) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  const res = await fetch(`/__save-capture?name=${name}`, { method: 'POST', body: blob });
  return `${name}.png ${canvas.width}×${canvas.height} → ${res.ok ? '저장' : '실패'}`;
}

function stopAll() {
  game.scene.getScenes(true).forEach((s) => game.scene.stop(s.sys.settings.key));
}

// 새 판을 시작하고, 촬영 중에는 루미엔이 다치지 않고 레벨업 화면이 뜨지 않게 한다.
async function newGame(seconds) {
  stopAll();
  game.scene.start('Game');
  await run(10);
  const s = scene('Game');
  s.player.takeDamage = () => false;
  s.openLevelUp = () => {
    s.experience.pendingLevelUps = 0;
    s.magicCircle.pendingRewards = 0;
  };
  s.elapsed = seconds * 1000;
  if (s.debugText) s.debugText.setVisible(false); // 개발용 정보는 찍히지 않게
  return s;
}

// 루미엔을 키보드 대신 움직인다. direction(frame) → { x, y } (길이 1 또는 0)
function steer(s, direction) {
  let frame = 0;
  s.controls.getMoveVector = () => direction(frame++);
}

function giveWeapons(s, levels) {
  Object.entries(levels).forEach(([key, level]) => {
    if (!s.weapons.has(key)) s.weapons.add(key);
    const weapon = s.weapons.get(key);
    while (weapon.level < level) weapon.levelUp();
  });
}

// hpScale: 촬영용으로 체력을 몇 배로 할지 (무기가 강한 장면에서 무리가 바로 사라지지 않게)
function spawnSome(s, count, hpScale = 1) {
  const before = new Set(s.spawner.group.getMatching('active', true));
  for (let i = 0; i < count; i += 1) s.spawner.spawn(s.spawner.pickType(s.elapsed / 1000));
  if (hpScale === 1) return;
  s.spawner.group.getMatching('active', true).forEach((enemy) => {
    if (!before.has(enemy)) enemy.hp *= hpScale;
  });
}

// 레벨 표시를 맞춘다 (경험치를 채우면 레벨업 대기가 쌓이므로 바로 지운다)
function setLevel(s, level) {
  while (s.experience.level < level) s.experience.add(s.experience.needed - s.experience.xp);
  s.experience.pendingLevelUps = 0;
}

async function withLoopPaused(work) {
  game.loop.sleep(); // 게임이 스스로 도는 것을 멈추고 여기서만 진행시킨다
  clock = performance.now();
  try {
    return await work();
  } finally {
    game.loop.wake();
  }
}

// ---------- 장면별 촬영 ----------

export function title() {
  return withLoopPaused(async () => {
    stopAll();
    game.scene.start('Menu');
    await run(90);
    return save(await grab(), 'screenshot-1-title');
  });
}

export function early() {
  return withLoopPaused(async () => {
    const s = await newGame(45);
    setLevel(s, 3);
    giveWeapons(s, { fireball: 2 });
    steer(s, (f) => (f < 120 ? { x: 1, y: 0 } : { x: 0, y: 0 })); // 오른쪽으로 걷다가 멈춤
    await run(330, (i) => {
      if (i % 15 === 0 && s.spawner.getActiveCount() < 45) spawnSome(s, 5, 2);
    });
    return save(await grab(), 'screenshot-2-early');
  });
}

export function swarm() {
  return withLoopPaused(async () => {
    const s = await newGame(260);
    setLevel(s, 17);
    giveWeapons(s, { fireball: 5, slasher: 4, guardian: 4, thunder: 3 });
    // 반지름 약 150px의 원을 그리며 달린다 → 몬스터 무리가 둘러싸며 따라오는 모습
    steer(s, (f) => {
      const a = f * 0.02;
      return { x: Math.cos(a), y: Math.sin(a) };
    });
    const keepCrowd = (i) => {
      if (i % 6 === 0 && s.spawner.getActiveCount() < 130) spawnSome(s, 10, 8);
    };
    await run(360, keepCrowd);
    // 수호자 수리검이 돌고 있을 때 찍는다
    const guardian = s.weapons.get('guardian');
    await runUntil(() => guardian.isActive && guardian.activeLeft < 4200, 900, keepCrowd);
    const shot = await save(await grab(), 'screenshot-3-swarm');
    // 커버 바탕: HUD를 숨기고 한 장 더
    scene('Hud').sys.setVisible(false);
    coverBase = await grab();
    scene('Hud').sys.setVisible(true);
    return shot;
  });
}

// 몬스터 무리 장면 위에 레벨업 카드 (공격력 증가 · 루나 슬래셔 강화 · 쿨타임 감소)
export function levelUp() {
  return withLoopPaused(async () => {
    const s = scene('Game');
    if (!s || !s.sys.isActive()) throw new Error('먼저 swarm()을 찍어야 해요');
    const card = (id) => UPGRADE_LIST.find((u) => u.id === id);
    const slasher = s.weapons.get('slasher');
    const slasherCard = {
      id: 'weapon-slasher',
      icon: slasher.icon,
      name: `${slasher.name} 강화`,
      describe: () => [`Lv.${slasher.level} → Lv.${slasher.level + 1}`, ...slasher.def.levels[slasher.level].text],
      canOffer: () => true,
      apply: () => slasher.levelUp(),
    };
    const cam = s.cameras.main;
    s.upgradeSource = 'level';
    s.scene.pause();
    s.scene.launch('LevelUp', {
      gameScene: s,
      options: [card('attack'), slasherCard, card('cooldown')],
      origin: { x: s.player.x - cam.scrollX, y: s.player.y - cam.scrollY },
      title: 'LEVEL UP!',
      color: 'gold',
    });
    await runUntil(() => scene('LevelUp').ready, 200);
    await run(20);
    return save(await grab(), 'screenshot-4-levelup');
  });
}

export function boss() {
  return withLoopPaused(async () => {
    const s = await newGame(TIMELINE.bossTime - 1);
    setLevel(s, 24);
    s.kills = 1342; // 실제 한 판을 끝낸 것처럼 (결과 화면에 1마리로 나오지 않게)
    giveWeapons(s, { fireball: 5, slasher: 5, guardian: 3, thunder: 4 });
    steer(s, () => ({ x: 0, y: 0 }));
    await runUntil(() => s.boss, 300);
    await run(200); // 등장 연출
    s.boss.hp = Math.round(s.boss.hp * 0.55); // 체력바가 깎인 모습
    const bc = s.bossController;
    bc.specialLeft = 60000; // 돌진 대신 에너지볼 장면
    const keepDistance = () => s.player.body.reset(s.boss.x - 250, s.boss.y + 40);
    const fired = bc.ballsFired;
    await runUntil(() => bc.ballsFired > fired, 300, keepDistance);
    await run(22, keepDistance); // 공이 퍼져 날아오는 중
    return save(await grab(), 'screenshot-5-boss');
  });
}

export function victory() {
  return withLoopPaused(async () => {
    const s = scene('Game');
    if (!s || !s.boss) throw new Error('먼저 boss()를 찍어야 해요');
    s.boss.hp = 1;
    await runUntil(() => game.scene.isActive('Result'), 900, () => {
      if (s.boss && s.boss.active) s.boss.hp = Math.min(s.boss.hp, 1);
    });
    await run(150); // 승리 연출
    return save(await grab(), 'screenshot-6-victory');
  });
}

// 커버 (630×500): 몬스터 무리 장면 가운데를 잘라 쓰고 위에 제목
export async function cover() {
  if (!coverBase) throw new Error('먼저 swarm()을 찍어야 해요');
  const W = 630;
  const H = 500;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  // 루미엔(화면 가운데)이 커버 가운데쯤 오게 잘라서 조금 확대
  const cropW = 760;
  const cropH = (cropW * H) / W;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(coverBase, (1280 - cropW) / 2, (720 - cropH) / 2 - 40, cropW, cropH, 0, 0, W, H);

  // 위쪽을 어둡게 (제목이 잘 보이게) + 가장자리 어둡게
  const top = ctx.createLinearGradient(0, 0, 0, H * 0.5);
  top.addColorStop(0, 'rgba(13, 11, 26, 0.92)');
  top.addColorStop(1, 'rgba(13, 11, 26, 0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, W, H * 0.5);
  const edge = ctx.createRadialGradient(W / 2, H * 0.6, H * 0.35, W / 2, H * 0.6, H * 0.85);
  edge.addColorStop(0, 'rgba(13, 11, 26, 0)');
  edge.addColorStop(1, 'rgba(13, 11, 26, 0.75)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, W, H);

  // 제목: 시작 화면 로고와 같은 모양 (은빛 글자 + 푸른 빛)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'italic bold 96px Georgia, "Times New Roman", serif';
  ctx.shadowColor = '#5ab4ff';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#e6e9f5';
  ctx.fillText('Survival', W / 2, 92);
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#3a4a7a';
  ctx.strokeText('Survival', W / 2, 92);
  ctx.fillText('Survival', W / 2, 92);

  ctx.font = 'bold 20px "Noto Sans KR", "Malgun Gothic", sans-serif';
  ctx.fillStyle = '#c9c3ff';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
  ctx.shadowBlur = 6;
  ctx.fillText('마지막 마법사 루미엔의 생존기', W / 2, 160);
  ctx.shadowBlur = 0;
  return save(canvas, 'cover');
}

// 전부 차례로 (약 40초)
export async function all() {
  const results = [];
  results.push(await title());
  results.push(await early());
  results.push(await swarm());
  results.push(await cover());
  results.push(await levelUp());
  results.push(await boss());
  results.push(await victory());
  await withLoopPaused(async () => {
    stopAll();
    game.scene.start('Menu');
    await run(5);
  });
  return results;
}
