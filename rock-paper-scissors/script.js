/* =========================================================
   가위바위보 배틀 - script.js
   모든 코드는 즉시 실행 함수 안에 있어서 전역 변수를 만들지 않습니다.
   (다른 게임과 같은 사이트에 있어도 충돌하지 않아요)
   ========================================================= */
(function () {
  'use strict';

  const root = document.getElementById('rpsb-root');
  if (!root) return;

  /* ---------- 게임 규칙 ---------- */
  const STORAGE_KEY = 'rpsBattle_v1_profile';
  const RULES = {
    maxHp: 20,
    attack: 3,
    maxItems: 5,
    itemEvery: 2,      // 몇 라운드마다 아이템을 받는지
    healAmount: 3,
    dodgeChance: 0.3,  // 방어형 마법사 회피 확률
    critChance: 0.5,   // 공격형 마법사 2배 확률
    regen: 1,          // 회복형 마법사 공격 시 회복량
  };
  const TIMING = 1; // 연출 속도 배율 (작을수록 빨라짐)

  const HANDS = {
    scissors: { name: '가위', emoji: '✌️', beats: 'paper' },
    rock: { name: '바위', emoji: '✊', beats: 'scissors' },
    paper: { name: '보', emoji: '🖐️', beats: 'rock' },
  };
  const HAND_KEYS = Object.keys(HANDS);

  const ITEMS = {
    heal: {
      name: '회복 물약', nameObj: '회복 물약을', short: 'HP +3', emoji: '🧪',
      desc: 'HP를 3 회복해요. (최대 20)', enemyDesc: '상대의 HP가 3 회복돼요.',
    },
    power: {
      name: '힘의 부적', nameObj: '힘의 부적을', short: '공격 2배', emoji: '⚔️',
      desc: '이번 라운드에 이기면 공격력이 2배가 돼요.', enemyDesc: '이번 라운드에 상대가 이기면 공격력이 2배!',
    },
    lucky: {
      name: '행운의 클로버', nameObj: '행운의 클로버를', short: '비기면 승', emoji: '🍀',
      desc: '다음에 비기면 내가 이긴 것으로 처리돼요. (비길 때까지 유지)', enemyDesc: '이제 비기면 상대가 이긴 것으로 처리돼요!',
    },
  };
  const ITEM_KEYS = Object.keys(ITEMS);

  const WIZARDS = {
    healer: {
      name: '회복형 마법사', icon: '🌿',
      ability: '공격할 때마다 HP를 1 회복해요.',
      colors: { H: '#3fa34d', h: '#1f5e33', R: '#4cae5a', r: '#2f7a3f', O: '#9dffb0' },
    },
    guardian: {
      name: '방어형 마법사', icon: '🛡️',
      ability: '30% 확률로 공격을 피해요.',
      colors: { H: '#3b6fd1', h: '#22407f', R: '#4a7fe0', r: '#2c4f9a', O: '#9ee8ff' },
    },
    striker: {
      name: '공격형 마법사', icon: '🔥',
      ability: '50% 확률로 공격력이 2배가 돼요.',
      colors: { H: '#d13b3b', h: '#6e1a24', R: '#d84a3a', r: '#8f2626', O: '#ffb347' },
    },
  };
  const WIZARD_KEYS = Object.keys(WIZARDS);

  /* ---------- 픽셀 아트 (21 x 27 마법사) ---------- */
  const SPRITE = [
    '..........DD.........',
    '.........DHHD........',
    '........DHHHD........',
    '........DHHHHD.......',
    '.......DHHHHHD.......',
    '.......DHHHHHHD......',
    '......DHHHHHHHD......',
    '......DHHHHHHHHD.....',
    '....DDhhhhhhhhhhDD...',
    '...DHHHHHHHHHHHHHHD..',
    '....DDDDDDDDDDDDDD...',
    '......DSSSSSSSSD.....',
    '......DSSSSSSSSD.....',
    '......DSEESSEESD.....',
    '......DSEESSEESD.....',
    '......DsSSSSSSsD.....',
    '......DWSSssSSWD..OOO',
    '.....DWWWWWWWWWWD.OoO',
    '....DRRWWWWWWWWRRDOOO',
    '...DRRRRWWWWWWRRRRDK.',
    '...DRRRRRWWWWRRRRSSK.',
    '...DRRRRRRTTRRRRRSSK.',
    '...DRRRRRRTTRRRRRDDK.',
    '..DRRRRRRRTTRRRRRRDK.',
    '..DrrrrrrrTTrrrrrrDK.',
    '..DrrrrrrrTTrrrrrrDK.',
    '.DDDDDDDDDDDDDDDDDDK.',
  ];
  const SPRITE_W = 21;
  const SPRITE_H = SPRITE.length;
  const BASE_COLORS = { D: '#1a1423', S: '#f2c9a0', s: '#d29a6e', E: '#1a1423', W: '#ece6da', T: '#f5d04b', K: '#8a5a2b', o: '#ffffff' };
  const EYE_SPOTS = [{ x: 7, y: 12 }, { x: 11, y: 12 }]; // 눈 위치 (빙글빙글 눈이 덮을 4x4 칸)

  function drawSprite(canvas, wizKey) {
    const pal = Object.assign({}, BASE_COLORS, WIZARDS[wizKey].colors);
    canvas.width = SPRITE_W;
    canvas.height = SPRITE_H;
    const ctx = canvas.getContext('2d');
    SPRITE.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const c = row[x];
        if (c === '.') continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    });
  }

  // 기절했을 때 빙글빙글 도는 눈 (흰자 위에 소용돌이)
  function drawSpiral(canvas) {
    const size = 10;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    disc(ctx, 5, 5, 4, '#ffffff');
    ctx.fillStyle = BASE_COLORS.D;
    for (let a = 0; a < Math.PI * 4; a += 0.04) {
      const r = (a / (Math.PI * 4)) * 4.2;
      ctx.fillRect(Math.floor(5 + r * Math.cos(a)), Math.floor(5 + r * Math.sin(a)), 1, 1);
    }
  }

  function buildActor(wizKey) {
    const actor = el('div', 'rpsb-actor');
    const bob = el('div', 'rpsb-actor__bob');
    const flip = el('div', 'rpsb-actor__flip');
    const sprite = el('canvas', 'rpsb-actor__sprite');
    drawSprite(sprite, wizKey);
    flip.appendChild(sprite);
    EYE_SPOTS.forEach((p) => {
      const eye = el('canvas', 'rpsb-actor__eye');
      drawSpiral(eye);
      eye.style.left = (p.x / SPRITE_W) * 100 + '%';
      eye.style.top = (p.y / SPRITE_H) * 100 + '%';
      eye.style.width = (4 / SPRITE_W) * 100 + '%';
      eye.style.height = (4 / SPRITE_H) * 100 + '%';
      flip.appendChild(eye);
    });
    const stars = el('div', 'rpsb-actor__stars');
    for (let i = 0; i < 3; i++) stars.appendChild(el('span', null, '★'));
    flip.appendChild(stars);
    bob.appendChild(flip);
    actor.appendChild(bob);
    return actor;
  }

  /* ---------- 픽셀 숲 배경 ---------- */
  function drawForest(canvas) {
    const W = 256;
    const H = 144;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    let seed = 20261101;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const rect = (x, y, w, h, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };

    // 하늘 (픽셀 디더링 띠)
    const sky = ['#101a33', '#15254a', '#1b3358', '#214462', '#285868', '#2f6b6c', '#367c6c'];
    const band = 12;
    rect(0, 0, W, H, sky[sky.length - 1]);
    sky.forEach((c, i) => {
      rect(0, i * band, W, band, c);
      if (i > 0) for (let x = i % 2; x < W; x += 2) rect(x, i * band - 1, 1, 1, c);
    });

    // 별과 달
    for (let i = 0; i < 45; i++) rect(rnd() * W, rnd() * 50, 1, 1, rnd() > 0.6 ? '#ffffff' : '#9fb6e8');
    disc(ctx, 206, 24, 10, '#f6efc3');
    disc(ctx, 202, 21, 2, '#e2d79c');
    disc(ctx, 210, 28, 3, '#e2d79c');
    disc(ctx, 211, 18, 1, '#e2d79c');

    // 먼 숲
    for (let x = -6; x < W + 8; x += 7) pine(ctx, x + rnd() * 3, 98, 22 + rnd() * 16, '#1a4446', '#163a3d', false);
    rect(0, 97, W, 20, '#1a4446');

    // 가까운 숲
    for (let x = -10; x < W + 12; x += 15) pine(ctx, x + rnd() * 6, 110, 36 + rnd() * 18, '#22604a', '#1b4d3c', true);

    // 풀밭
    rect(0, 108, W, H - 108, '#3d8a3c');
    rect(0, 108, W, 2, '#6cc24a');
    for (let x = 0; x < W; x += 3) if (rnd() > 0.4) rect(x, 106 + Math.floor(rnd() * 2), 1, 2, '#6cc24a');
    rect(0, 126, W, H - 126, '#357a35');
    for (let i = 0; i < 140; i++) rect(rnd() * W, 111 + rnd() * 33, 2, 1, rnd() > 0.5 ? '#2f6e30' : '#4f9c45');

    // 꽃
    const flowers = ['#ff8fb1', '#ffe066', '#9ad7ff', '#ffffff'];
    for (let i = 0; i < 28; i++) {
      const x = rnd() * W;
      const y = 113 + rnd() * 28;
      rect(x, y + 2, 1, 2, '#2f6e30');
      rect(x - 1, y, 3, 2, flowers[Math.floor(rnd() * flowers.length)]);
    }

    // 버섯
    mushroom(ctx, 36, 122);
    mushroom(ctx, 226, 130);
    mushroom(ctx, 140, 136);

    // 화면 양옆의 큰 나무
    rect(0, 30, 12, 82, '#2b1f17');
    disc(ctx, 4, 26, 24, '#143628');
    disc(ctx, 22, 8, 18, '#173d30');
    rect(W - 12, 34, 12, 78, '#2b1f17');
    disc(ctx, W - 4, 28, 24, '#143628');
    disc(ctx, W - 24, 6, 18, '#173d30');
  }

  function disc(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt(r * r - y * y));
      ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1);
    }
  }

  function pine(ctx, cx, baseY, h, color, shade, trunk) {
    cx = Math.round(cx);
    h = Math.round(h);
    const top = baseY - h;
    const trunkH = trunk ? 4 : 0;
    if (trunk) {
      ctx.fillStyle = '#3a2a1f';
      ctx.fillRect(cx - 1, baseY - 5, 3, 5);
    }
    const tierH = h / 3;
    for (let y = 0; y < h - trunkH; y++) {
      const tier = Math.floor(y / tierH);
      const w = Math.floor((y - tier * tierH) * 0.55 + tier * 2.2) + 1;
      ctx.fillStyle = color;
      ctx.fillRect(cx - w, top + y, w + 1, 1);
      ctx.fillStyle = shade;
      ctx.fillRect(cx + 1, top + y, w, 1);
    }
  }

  function mushroom(ctx, x, y) {
    ctx.fillStyle = '#efe4cf';
    ctx.fillRect(x - 1, y, 3, 4);
    ctx.fillStyle = '#d8423a';
    ctx.fillRect(x - 3, y - 2, 7, 2);
    ctx.fillRect(x - 2, y - 3, 5, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 2, y - 2, 1, 1);
    ctx.fillRect(x + 1, y - 3, 1, 1);
  }

  function addFireflies(container, count) {
    for (let i = 0; i < count; i++) {
      const f = el('span', 'rpsb-firefly');
      f.style.left = 4 + Math.random() * 92 + '%';
      f.style.top = 30 + Math.random() * 55 + '%';
      f.style.animationDelay = -Math.random() * 6 + 's';
      f.style.animationDuration = 4 + Math.random() * 4 + 's';
      container.appendChild(f);
    }
  }

  /* ---------- 도우미 ---------- */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const $$ = (sel) => Array.from(root.querySelectorAll(sel));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const chance = (p) => Math.random() < p;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms * TIMING));
  const other = (side) => (side === 'player' ? 'enemy' : 'player');

  // 화면을 떠나거나 다시 시작하면 진행 중이던 연출을 멈추기 위한 표식
  const ABORT = { aborted: true };
  let runToken = 0;
  async function step(ms) {
    const token = runToken;
    await sleep(ms);
    if (token !== runToken) throw ABORT;
  }
  function run(task) {
    task().catch((err) => {
      if (err !== ABORT) console.error(err);
    });
  }

  function flashClass(target, cls, ms) {
    target.classList.remove(cls);
    void target.offsetWidth;
    target.classList.add(cls);
    setTimeout(() => target.classList.remove(cls), ms);
  }

  /* ---------- DOM 참조 ---------- */
  const refs = {};
  $$('[data-ref]').forEach((node) => {
    refs[node.dataset.ref] = node;
  });
  const handButtons = $$('[data-action="hand"]');
  const fighterEls = {
    player: root.querySelector('[data-fighter="player"]'),
    enemy: root.querySelector('[data-fighter="enemy"]'),
  };
  const panels = {
    player: root.querySelector('[data-panel="player"]'),
    enemy: root.querySelector('[data-panel="enemy"]'),
  };

  /* ---------- 레벨 / 경험치 저장 ---------- */
  function loadProfile() {
    const fresh = { level: 1, exp: 0, wins: 0, losses: 0 };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Number.isFinite(saved.level) && Number.isFinite(saved.exp)) {
        return {
          level: Math.max(1, Math.floor(saved.level)),
          exp: Math.max(0, Math.floor(saved.exp)),
          wins: Math.max(0, Math.floor(saved.wins) || 0),
          losses: Math.max(0, Math.floor(saved.losses) || 0),
        };
      }
    } catch (e) {
      /* 저장소를 못 쓰는 환경이면 새 기록으로 시작 */
    }
    return fresh;
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      /* 저장 실패해도 게임은 계속 */
    }
  }

  const expNeed = (level) => 50 + (level - 1) * 25;

  function addExp(amount) {
    profile.exp += amount;
    let levelUps = 0;
    while (profile.exp >= expNeed(profile.level)) {
      profile.exp -= expNeed(profile.level);
      profile.level++;
      levelUps++;
    }
    saveProfile();
    return levelUps;
  }

  function renderProfile() {
    refs.level.textContent = profile.level;
    refs.expText.textContent = `${profile.exp} / ${expNeed(profile.level)} EXP`;
    refs.expFill.style.width = (profile.exp / expNeed(profile.level)) * 100 + '%';
    refs.record.textContent = `${profile.wins}승 ${profile.losses}패`;
  }

  let profile = loadProfile();

  /* ---------- 화면 전환 ---------- */
  function showScreen(name) {
    $$('.rpsb-screen').forEach((s) => s.classList.toggle('rpsb-is-active', s.dataset.screen === name));
  }

  function goTitle() {
    runToken++;
    hideBanner();
    renderProfile();
    showScreen('title');
  }

  let toastTimer = 0;
  function toast(text) {
    refs.toast.textContent = text;
    refs.toast.classList.add('rpsb-is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => refs.toast.classList.remove('rpsb-is-shown'), 2600);
  }

  function exitGame() {
    const url = root.dataset.archiveUrl;
    if (url) {
      window.location.href = url;
    } else if (document.referrer && document.referrer.split('#')[0] !== window.location.href.split('#')[0] && window.history.length > 1) {
      window.history.back();
    } else {
      toast('아직 연결된 게임 목록이 없어요! (아카이브 사이트에 합치면 목록으로 돌아가요)');
    }
  }

  /* ---------- 전투 상태 ---------- */
  let state = null;

  function makeFighter(side, wizard) {
    return { side, wizard, hp: RULES.maxHp, items: [], power: false, lucky: false, hand: null };
  }

  function startBattle(playerWiz) {
    runToken++;
    const enemyWiz = pick(WIZARD_KEYS);
    state = {
      round: 1,
      busy: true,
      over: false,
      selected: null,
      player: makeFighter('player', playerWiz),
      enemy: makeFighter('enemy', enemyWiz),
    };

    refs.result.hidden = true;
    refs.result.classList.remove('rpsb-is-win', 'rpsb-is-lose');
    refs.fx.innerHTML = '';
    refs.stage.classList.remove('rpsb-is-defeat', 'rpsb-is-shaking');
    refs.world.style.transform = '';
    refs.world.style.transformOrigin = '';
    refs.round.textContent = state.round;
    hideBanner();

    ['player', 'enemy'].forEach((side) => {
      setupFighter(side);
      buildPanel(side);
      updateHp(side, true);
      renderStatus(side);
    });
    renderBag();
    setControls(false);
    showScreen('battle');
    run(intro);
  }

  function setupFighter(side) {
    const f = fighterEls[side];
    f.className = `rpsb-fighter rpsb-fighter--${side}`;
    f.innerHTML = '';
    f.appendChild(el('div', 'rpsb-bubble'));
    f.appendChild(buildActor(state[side].wizard));
  }

  function buildPanel(side) {
    const f = state[side];
    const w = WIZARDS[f.wizard];
    const p = panels[side];
    p.innerHTML = '';
    const head = el('div', 'rpsb-panel__head');
    head.append(el('span', 'rpsb-panel__tag', side === 'player' ? '나' : '상대'), el('span', 'rpsb-panel__name', `${w.icon} ${w.name}`));
    const ability = el('p', 'rpsb-panel__ability', w.ability);
    const hp = el('div', 'rpsb-hp');
    const bar = el('div', 'rpsb-hp__bar');
    bar.append(el('div', 'rpsb-hp__lag'), el('div', 'rpsb-hp__fill'));
    const num = el('span', 'rpsb-hp__num');
    hp.append(bar, num);
    const status = el('div', 'rpsb-panel__status');
    p.append(head, ability, hp, status);
    p.classList.remove('rpsb-is-hurt');
  }

  /* ---------- 화면 갱신 ---------- */
  const shownHp = { player: RULES.maxHp, enemy: RULES.maxHp };

  function updateHp(side, instant) {
    const f = state[side];
    const p = panels[side];
    const ratio = f.hp / RULES.maxHp;
    const fill = p.querySelector('.rpsb-hp__fill');
    const lag = p.querySelector('.rpsb-hp__lag');
    const hpBox = p.querySelector('.rpsb-hp');
    const num = p.querySelector('.rpsb-hp__num');
    if (instant) {
      fill.style.transition = 'none';
      lag.style.transition = 'none';
    }
    fill.style.width = ratio * 100 + '%';
    lag.style.width = ratio * 100 + '%';
    if (instant) {
      void fill.offsetWidth;
      fill.style.transition = '';
      lag.style.transition = '';
    }
    hpBox.classList.toggle('rpsb-hp--mid', ratio <= 0.5 && ratio > 0.25);
    hpBox.classList.toggle('rpsb-hp--low', ratio <= 0.25);
    tweenNumber(side, num, instant ? f.hp : shownHp[side], f.hp);
  }

  function tweenNumber(side, node, from, to) {
    const start = performance.now();
    const dur = 350 * TIMING;
    const draw = (v) => {
      node.innerHTML = `<b>${v}</b> / ${RULES.maxHp}`;
    };
    shownHp[side] = to;
    if (from === to) return draw(to);
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      draw(Math.round(from + (to - from) * t));
      if (t < 1 && shownHp[side] === to) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    // 탭이 가려져 있어도 마지막 숫자는 꼭 맞게 표시
    setTimeout(() => {
      if (shownHp[side] === to) draw(to);
    }, dur + 50);
  }

  function renderStatus(side) {
    const f = state[side];
    const box = panels[side].querySelector('.rpsb-panel__status');
    box.innerHTML = '';
    if (f.power) box.appendChild(el('span', 'rpsb-chip rpsb-chip--power', '⚔️ 공격 2배'));
    if (f.lucky) box.appendChild(el('span', 'rpsb-chip rpsb-chip--lucky', '🍀 비기면 승리'));
    if (side === 'enemy') {
      const icons = f.items.map((k) => ITEMS[k].emoji).join('');
      const bag = el('span', 'rpsb-chip rpsb-chip--bag', `🎒 ${f.items.length}/${RULES.maxItems} ${icons}`);
      bag.title = '상대가 가진 아이템';
      box.appendChild(bag);
    }
  }

  function blockReason(f, key) {
    if (key === 'heal' && f.hp >= RULES.maxHp) return 'HP가 이미 가득 차 있어요.';
    if (key === 'lucky' && f.lucky) return '행운의 클로버 효과가 이미 켜져 있어요.';
    return null;
  }

  function renderBag() {
    const f = state.player;
    refs.slots.innerHTML = '';
    for (let i = 0; i < RULES.maxItems; i++) {
      const key = f.items[i];
      const slot = el('button', 'rpsb-slot');
      slot.type = 'button';
      if (!key) {
        slot.classList.add('rpsb-slot--empty');
        slot.disabled = true;
        slot.setAttribute('aria-label', '빈 칸');
      } else {
        const item = ITEMS[key];
        slot.dataset.action = 'item';
        slot.dataset.index = i;
        slot.title = `${item.name}: ${item.desc}`;
        slot.append(el('span', 'rpsb-slot__icon', item.emoji), el('span', 'rpsb-slot__label', item.short));
        if (blockReason(f, key)) slot.classList.add('rpsb-slot--blocked');
        if (state.selected === i) slot.classList.add('rpsb-is-selected');
        slot.disabled = state.busy;
      }
      refs.slots.appendChild(slot);
    }
    refs.bagCount.textContent = f.items.length;
    const left = RULES.itemEvery - ((state.round - 1) % RULES.itemEvery);
    refs.nextItem.textContent = left === 1 ? '· 이번 라운드 후 아이템 획득!' : `· ${left}라운드 후 아이템 획득`;
    refs.nextItem.classList.toggle('rpsb-is-soon', left === 1);
  }

  function setControls(enabled) {
    handButtons.forEach((b) => {
      b.disabled = !enabled;
    });
    renderBag();
  }

  function message(text) {
    refs.message.textContent = text;
  }

  function turnHint() {
    if (state.selected != null) {
      const item = ITEMS[state.player.items[state.selected]];
      return `${item.emoji} ${item.name} 선택! ${item.desc} 이제 낼 손을 고르세요.`;
    }
    if (state.player.items.length) return '아이템을 쓰려면 먼저 아이템을 누르고(선택), 가위·바위·보 중 하나를 내세요!';
    return '가위·바위·보 중 하나를 내세요!';
  }

  /* ---------- 연출 ---------- */
  function banner(text, kind) {
    const b = refs.banner;
    b.textContent = text;
    b.className = `rpsb-banner rpsb-banner--${kind}`;
    void b.offsetWidth;
    b.classList.add('rpsb-is-shown');
  }

  function hideBanner() {
    refs.banner.className = 'rpsb-banner';
  }

  function bubbleOf(side) {
    return fighterEls[side].querySelector('.rpsb-bubble');
  }

  function actorRect(side) {
    const world = refs.world.getBoundingClientRect();
    const r = fighterEls[side].getBoundingClientRect();
    return {
      cx: r.left - world.left + r.width / 2,
      cy: r.top - world.top + r.height * 0.5,
      top: r.top - world.top,
      w: r.width,
      h: r.height,
    };
  }

  const floatStack = { player: 0, enemy: 0 };
  function floatText(side, text, kind) {
    const r = actorRect(side);
    const node = el('div', `rpsb-float rpsb-float--${kind}`, text);
    const offset = floatStack[side]++ * 34;
    node.style.left = r.cx + 'px';
    node.style.top = Math.max(4, r.top - 34 - offset) + 'px';
    refs.fx.appendChild(node);
    setTimeout(() => {
      node.remove();
      floatStack[side] = Math.max(0, floatStack[side] - 1);
    }, 1150 * TIMING);
  }

  function spark(side, big) {
    const r = actorRect(side);
    const s = el('div', 'rpsb-spark');
    s.style.left = r.cx + 'px';
    s.style.top = r.cy + 'px';
    s.appendChild(el('div', 'rpsb-spark__ring'));
    const bits = big ? 12 : 8;
    for (let i = 0; i < bits; i++) {
      const bit = el('div', 'rpsb-spark__bit');
      bit.style.setProperty('--rpsb-a', (360 / bits) * i + Math.random() * 20 + 'deg');
      bit.style.setProperty('--rpsb-d', (big ? 80 : 55) + Math.random() * 20 + 'px');
      s.appendChild(bit);
    }
    refs.fx.appendChild(s);
    setTimeout(() => s.remove(), 500);
  }

  function projectile(side, hand, big) {
    const a = actorRect(side);
    const b = actorRect(other(side));
    const glow = WIZARDS[state[side].wizard].colors.O;
    const p = el('div', 'rpsb-projectile' + (big ? ' rpsb-projectile--big' : ''), HANDS[hand].emoji);
    p.style.setProperty('--rpsb-glow', glow);
    p.style.left = a.cx + 'px';
    p.style.top = a.cy + 'px';
    refs.fx.appendChild(p);

    const dx = b.cx - a.cx;
    const dy = b.cy - a.cy;
    const spin = side === 'player' ? 1 : -1;
    const anim = p.animate(
      [
        { transform: 'translate(-50%, -50%) translate(0, 0) scale(0.5) rotate(0deg)', opacity: 0 },
        { transform: `translate(-50%, -50%) translate(${dx * 0.15}px, ${dy * 0.15 - 30}px) scale(1) rotate(${spin * 60}deg)`, opacity: 1, offset: 0.15 },
        { transform: `translate(-50%, -50%) translate(${dx * 0.55}px, ${dy * 0.55 - 60}px) scale(1.15) rotate(${spin * 220}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(1) rotate(${spin * 400}deg)`, opacity: 1 },
      ],
      { duration: 520 * TIMING, easing: 'cubic-bezier(.45,.05,.75,.6)' }
    );

    const world = refs.world.getBoundingClientRect();
    const trail = setInterval(() => {
      const r = p.getBoundingClientRect();
      const t = el('div', 'rpsb-trail');
      t.style.setProperty('--rpsb-glow', glow);
      t.style.left = r.left - world.left + r.width / 2 + 'px';
      t.style.top = r.top - world.top + r.height / 2 + 'px';
      refs.fx.appendChild(t);
      setTimeout(() => t.remove(), 360);
    }, 35);

    // 탭이 잠깐 가려져서 애니메이션이 멈춰도 게임이 멈추지 않도록 시간으로도 끝냄
    return Promise.race([anim.finished, sleep(600)]).then(() => {
      clearInterval(trail);
      anim.cancel();
      p.remove();
    });
  }

  function zoomOn(side) {
    const stage = refs.stage.getBoundingClientRect();
    const r = actorRect(side);
    const scale = 1.75;
    const tx = stage.width / 2 - r.cx;
    const ty = (stage.height * 0.55 - r.cy) * 0.6;
    refs.world.style.transformOrigin = `${r.cx}px ${r.cy}px`;
    refs.world.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  }

  /* ---------- 라운드 진행 ---------- */
  async function intro() {
    const E = state.enemy;
    message(`상대는 ${WIZARDS[E.wizard].icon} ${WIZARDS[E.wizard].name}! (${WIZARDS[E.wizard].ability})`);
    banner('VS', 'vs');
    await step(1100);
    banner('ROUND 1', 'round');
    await step(800);
    hideBanner();
    beginTurn();
  }

  function beginTurn() {
    state.busy = false;
    state.selected = null;
    setControls(true);
    message(turnHint());
  }

  function judge(p, e) {
    if (p === e) return null;
    return HANDS[p].beats === e ? 'player' : 'enemy';
  }

  function enemyPickItem(E) {
    if (!E.items.length) return null;
    const usable = E.items.map((key, i) => ({ key, i })).filter((o) => !blockReason(E, o.key));
    if (!usable.length) return null;
    const heal = usable.find((o) => o.key === 'heal');
    let choice = null;
    if (heal && E.hp <= 8 && chance(0.7)) choice = heal;
    else if (chance(0.4)) choice = pick(usable);
    if (!choice) return null;
    E.items.splice(choice.i, 1);
    return choice.key;
  }

  async function playRound(playerHand) {
    state.busy = true;
    const P = state.player;
    const E = state.enemy;
    const playerItem = state.selected != null ? P.items.splice(state.selected, 1)[0] : null;
    state.selected = null;
    setControls(false);

    const enemyItem = enemyPickItem(E);
    P.hand = playerHand;
    E.hand = pick(HAND_KEYS); // 상대는 완전 무작위
    renderStatus('enemy');

    // 1) 가위! 바위! 보!
    message('가위! 바위! 보!');
    for (const word of ['가위!', '바위!', '보!']) {
      banner(word, 'chant');
      await step(240);
    }
    hideBanner();
    ['player', 'enemy'].forEach((side) => {
      const bubble = bubbleOf(side);
      bubble.textContent = HANDS[state[side].hand].emoji;
      bubble.classList.remove('rpsb-is-winner', 'rpsb-is-loser');
      bubble.classList.add('rpsb-is-shown');
    });
    await step(500);

    // 2) 아이템 사용
    if (playerItem) await useItem(P, playerItem);
    if (enemyItem) await useItem(E, enemyItem);

    // 3) 승패 판정 (+ 행운의 클로버)
    let winner = judge(P.hand, E.hand);
    let luckyWin = false;
    if (!winner && (P.lucky || E.lucky)) {
      if (P.lucky && E.lucky) {
        P.lucky = false;
        E.lucky = false;
        renderStatus('player');
        renderStatus('enemy');
        floatText('player', '🍀 상쇄!', 'info');
        floatText('enemy', '🍀 상쇄!', 'info');
        message('둘 다 행운의 클로버! 효과가 서로 상쇄됐어요.');
        await step(900);
      } else {
        winner = P.lucky ? 'player' : 'enemy';
        state[winner].lucky = false;
        luckyWin = true;
        renderStatus(winner);
        floatText(winner, '🍀 행운 발동!', 'info');
        message(`비겼지만 ${winner === 'player' ? '내' : '상대의'} 행운의 클로버 발동! ${winner === 'player' ? '내가' : '상대가'} 이긴 것으로 처리돼요.`);
        await step(900);
      }
    }

    if (winner) {
      bubbleOf(winner).classList.add('rpsb-is-winner');
      bubbleOf(other(winner)).classList.add('rpsb-is-loser');
      await attack(winner, luckyWin);
    } else {
      banner('무승부', 'draw');
      message(`둘 다 ${HANDS[P.hand].name}! 무승부예요.`);
      await step(850);
      hideBanner();
    }

    // 4) '공격력 2배'는 이번 라운드만
    P.power = false;
    E.power = false;
    renderStatus('player');
    renderStatus('enemy');
    bubbleOf('player').classList.remove('rpsb-is-shown');
    bubbleOf('enemy').classList.remove('rpsb-is-shown');

    if (P.hp <= 0 || E.hp <= 0) {
      await endGame(P.hp > 0 ? 'player' : 'enemy');
      return;
    }

    // 5) 아이템 획득 (2라운드마다)
    if (state.round % RULES.itemEvery === 0) await giveItems();

    state.round++;
    refs.round.textContent = state.round;
    beginTurn();
  }

  async function useItem(f, key) {
    const item = ITEMS[key];
    const side = f.side;
    flashClass(fighterEls[side], 'rpsb-is-casting', 600);
    floatText(side, `${item.emoji} ${item.name}!`, 'item');
    if (key === 'heal') {
      const before = f.hp;
      f.hp = Math.min(RULES.maxHp, f.hp + RULES.healAmount);
      updateHp(side);
      floatText(side, `+${f.hp - before}`, 'heal');
    } else if (key === 'power') {
      f.power = true;
    } else if (key === 'lucky') {
      f.lucky = true;
    }
    renderStatus(side);
    message(side === 'player'
      ? `내가 ${item.emoji} ${item.nameObj} 사용했어요! ${item.desc}`
      : `상대가 ${item.emoji} ${item.nameObj} 사용했어요! ${item.enemyDesc}`);
    await step(850);
  }

  async function attack(side, luckyWin) {
    const A = state[side];
    const D = state[other(side)];
    const crit = A.wizard === 'striker' && chance(RULES.critChance);
    const mult = 1 + (A.power ? 1 : 0) + (crit ? 1 : 0); // 둘 다 터지면 3배
    const dmg = RULES.attack * mult;

    if (side === 'player') {
      banner('WIN!', 'win');
      message(luckyWin ? '행운의 클로버로 승리! 공격!' : `내 ${HANDS[A.hand].name}가 상대의 ${HANDS[D.hand].name}를 이겼어요! 공격!`);
    } else {
      banner('LOSE', 'lose');
      message(luckyWin ? '상대의 행운의 클로버로 패배... 공격이 날아와요!' : `상대의 ${HANDS[A.hand].name}가 내 ${HANDS[D.hand].name}를 이겼어요... 공격이 날아와요!`);
    }
    await step(500);
    hideBanner();

    if (crit) {
      floatText(side, '🔥 공격력 2배 발동!', 'crit');
      await step(350);
    }

    flashClass(fighterEls[side], 'rpsb-is-attacking', 400);
    await step(120);
    await projectile(side, A.hand, mult > 1);

    const dodged = D.wizard === 'guardian' && chance(RULES.dodgeChance);
    if (dodged) {
      flashClass(fighterEls[D.side], 'rpsb-is-dodging', 550);
      floatText(D.side, '🛡️ 회피!', 'miss');
      message(`${D.side === 'player' ? '내' : '상대'} 방어형 마법사가 공격을 피했어요!`);
      await step(800);
    } else {
      D.hp = Math.max(0, D.hp - dmg);
      flashClass(fighterEls[D.side], 'rpsb-is-hit', 420);
      flashClass(panels[D.side], 'rpsb-is-hurt', 400);
      spark(D.side, mult > 1);
      if (mult > 1) flashClass(refs.stage, 'rpsb-is-shaking', 350);
      updateHp(D.side);
      floatText(D.side, mult > 1 ? `-${dmg} (${mult}배!)` : `-${dmg}`, mult > 1 ? 'dmg-big' : 'dmg');
      message(`${D.side === 'player' ? '나에게' : '상대에게'} ${dmg} 데미지!${mult > 1 ? ` (공격력 ${mult}배)` : ''}`);
      await step(800);
    }

    if (A.wizard === 'healer' && A.hp < RULES.maxHp) {
      const before = A.hp;
      A.hp = Math.min(RULES.maxHp, A.hp + RULES.regen);
      updateHp(side);
      floatText(side, `🌿 +${A.hp - before}`, 'heal');
      await step(550);
    }
  }

  async function giveItems() {
    const gains = ['player', 'enemy'].map((side) => {
      const f = state[side];
      if (f.items.length >= RULES.maxItems) return { side, key: null };
      const key = pick(ITEM_KEYS);
      f.items.push(key);
      return { side, key };
    });

    gains.forEach((g) => {
      if (g.key) floatText(g.side, `+${ITEMS[g.key].emoji} ${ITEMS[g.key].name}`, 'gain');
      else floatText(g.side, '🎒 가방이 가득!', 'full');
    });
    renderBag();
    renderStatus('enemy');

    const mine = gains[0];
    if (mine.key) {
      const slot = refs.slots.children[state.player.items.length - 1];
      if (slot) slot.classList.add('rpsb-pop');
      message(`아이템 획득! ${ITEMS[mine.key].emoji} ${ITEMS[mine.key].name} — ${ITEMS[mine.key].desc}`);
    } else {
      flashClass(refs.slots, 'rpsb-shake-x', 300);
      message(`가방이 가득 차서(${RULES.maxItems}개) 이번 아이템은 받지 못했어요.`);
    }
    await step(1000);
  }

  /* ---------- 게임 종료 ---------- */
  async function endGame(winnerSide) {
    state.over = true;
    const win = winnerSide === 'player';
    const loser = other(winnerSide);

    message(win ? '상대의 눈이 빙글빙글...!' : '내 눈이 빙글빙글...');
    fighterEls[loser].classList.add('rpsb-is-dizzy');
    await step(1400);
    fighterEls[loser].classList.add('rpsb-is-down');
    await step(750);

    if (win) {
      zoomOn('player');
      fighterEls.player.classList.add('rpsb-is-cheer');
      await step(600);
      banner('승리!', 'final-win');
      message('승리! 상대의 HP를 0으로 만들었어요!');
    } else {
      refs.stage.classList.add('rpsb-is-defeat');
      await step(300);
      banner('패배...', 'final-lose');
      message('패배... 내 HP가 0이 되었어요.');
    }
    await step(1900);
    showResult(win);
  }

  function showResult(win) {
    const P = state.player;
    const gained = win ? 30 + P.hp * 2 : 10;
    if (win) profile.wins++;
    else profile.losses++;
    const levelUps = addExp(gained);

    refs.result.classList.toggle('rpsb-is-win', win);
    refs.result.classList.toggle('rpsb-is-lose', !win);
    refs.resultTitle.textContent = win ? '승리!' : '패배...';
    refs.resultSub.textContent = `${WIZARDS[P.wizard].icon} ${WIZARDS[P.wizard].name} vs ${WIZARDS[state.enemy.wizard].icon} ${WIZARDS[state.enemy.wizard].name}`;
    refs.resultRounds.textContent = `${state.round}라운드`;
    refs.resultHp.textContent = `${P.hp} / ${RULES.maxHp}`;
    refs.resultLevel.textContent = profile.level;
    refs.resultGain.textContent = `+${gained} EXP`;
    refs.resultLevelUp.hidden = levelUps === 0;
    refs.resultLevelUp.textContent = levelUps > 1 ? `LEVEL UP! x${levelUps}` : 'LEVEL UP!';

    refs.resultExpFill.style.transition = 'none';
    refs.resultExpFill.style.width = '0%';
    refs.result.hidden = false;
    void refs.resultExpFill.offsetWidth;
    refs.resultExpFill.style.transition = '';
    refs.resultExpFill.style.width = (profile.exp / expNeed(profile.level)) * 100 + '%';
    refs.result.querySelector('[data-action="retry"]').focus({ preventScroll: true });
  }

  /* ---------- 입력 ---------- */
  function onItem(index) {
    if (!state || state.busy || state.over) return;
    const key = state.player.items[index];
    if (!key) return;
    const why = blockReason(state.player, key);
    if (why) {
      message(`${ITEMS[key].emoji} 지금은 쓸 수 없어요. ${why}`);
      flashClass(refs.message, 'rpsb-shake-x', 300);
      return;
    }
    state.selected = state.selected === index ? null : index; // 한 턴에 1개만 선택
    renderBag();
    message(turnHint());
  }

  function onHand(hand) {
    if (!state || state.busy || state.over || !HANDS[hand]) return;
    run(() => playRound(hand));
  }

  root.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target || !root.contains(target) || target.disabled) return;
    switch (target.dataset.action) {
      case 'start':
        showScreen('select');
        break;
      case 'exit':
        exitGame();
        break;
      case 'title':
        goTitle();
        break;
      case 'pick':
        startBattle(target.dataset.wiz);
        break;
      case 'retry':
        if (state) startBattle(state.player.wizard);
        break;
      case 'item':
        onItem(Number(target.dataset.index));
        break;
      case 'hand':
        onHand(target.dataset.hand);
        break;
      default:
        break;
    }
  });

  /* ---------- 처음 준비 ---------- */
  function init() {
    $$('.rpsb-forest').forEach(drawForest);
    $$('.rpsb-fireflies').forEach((c) => addFireflies(c, 14));
    $$('.rpsb-title__wiz').forEach((box) => box.appendChild(buildActor(box.dataset.wiz)));

    WIZARD_KEYS.forEach((key) => {
      const w = WIZARDS[key];
      const card = el('button', 'rpsb-card');
      card.type = 'button';
      card.dataset.action = 'pick';
      card.dataset.wiz = key;
      card.style.setProperty('--rpsb-accent', w.colors.O);
      const art = el('div', 'rpsb-card__art');
      art.appendChild(buildActor(key));
      card.append(art, el('h3', 'rpsb-card__name', `${w.icon} ${w.name}`), el('p', 'rpsb-card__ability', w.ability), el('span', 'rpsb-card__cta', '선택'));
      refs.wizCards.appendChild(card);
    });

    renderProfile();
    showScreen('title');
  }

  init();
})();
