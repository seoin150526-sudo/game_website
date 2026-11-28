import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  FONT_FAMILY,
  COLORS,
  TILE,
  MAP,
  ECONOMY,
  CURSOR_ATTACK,
  TOWERS,
  SHOP_ORDER,
  ENEMIES,
  RANGE_TILES,
  WAVES,
  isNightWave,
  NIGHT_DARKNESS,
} from '../config.js';
import { TEX, createPlaceholders } from '../gfx/placeholders.js';
import { buildGrid, drawMap, addBubbles, cellAt, cellCenter, isInsideMap } from '../systems/MapGrid.js';
import Effects from '../systems/Effects.js';
import Enemy from '../objects/Enemy.js';
import Tower from '../objects/Tower.js';
import Projectile from '../objects/Projectile.js';
import Button from '../ui/Button.js';

const MAP_BOTTOM = MAP.top + MAP.rows * TILE; // 632
const BAR_Y = (MAP_BOTTOM + GAME_HEIGHT) / 2; // 아래 버튼 줄의 가운데
const TIME_LABEL = { day: '낮', night: '밤' };

// 게임 화면: 맵, 물고기 설치, 웨이브, 낮/밤, 정보 줄, 버튼 줄
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    createPlaceholders(this);
    this.input.mouse?.disableContextMenu();
    // 움직임 프레임은 모든 화면이 함께 쓰므로, 다시 시작할 때 일시정지·배속을 되돌린다
    this.anims.resumeAll();
    this.anims.globalTimeScale = 1;

    this.gold = ECONOMY.startGold;
    this.lives = ECONOMY.startLives;
    this.clock = 0; // 게임 속 시간 (ms). 일시정지 중에는 멈추고 2배속이면 2배로 흐른다
    this.waveNumber = 0; // 마지막으로 시작한 웨이브 (1부터)
    this.openWaves = new Set(); // 아직 끝나지 않은 웨이브 번호
    this.spawnQueue = []; // { type, wave }
    this.pendingSpawns = []; // 보스가 파괴된 자리에서 차례로 나올 적 { type, wave, start, at }
    this.spawnTimer = 0;
    this.enemies = [];
    this.towers = [];
    this.projectiles = [];
    this.towerAt = new Map();
    this.speed = 1;
    this.paused = false;
    this.ended = false;
    this.cursorCooldown = 0;
    this.placingType = null; // 설치하려고 고른 물고기
    this.selected = null; // 선택한 설치된 물고기
    this.shopOpen = false;
    this.timeOfDay = 'day';
    this.boss = null;
    this.panel = null;
    this.toastText = null;
    this.gridCheck = null;

    this.grid = buildGrid();
    drawMap(this, this.grid);
    addBubbles(this, MAP.top, MAP_BOTTOM);
    this.effects = new Effects(this);

    // 밤에는 배경만 어두워진다 (물고기·적·사거리 원은 잘 보이게 위에 그린다)
    this.nightOverlay = this.add
      .rectangle(GAME_WIDTH / 2, (MAP.top + MAP_BOTTOM) / 2, GAME_WIDTH, MAP_BOTTOM - MAP.top, 0x000a1f, 0)
      .setDepth(8.5);
    this.gridOverlay = this.add.graphics().setDepth(9.5).setVisible(false);
    this.drawGridOverlay();
    this.rangeCircle = this.add.graphics().setDepth(30);
    this.ghost = this.add.image(0, 0, TEX.squirt).setAlpha(0.65).setDepth(31).setVisible(false);
    this.bossBar = this.add.graphics().setDepth(62);
    this.bossText = this.add
      .text(GAME_WIDTH / 2, MAP_BOTTOM - 34, '', { fontFamily: FONT_FAMILY, fontSize: '16px', fontStyle: 'bold', color: '#ffb3b3' })
      .setOrigin(0.5)
      .setDepth(62);

    this.createTopBar();
    this.createBottomBar();
    this.createPauseOverlay();

    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointermove', this.onPointerMove, this);
    // 커서가 게임 화면 밖으로 나가면 커서 공격을 멈춘다
    this.pointerInside = false;
    this.input.on('gameover', () => {
      this.pointerInside = true;
    });
    this.input.on('gameout', () => {
      this.pointerInside = false;
    });
    this.aim = this.add.circle(0, 0, CURSOR_ATTACK.hitRadius, 0xffffff, 0).setDepth(44).setVisible(false);
    this.input.keyboard.on('keydown-ESC', this.onEsc, this);
    this.input.keyboard.on('keydown-F', () => this.toggleSpeed());
    // 개발 서버에서만: G를 누르면 길·막힌 칸(빨강)과 놓을 수 있는 칸(파랑)을 보여 준다.
    // 힉스필드 맵 배경이 게임 속 길과 맞는지 확인할 때 쓴다 (ASSETS.md 5장)
    if (import.meta.env.DEV) this.input.keyboard.on('keydown-G', () => this.toggleGridCheck());

    this.refreshUi();
    this.toast('상점에서 물고기를 사서 길 옆에 놓고, "웨이브 시작"을 눌러요');
  }

  // ---------- 정보 줄 (위) ----------
  createTopBar() {
    const g = this.add.graphics().setDepth(60);
    g.fillStyle(0x031020, 0.92).fillRect(0, 0, GAME_WIDTH, MAP.top);
    g.lineStyle(2, 0x1d5b8a).lineBetween(0, MAP.top, GAME_WIDTH, MAP.top);
    const style = { fontFamily: FONT_FAMILY, fontSize: '22px', fontStyle: 'bold', color: COLORS.text };

    this.add.image(32, 28, TEX.coin).setScale(1.5).setDepth(61);
    this.goldText = this.add.text(50, 28, '', { ...style, color: COLORS.gold }).setOrigin(0, 0.5).setDepth(61);
    this.add.image(200, 28, TEX.heart).setScale(1.3).setDepth(61);
    this.livesText = this.add.text(218, 28, '', style).setOrigin(0, 0.5).setDepth(61);
    this.waveText = this.add.text(GAME_WIDTH / 2 - 60, 28, '', style).setOrigin(0.5).setDepth(61);
    this.timeIcon = this.add.image(GAME_WIDTH / 2 + 60, 28, TEX.sun).setDepth(61);
    this.timeText = this.add.text(GAME_WIDTH / 2 + 78, 28, '', style).setOrigin(0, 0.5).setDepth(61);
    this.infoText = this.add
      .text(GAME_WIDTH - 20, 28, '', { ...style, fontSize: '16px', fontStyle: 'normal', color: COLORS.textDim })
      .setOrigin(1, 0.5)
      .setDepth(61);
  }

  // ---------- 버튼 줄 (아래) ----------
  createBottomBar() {
    const g = this.add.graphics().setDepth(60);
    g.fillStyle(0x031020, 0.95).fillRect(0, MAP_BOTTOM, GAME_WIDTH, GAME_HEIGHT - MAP_BOTTOM);
    g.lineStyle(2, 0x1d5b8a).lineBetween(0, MAP_BOTTOM, GAME_WIDTH, MAP_BOTTOM);

    this.shopButton = new Button(this, 66, BAR_Y, '상점', () => this.toggleShop(), { width: 112, height: 60, fontSize: 22 }).setDepth(61);

    // 상점을 열면 보이는 물고기 카드 (그림 + 이름 + 가격)
    this.shopCards = SHOP_ORDER.map((type, i) => {
      const def = TOWERS[type];
      const card = new Button(this, 178 + i * 106, BAR_Y, `${def.name}\n${def.cost}G`, () => this.choosePlacing(type), {
        width: 100,
        height: 78,
        fontSize: 13,
        icon: TEX[type],
        iconTop: true,
      })
        .setDepth(61)
        .setVisible(false);
      card.towerType = type;
      return card;
    });

    this.pauseButton = new Button(this, 1012, BAR_Y, '정지', () => this.togglePause(), { width: 66, height: 52, fontSize: 16 }).setDepth(61);
    this.speedButton = new Button(this, 1084, BAR_Y, 'x1', () => this.toggleSpeed(), { width: 66, height: 52, fontSize: 18 }).setDepth(61);
    this.waveButton = new Button(this, 1196, BAR_Y, '웨이브 시작', () => this.startWave(), { width: 148, height: 60, fontSize: 17 }).setDepth(61);
  }

  createPauseOverlay() {
    this.pauseOverlay = this.add.container(0, 0).setDepth(80).setVisible(false);
    const dim = this.add.rectangle(GAME_WIDTH / 2, (MAP.top + MAP_BOTTOM) / 2, GAME_WIDTH, MAP_BOTTOM - MAP.top, 0x000814, 0.6);
    const title = this.add
      .text(GAME_WIDTH / 2, 300, '일시정지', { fontFamily: FONT_FAMILY, fontSize: '48px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0.5);
    const sub = this.add
      .text(GAME_WIDTH / 2, 360, 'Esc 또는 "계속"을 누르면 이어서 해요', { fontFamily: FONT_FAMILY, fontSize: '20px', color: COLORS.textDim })
      .setOrigin(0.5);
    this.pauseOverlay.add([dim, title, sub]);
  }

  toggleGridCheck() {
    if (this.gridCheck) {
      this.gridCheck.destroy();
      this.gridCheck = null;
      return;
    }
    const g = this.add.graphics().setDepth(65);
    for (let c = 0; c < MAP.cols; c += 1) {
      for (let r = 0; r < MAP.rows; r += 1) {
        const blocked = this.grid.blocked.has(this.grid.key(c, r));
        g.fillStyle(blocked ? 0xff3b3b : 0x3bb0ff, blocked ? 0.3 : 0.08).fillRect(c * TILE + 1, MAP.top + r * TILE + 1, TILE - 2, TILE - 2);
        g.lineStyle(1, 0xffffff, 0.25).strokeRect(c * TILE, MAP.top + r * TILE, TILE, TILE);
      }
    }
    g.lineStyle(3, 0xffe066, 0.9).strokePoints(this.grid.points);
    this.gridCheck = g;
  }

  drawGridOverlay() {
    const g = this.gridOverlay;
    for (let c = 0; c < MAP.cols; c += 1) {
      for (let r = 0; r < MAP.rows; r += 1) {
        if (this.grid.blocked.has(this.grid.key(c, r))) continue;
        g.lineStyle(1, 0x7fd3ff, 0.15).strokeRect(c * TILE + 2, MAP.top + r * TILE + 2, TILE - 4, TILE - 4);
      }
    }
  }

  // ---------- 낮/밤 ----------
  // 웨이브가 진행 중이면 그 웨이브의 시간, 준비 시간이면 다음 웨이브의 시간
  currentTimeOfDay() {
    const wave = this.openWaves.size > 0 ? this.waveNumber : Math.min(this.waveNumber + 1, WAVES.length);
    return isNightWave(wave) ? 'night' : 'day';
  }

  updateTimeOfDay() {
    const t = this.currentTimeOfDay();
    if (t === this.timeOfDay) return;
    this.timeOfDay = t;
    this.tweens.add({ targets: this.nightOverlay, fillAlpha: t === 'night' ? NIGHT_DARKNESS : 0, duration: 1200 });
    this.toast(t === 'night' ? '밤이 되었어요' : '낮이 되었어요', t === 'night' ? '#b8c8ff' : COLORS.gold);
  }

  // 낮 전용·밤 전용 물고기는 그 시간에만 살 수 있다
  isAvailable(type) {
    const time = TOWERS[type].time;
    return time === 'any' || time === this.timeOfDay;
  }

  waveSummary(waveNumber) {
    return WAVES[waveNumber - 1].map(({ type, count }) => `${ENEMIES[type].name} ${count}`).join(', ');
  }

  // ---------- 화면 갱신 ----------
  refreshUi() {
    this.goldText.setText(`${this.gold}G`);
    this.livesText.setText(`${this.lives}`);
    this.waveText.setText(`웨이브 ${this.waveNumber} / ${WAVES.length}`);
    this.timeIcon.setTexture(this.timeOfDay === 'night' ? TEX.moon : TEX.sun);
    this.timeText.setText(TIME_LABEL[this.timeOfDay]);
    if (this.openWaves.size > 0) {
      const left = this.enemies.filter((e) => e.alive).length + this.spawnQueue.length + this.pendingSpawns.length;
      this.infoText.setText(`남은 적 ${left}`);
    } else if (this.waveNumber < WAVES.length) {
      this.infoText.setText(`다음: ${this.waveSummary(this.waveNumber + 1)}`);
    } else {
      this.infoText.setText('');
    }

    this.shopButton.setTone(this.shopOpen ? 'active' : 'normal');
    this.shopCards.forEach((card) => {
      const type = card.towerType;
      const def = TOWERS[type];
      if (!this.isAvailable(type)) card.setTone('disabled').setLabel(`${def.name}\n${TIME_LABEL[def.time]} 전용`);
      else if (this.placingType === type) card.setTone('active').setLabel(`${def.name}\n${def.cost}G`);
      else card.setTone(this.gold >= def.cost ? 'normal' : 'danger').setLabel(`${def.name}\n${def.cost}G`); // 돈이 부족하면 붉은색
    });
    this.speedButton.setTone(this.speed > 1 ? 'active' : 'normal').setLabel(`x${this.speed}`);
    this.pauseButton.setTone(this.paused ? 'active' : 'normal').setLabel(this.paused ? '계속' : '정지');

    const last = this.waveNumber >= WAVES.length;
    if (this.ended || last) {
      this.waveButton.setTone('disabled').setLabel(last && !this.ended ? '마지막\n웨이브' : '끝');
    } else if (this.openWaves.size === 0) {
      this.waveButton.setTone('normal').setLabel('웨이브 시작');
    } else if (this.spawnQueue.length === 0) {
      this.waveButton.setTone('normal').setLabel(`다음 웨이브\n+${ECONOMY.earlyCallBonus}G`);
    } else {
      this.waveButton.setTone('disabled').setLabel('진행 중');
    }
    if (this.selected) this.refreshTowerPanel();
  }

  toast(message, color = COLORS.text) {
    this.toastText?.destroy();
    this.toastText = this.add
      .text(GAME_WIDTH / 2, MAP.top + 30, message, {
        fontFamily: FONT_FAMILY,
        fontSize: '20px',
        fontStyle: 'bold',
        color,
        backgroundColor: '#031020cc',
        padding: { x: 16, y: 8 },
      })
      .setOrigin(0.5)
      .setDepth(70);
    const text = this.toastText;
    this.tweens.add({ targets: text, alpha: 0, delay: 2200, duration: 500, onComplete: () => text.destroy() });
  }

  // ---------- 상점과 설치 ----------
  toggleShop() {
    this.shopOpen = !this.shopOpen;
    this.shopCards.forEach((c) => c.setVisible(this.shopOpen));
    if (!this.shopOpen) this.cancelPlacing();
    this.deselect();
    this.refreshUi();
  }

  choosePlacing(type) {
    const def = TOWERS[type];
    if (!this.isAvailable(type)) {
      this.toast(`${def.name}는 ${TIME_LABEL[def.time]}에만 살 수 있어요`, COLORS.danger);
      return;
    }
    if (this.gold < def.cost) {
      this.toast('G가 부족해요', COLORS.danger);
      return;
    }
    this.deselect();
    this.placingType = type;
    this.ghost.setTexture(TEX[type]).setVisible(false);
    this.gridOverlay.setVisible(true);
    this.refreshUi();
  }

  cancelPlacing() {
    this.placingType = null;
    this.ghost.setVisible(false);
    this.gridOverlay.setVisible(false);
    if (!this.selected) this.rangeCircle.clear();
  }

  canBuild(col, row) {
    const k = this.grid.key(col, row);
    return isInsideMap(col, row) && !this.grid.blocked.has(k) && !this.towerAt.has(k);
  }

  drawRange(x, y, range, ok = true) {
    const color = ok ? 0x7fd3ff : 0xff6b6b;
    this.rangeCircle.clear();
    if (range === Infinity) {
      // 맵 전체 사거리: 맵 테두리를 빛나게
      this.rangeCircle.lineStyle(4, color, 0.6).strokeRect(2, MAP.top + 2, GAME_WIDTH - 4, MAP_BOTTOM - MAP.top - 4);
      return;
    }
    this.rangeCircle.fillStyle(color, 0.1).fillCircle(x, y, range);
    this.rangeCircle.lineStyle(2, color, 0.7).strokeCircle(x, y, range);
  }

  onPointerMove(pointer) {
    this.pointerInside = true;
    if (!this.placingType) return;
    const { col, row } = cellAt(pointer.x, pointer.y);
    if (!isInsideMap(col, row)) {
      this.ghost.setVisible(false);
      this.rangeCircle.clear();
      return;
    }
    const { x, y } = cellCenter(col, row);
    const ok = this.canBuild(col, row);
    this.ghost.setPosition(x, y).setVisible(true).setTint(ok ? 0xffffff : 0xff6b6b);
    this.drawRange(x, y, RANGE_TILES[TOWERS[this.placingType].range] * TILE, ok);
  }

  onPointerDown(pointer, over) {
    if (this.ended || over.length > 0) return; // 버튼을 누른 경우
    if (pointer.y < MAP.top || pointer.y >= MAP_BOTTOM) return;
    if (pointer.rightButtonDown()) {
      this.cancelPlacing();
      this.deselect();
      this.refreshUi();
      return;
    }
    if (this.paused) return;
    const { col, row } = cellAt(pointer.x, pointer.y);

    if (this.placingType) {
      this.tryPlace(col, row);
      return;
    }
    const tower = this.towerAt.get(this.grid.key(col, row));
    if (tower) {
      this.select(tower);
      return;
    }
    this.deselect();
  }

  tryPlace(col, row) {
    const def = TOWERS[this.placingType];
    if (!this.canBuild(col, row)) {
      this.toast('여기에는 놓을 수 없어요', COLORS.danger);
      return;
    }
    if (this.gold < def.cost) {
      this.toast('G가 부족해요', COLORS.danger);
      this.cancelPlacing();
      this.refreshUi();
      return;
    }
    this.gold -= def.cost;
    const tower = new Tower(this, this.placingType, col, row, this.clock);
    this.towers.push(tower);
    this.towerAt.set(this.grid.key(col, row), tower);
    this.effects.ripple(tower.x, tower.y, 0x7fd3ff, 34);
    this.cancelPlacing();
    this.refreshUi();
  }

  // ---------- 설치된 물고기 선택: 진화 / 업그레이드 / 팔기 ----------
  select(tower) {
    this.cancelPlacing();
    this.deselect();
    this.selected = tower;
    this.drawRange(tower.x, tower.y, tower.range);

    const buttons = [];
    if (tower.evolveInfo) buttons.push(['evolve', () => this.evolveSelected()]);
    buttons.push(['upgrade', () => this.upgradeSelected()], ['sell', () => this.sellSelected()]);
    const w = buttons.length * 104 + 20;
    const px = Phaser.Math.Clamp(tower.x, w / 2 + 8, GAME_WIDTH - w / 2 - 8);
    const above = tower.y - 120 > MAP.top;
    const py = above ? tower.y - 92 : tower.y + 92;
    this.panel = this.add.container(px, py).setDepth(50);
    const bg = this.add.graphics();
    bg.fillStyle(0x031020, 0.94).fillRoundedRect(-w / 2, -56, w, 112, 18);
    bg.lineStyle(2, 0x7fd3ff, 0.8).strokeRoundedRect(-w / 2, -56, w, 112, 18);
    this.panelTitle = this.add
      .text(0, -36, '', { fontFamily: FONT_FAMILY, fontSize: '17px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0.5);
    this.panel.add([bg, this.panelTitle]);
    this.panelButtons = {};
    buttons.forEach(([key, onClick], i) => {
      const b = new Button(this, -w / 2 + 62 + i * 104, 16, '', onClick, { width: 96, height: 52, fontSize: 14 });
      this.panelButtons[key] = b;
      this.panel.add(b);
    });
    this.refreshTowerPanel();
  }

  refreshTowerPanel() {
    const t = this.selected;
    const { evolve, upgrade, sell } = this.panelButtons;
    this.panelTitle.setText(`${t.def.name} ${t.level}단계`);
    if (evolve) {
      const wait = t.evolveWait(this.clock);
      const info = t.evolveInfo;
      if (wait > 0) evolve.setLabel(`진화까지\n${Math.ceil(wait / 1000)}초`).setTone('disabled');
      else evolve.setLabel(`${TOWERS[info.to].name} 진화\n${info.cost}G`).setTone(this.gold >= info.cost ? 'active' : 'danger');
    }
    if (t.canUpgrade) upgrade.setLabel(`업그레이드\n${t.upgradeCost}G`).setTone(this.gold >= t.upgradeCost ? 'normal' : 'danger');
    else upgrade.setLabel('최고 단계').setTone('disabled');
    sell.setLabel(`팔기\n+${Math.floor(t.spent * ECONOMY.sellRate)}G`);
  }

  deselect() {
    if (!this.selected) return;
    this.selected = null;
    this.panel.destroy();
    this.panel = null;
    this.rangeCircle.clear();
  }

  evolveSelected() {
    const t = this.selected;
    if (!t?.evolveInfo || t.evolveWait(this.clock) > 0) return;
    if (this.gold < t.evolveInfo.cost) {
      this.toast('G가 부족해요', COLORS.danger);
      return;
    }
    this.gold -= t.evolveInfo.cost;
    t.evolve(this.clock);
    this.effects.shine(t.x, t.y);
    this.toast(`${t.def.name}(으)로 진화했어요!`, COLORS.gold);
    this.select(t); // 버튼 구성이 바뀌므로 다시 연다
    this.refreshUi();
  }

  upgradeSelected() {
    const t = this.selected;
    if (!t || !t.canUpgrade) return;
    if (this.gold < t.upgradeCost) {
      this.toast('G가 부족해요', COLORS.danger);
      return;
    }
    this.gold -= t.upgradeCost;
    t.upgrade();
    this.effects.shine(t.x, t.y);
    this.drawRange(t.x, t.y, t.range);
    this.refreshUi();
  }

  sellSelected() {
    const t = this.selected;
    if (!t) return;
    const refund = Math.floor(t.spent * ECONOMY.sellRate);
    this.gold += refund;
    this.effects.coin(t.x, t.y, refund);
    this.effects.puff(t.x, t.y);
    this.towerAt.delete(this.grid.key(t.col, t.row));
    this.towers = this.towers.filter((x) => x !== t);
    this.deselect();
    t.destroy();
    this.refreshUi();
  }

  // ---------- 용왕의 힘: 커서 공격 ----------
  // 커서를 적 위에 올려 두면 쿨타임마다 자동으로 공격한다. (상점이 닫혀 있을 때만)
  // 휴대폰은 손가락으로 적을 누르고 있는 동안 공격한다.
  updateCursorAttack() {
    const p = this.input.activePointer;
    const inMap = this.pointerInside && p.y >= MAP.top && p.y < MAP_BOTTOM;
    const touchUp = p.wasTouch && !p.isDown;
    const active = inMap && !touchUp && !this.shopOpen && !this.placingType;
    const target = active ? this.findCursorTarget(p.x, p.y) : null;

    // 조준 고리: 커서가 맵 위에 있으면 보이고, 적을 겨누면 금색으로 밝아진다
    this.aim.setVisible(active).setPosition(p.x, p.y);
    if (active) {
      const ready = this.cursorCooldown <= 0;
      this.aim.setStrokeStyle(target ? 3 : 2, target ? 0xffd34d : 0x9fd4ff, target ? (ready ? 1 : 0.5) : 0.35);
    }

    if (!target || this.cursorCooldown > 0) return;
    this.cursorCooldown = CURSOR_ATTACK.cooldown;
    this.effects.ripple(target.x, target.y, 0xffd34d, 30);
    this.damageEnemy(target, CURSOR_ATTACK.damage);
  }

  findCursorTarget(x, y) {
    let target = null;
    let best = CURSOR_ATTACK.hitRadius;
    this.enemies.forEach((e) => {
      const reach = best + (e.isBoss ? 30 : 0); // 큰 보스는 조금 넓게
      const d = Math.hypot(e.x - x, e.y - y);
      if (e.alive && d <= reach) {
        best = Math.min(best, d);
        target = e;
      }
    });
    return target;
  }

  // ---------- 물고기 공격 ----------
  fire(t, targets) {
    const def = t.def;
    const first = targets[0];
    const angle = Math.atan2(first.y - t.y, first.x - t.x);
    const mouth = { x: t.x + Math.cos(angle) * 22, y: t.y + Math.sin(angle) * 22 };

    switch (def.attack) {
      case 'shot':
        this.projectiles.push(
          new Projectile(this, mouth.x, mouth.y, first, def.projectileSpeed, TEX.water, (e) => this.damageEnemy(e, t.damage, 'fx-splash'))
        );
        break;
      case 'ink':
        this.projectiles.push(
          new Projectile(this, mouth.x, mouth.y, first, def.projectileSpeed, TEX.ink, (e) => {
            e.applySlow(def.slow.factor, def.slow.duration, this.clock);
            this.damageEnemy(e, t.damage, 'fx-ink');
          })
        );
        break;
      case 'pulse': {
        const base = t.sprite.scale;
        this.tweens.add({ targets: t.sprite, scale: base * 1.4, duration: 140, yoyo: true });
        if (!this.effects.playFx('fx-shockwave', t.x, t.y, { width: t.range * 2, height: t.range * 2, alpha: 0.9 })) {
          this.effects.pulse(t.x, t.y, t.range);
        }
        targets.forEach((e) => {
          e.applySlow(def.slow.factor, def.slow.duration, this.clock);
          this.damageEnemy(e, t.damage);
        });
        break;
      }
      case 'shock':
        targets.forEach((e) => {
          if (!this.effects.playFxBetween('fx-lightning', t.x, t.y, e.x, e.y, 40)) this.effects.lightning(t.x, t.y, e.x, e.y);
          e.stun(def.stun, this.clock);
          this.damageEnemy(e, t.damage);
        });
        break;
      case 'pierce': {
        // 첫 번째 적 쪽으로 사거리 끝까지 한 줄로 찌른다. 줄 위에서 가까운 적부터 targets마리
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        const hits = this.enemies
          .filter((e) => e.alive)
          .map((e) => {
            const along = (e.x - t.x) * dx + (e.y - t.y) * dy;
            const side = Math.abs((e.x - t.x) * dy - (e.y - t.y) * dx);
            return { e, along, side };
          })
          .filter(({ e, along, side }) => along > 0 && along <= t.range && side <= (e.isBoss ? 40 : 26))
          .sort((a, b) => a.along - b.along)
          .slice(0, def.targets);
        if (!this.effects.playFxBetween('fx-slash', mouth.x, mouth.y, t.x + dx * t.range, t.y + dy * t.range, 52)) {
          this.effects.streak(mouth.x, mouth.y, t.x + dx * t.range, t.y + dy * t.range);
        }
        hits.forEach(({ e }) => this.damageEnemy(e, t.damage));
        break;
      }
      case 'leap':
        this.effects.leap(t.sprite, TEX[t.type], t.x, t.y, first, () => this.damageEnemy(first, t.damage));
        break;
      case 'lure':
        if (!this.effects.playFx('fx-glow', t.x, t.y, { width: t.range * 1.6, height: t.range * 1.6, alpha: 0.55 })) {
          this.effects.pulse(t.x, t.y, t.range, 0xfff26b);
        }
        targets.forEach((e) => {
          e.stun(def.stun, this.clock); // 보스는 홀리지 않음 (stunImmune)
          this.damageEnemy(e, t.damage);
        });
        break;
      case 'swallow': {
        const base = t.sprite.scale;
        this.tweens.add({ targets: t.sprite, scaleX: base * 1.3, scaleY: base * 0.8, duration: 150, yoyo: true });
        if (!this.effects.playFx('fx-whirl', first.x, first.y, { width: 80, height: 80 })) this.effects.puff(first.x, first.y);
        this.killEnemy(first, def.bonus);
        break;
      }
      default:
        break;
    }
  }

  // ---------- 어부의 방해 능력 ----------
  useEnemyAbility(e) {
    const ab = e.def.ability;
    const reach = ab.range * TILE;
    let target = null;
    let best = reach;
    this.towers.forEach((t) => {
      const d = Math.hypot(t.x - e.x, t.y - e.y);
      if (d <= best) {
        best = d;
        target = t;
      }
    });
    if (!target) return false;
    const harpoon = ab.kind === 'disableTower';
    this.effects.throwLine(e.x, e.y, target.x, target.y, harpoon);
    if (harpoon) target.disabledUntil = Math.max(target.disabledUntil, this.clock + ab.duration);
    else target.slowUntil = Math.max(target.slowUntil, this.clock + ab.duration);
    return true;
  }

  // ---------- 웨이브 ----------
  startWave() {
    if (this.ended || this.waveNumber >= WAVES.length) return;
    if (this.openWaves.size > 0 && this.spawnQueue.length > 0) return; // 아직 적이 다 나오지 않음
    const early = this.openWaves.size > 0;
    if (early) {
      this.gold += ECONOMY.earlyCallBonus;
      this.effects.coin(1196, MAP_BOTTOM - 20, ECONOMY.earlyCallBonus);
    }
    this.waveNumber += 1;
    this.openWaves.add(this.waveNumber);
    WAVES[this.waveNumber - 1].forEach(({ type, count }) => {
      for (let i = 0; i < count; i += 1) this.spawnQueue.push({ type, wave: this.waveNumber });
    });
    this.spawnTimer = 0;
    this.updateTimeOfDay();
    this.toast(`웨이브 ${this.waveNumber} 시작!${early ? ` 일찍 부르기 +${ECONOMY.earlyCallBonus}G` : ''}`);
    this.refreshUi();
  }

  spawn(type, wave, start = null) {
    const e = new Enemy(this, type, this.grid.points, wave, start);
    this.enemies.push(e);
    if (e.isBoss) this.bossArrives(e);
    return e;
  }

  bossArrives(boss) {
    this.boss = boss;
    this.cameras.main.shake(700, 0.008);
    const warn = this.add
      .text(GAME_WIDTH / 2, (MAP.top + MAP_BOTTOM) / 2, `경고! ${boss.def.name}이 다가온다`, {
        fontFamily: FONT_FAMILY,
        fontSize: '52px',
        fontStyle: 'bold',
        color: '#ff5a5a',
        stroke: '#2a0000',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(75);
    this.tweens.add({ targets: warn, alpha: { from: 1, to: 0.2 }, duration: 300, yoyo: true, repeat: 3, onComplete: () => warn.destroy() });
  }

  drawBossBar() {
    this.bossBar.clear();
    if (!this.boss?.alive) {
      this.bossText.setText('');
      return;
    }
    const w = 460;
    const x = GAME_WIDTH / 2 - w / 2;
    const y = MAP_BOTTOM - 20;
    const rate = Phaser.Math.Clamp(this.boss.hp / this.boss.maxHp, 0, 1);
    this.bossBar.fillStyle(0x000000, 0.7).fillRoundedRect(x - 3, y - 3, w + 6, 14, 6);
    this.bossBar.fillStyle(0xff4d4d).fillRoundedRect(x, y, Math.max(4, w * rate), 8, 4);
    this.bossText.setText(`${this.boss.def.name}  ${Math.ceil(this.boss.hp)} / ${this.boss.maxHp}`);
  }

  // 끝난 웨이브가 있으면 보너스를 주고, 마지막 웨이브가 끝나면 승리
  checkWavesCleared() {
    let changed = false;
    [...this.openWaves].forEach((wave) => {
      const busy =
        this.spawnQueue.some((q) => q.wave === wave) ||
        this.pendingSpawns.some((p) => p.wave === wave) ||
        this.enemies.some((e) => e.alive && e.wave === wave);
      if (busy || this.ended) return;
      changed = true;
      this.openWaves.delete(wave);
      const bonus = ECONOMY.waveClearBonus(wave);
      this.gold += bonus;
      if (wave >= WAVES.length) {
        this.endGame(true);
        return;
      }
      this.toast(`웨이브 ${wave} 막았다! 보너스 +${bonus}G`, COLORS.gold);
    });
    if (!changed) return;
    if (!this.ended) this.updateTimeOfDay();
    this.refreshUi();
  }

  // fx: 맞을 때 보여 줄 공격 효과 프레임 이름 (없으면 하얀 반짝이)
  damageEnemy(enemy, damage, fx = null) {
    if (!enemy.alive) return;
    if (!fx || !this.effects.playFx(fx, enemy.x, enemy.y, { width: 56, height: 56 })) this.effects.sparkle(enemy.x, enemy.y);
    if (enemy.hit(damage, this.clock)) this.killEnemy(enemy);
  }

  killEnemy(enemy, bonus = 0) {
    if (!enemy.alive) return;
    const reward = enemy.def.reward + bonus;
    this.gold += reward;
    this.effects.puff(enemy.x, enemy.y);
    this.effects.coin(enemy.x, enemy.y, reward);
    // 보스가 파괴되면 그 자리에서 적이 차례로 나온다
    if (enemy.def.onDeath) {
      this.cameras.main.shake(400, 0.01);
      for (let i = 0; i < 4; i += 1) this.effects.puff(enemy.x + Phaser.Math.Between(-30, 30), enemy.y + Phaser.Math.Between(-16, 16));
      const start = { seg: enemy.seg, x: enemy.x, y: enemy.y, dist: enemy.dist };
      let n = 0;
      enemy.def.onDeath.forEach(({ type, count }) => {
        for (let i = 0; i < count; i += 1) {
          this.pendingSpawns.push({ type, wave: enemy.wave, start, at: this.clock + n * 450 });
          n += 1;
        }
      });
    }
    enemy.destroy();
    this.refreshUi();
  }

  enemyArrived(enemy) {
    this.lives = Math.max(0, this.lives - enemy.def.livesCost);
    this.effects.ripple(enemy.x, enemy.y, 0xff5a5a, 40);
    this.cameras.main.shake(enemy.isBoss ? 500 : 150, enemy.isBoss ? 0.01 : 0.004);
    if (enemy.isBoss) this.toast(`${enemy.def.name}이 용궁에 닿았어요! 생명 -${enemy.def.livesCost}`, COLORS.danger);
    enemy.destroy();
    this.refreshUi();
    if (this.lives <= 0) this.endGame(false);
  }

  endGame(win) {
    if (this.ended) return;
    this.ended = true;
    this.aim.setVisible(false);
    this.cancelPlacing();
    this.deselect();
    this.refreshUi();
    const cleared = win ? WAVES.length : this.waveNumber - this.openWaves.size;
    this.time.delayedCall(600, () => {
      this.scene.pause();
      this.scene.launch('Result', { win, cleared, total: WAVES.length, lives: this.lives });
    });
  }

  // ---------- 일시정지·배속 ----------
  onEsc() {
    if (this.placingType || this.selected) {
      this.cancelPlacing();
      this.deselect();
      this.refreshUi();
      return;
    }
    this.togglePause();
  }

  togglePause() {
    if (this.ended) return;
    this.paused = !this.paused;
    this.pauseOverlay.setVisible(this.paused);
    if (this.paused) {
      this.tweens.pauseAll();
      this.anims.pauseAll(); // 물고기·적의 움직임 프레임도 멈춘다
    } else {
      this.tweens.resumeAll();
      this.anims.resumeAll();
    }
    this.refreshUi();
  }

  toggleSpeed() {
    if (this.ended) return;
    this.speed = this.speed > 1 ? 1 : 2;
    this.tweens.timeScale = this.speed;
    this.anims.globalTimeScale = this.speed; // 2배속이면 헤엄도 2배 빠르게
    this.refreshUi();
  }

  // ---------- 매 프레임 ----------
  update(_time, delta) {
    if (this.paused || this.ended) return;
    const dtMs = Math.min(delta, 50) * this.speed; // 창을 잠깐 내렸다 와도 순간이동하지 않게
    const dt = dtMs / 1000;
    this.clock += dtMs;
    this.cursorCooldown -= dtMs;
    this.updateCursorAttack();

    // 적 내보내기
    if (this.spawnQueue.length > 0) {
      this.spawnTimer -= dtMs;
      if (this.spawnTimer <= 0) {
        const { type, wave } = this.spawnQueue.shift();
        this.spawn(type, wave);
        this.spawnTimer = ENEMIES[type].gap;
        this.refreshUi();
      }
    }
    // 보스가 남긴 적
    const ready = this.pendingSpawns.filter((p) => p.at <= this.clock);
    if (ready.length > 0) {
      this.pendingSpawns = this.pendingSpawns.filter((p) => p.at > this.clock);
      ready.forEach((p) => this.spawn(p.type, p.wave, { ...p.start }));
    }

    // 적 이동과 방해 능력
    this.enemies.forEach((e) => {
      if (!e.alive) return;
      e.update(dt, this.clock);
      if (e.arrived) {
        this.enemyArrived(e);
        return;
      }
      if (e.def.ability && this.clock >= e.stunUntil) {
        e.abilityTimer -= dtMs;
        if (e.abilityTimer <= 0) e.abilityTimer = this.useEnemyAbility(e) ? e.def.ability.every : 500;
      }
    });
    if (this.ended) return;

    // 물고기 공격
    this.towers.forEach((t) => {
      const targets = t.update(dtMs, this.enemies, this.clock);
      if (targets) this.fire(t, targets);
    });

    // 투사체 이동
    this.projectiles.forEach((p) => p.alive && p.update(dt));

    this.enemies = this.enemies.filter((e) => e.alive);
    this.projectiles = this.projectiles.filter((p) => p.alive);
    this.drawBossBar();
    if (this.selected?.evolveInfo) this.refreshTowerPanel(); // 진화까지 남은 시간

    if (this.openWaves.size > 0 && !this.ended) this.checkWavesCleared();
  }
}
