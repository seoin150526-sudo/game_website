import Phaser from 'phaser';
import { TOWERS, UPGRADE, RANGE_TILES, TILE } from '../config.js';
import { TEX, playAnim, faceToward } from '../gfx/placeholders.js';
import { cellCenter } from '../systems/MapGrid.js';

// 좌우로 뒤집지 않는 물고기 (조개는 늘 그대로)
const NO_FLIP = new Set(['clam']);

// 칸에 설치된 물고기
export default class Tower {
  constructor(scene, type, col, row, now) {
    this.scene = scene;
    this.col = col;
    this.row = row;
    const { x, y } = cellCenter(col, row);
    this.x = x;
    this.y = y;
    this.spent = TOWERS[type].cost; // 판매할 때 돌려줄 돈 계산용
    this.cooldown = 0;
    this.slowUntil = 0; // 낚싯대에 맞으면: 공격 속도 절반
    this.disabledUntil = 0; // 작살에 맞으면: 공격 못 함

    this.base = scene.add.circle(x, y, 26, 0x7fd3ff, 0.08).setStrokeStyle(1, 0x7fd3ff, 0.25).setDepth(9);
    this.sprite = scene.add.sprite(x, y, TEX[type]).setDepth(10);
    this.pips = scene.add.graphics().setDepth(11);
    this.setType(type, now);
  }

  setType(type, now) {
    this.type = type;
    this.def = TOWERS[type];
    this.level = 1;
    this.placedAt = now;
    this.sprite.stop();
    this.sprite.setTexture(TEX[type]).setScale(1);
    playAnim(this.sprite, TEX[type]);
    this.bobPhase = Math.random() * Math.PI * 2;
    this.base.setFillStyle(0x7fd3ff, 0.08).setStrokeStyle(1, 0x7fd3ff, 0.25);
    this.drawPips();
  }

  get damage() {
    return (this.def.damage ?? 0) * (1 + UPGRADE.damagePerLevel * (this.level - 1));
  }

  get interval() {
    return this.def.interval / (1 + UPGRADE.speedPerLevel * (this.level - 1));
  }

  // 맵 전체 사거리(날치)는 Infinity
  get range() {
    return RANGE_TILES[this.def.range] * TILE * (1 + UPGRADE.rangePerLevel * (this.level - 1));
  }

  get upgradeCost() {
    return Math.round((this.def.upgradeBase ?? this.def.cost) * UPGRADE.costRate);
  }

  get canUpgrade() {
    return this.level < UPGRADE.maxLevel;
  }

  // 진화할 수 있는 물고기인지 (해마)
  get evolveInfo() {
    return this.def.evolve ?? null;
  }

  evolveWait(now) {
    return this.evolveInfo ? Math.max(0, this.evolveInfo.after - (now - this.placedAt)) : Infinity;
  }

  upgrade() {
    this.spent += this.upgradeCost;
    this.level += 1;
    // 3단계가 되면 조금 커지고 화려해진다
    if (this.level === UPGRADE.maxLevel) {
      this.sprite.setScale(1.15);
      this.base.setFillStyle(0xffd34d, 0.16).setStrokeStyle(2, 0xffd34d, 0.7);
    }
    this.drawPips();
  }

  evolve(now) {
    this.spent += this.evolveInfo.cost;
    this.setType(this.evolveInfo.to, now);
  }

  // 단계 표시 (아래쪽 작은 점)
  drawPips() {
    this.pips.clear();
    for (let i = 0; i < this.level; i += 1) {
      const px = this.x - (this.level - 1) * 5 + i * 10;
      this.pips.fillStyle(0x000000, 0.6).fillCircle(px, this.y + 25, 4);
      this.pips.fillStyle(0xffd34d).fillCircle(px, this.y + 25, 3);
    }
  }

  inRange(enemy) {
    if (!enemy.alive) return false;
    if (this.range === Infinity) return enemy.x >= 0; // 맵 안에 들어온 적이면 어디든
    const dx = enemy.x - this.x;
    const dy = enemy.y - this.y;
    return dx * dx + dy * dy <= this.range * this.range;
  }

  // 사거리 안의 적을 앞에 있는 순서로 (가장 많이 간 적이 먼저)
  enemiesInRange(enemies) {
    return enemies.filter((e) => this.inRange(e)).sort((a, b) => b.dist - a.dist);
  }

  // 이번에 공격할 적 목록. 쏠 준비가 안 됐거나 목표가 없으면 null
  update(dtMs, enemies, now) {
    const disabled = now < this.disabledUntil;
    const slowed = now < this.slowUntil;
    // 제자리에서 살짝 위아래로 떠 있는 느낌
    this.sprite.y = this.y + Math.sin(now / 650 + this.bobPhase) * 2.5;
    // 방해받으면 움직임도 멈추거나 느려진다
    this.sprite.anims.timeScale = slowed ? 0.5 : 1;
    if (disabled) this.sprite.anims.pause();
    else if (this.sprite.anims.isPaused) this.sprite.anims.resume();

    if (disabled) this.sprite.setTint(0x6b6b6b);
    else if (slowed) this.sprite.setTint(0x8fb8ff);
    else this.sprite.clearTint();
    if (disabled) return null;

    this.cooldown -= dtMs * (slowed ? 0.5 : 1);
    let targets = this.enemiesInRange(enemies);
    if (this.def.attack === 'swallow') targets = targets.filter((e) => e.def.swallowable !== false);
    if (targets.length === 0) return null;

    // 그림은 옆모습이라 돌리지 않는다. 목표 쪽으로 좌우를 뒤집고, 위·아래에 있으면 위·아래 자세로 바꾼다
    if (!NO_FLIP.has(this.type) && this.def.attack !== 'leap') {
      const t = targets[0];
      faceToward(this.sprite, TEX[this.type], t.x - this.x, t.y - this.y);
    }
    if (this.cooldown > 0) return null;
    this.cooldown = this.interval;

    switch (this.def.attack) {
      case 'pulse':
      case 'lure':
        return targets;
      case 'leap': // 맵 어디든 체력이 가장 많은 적
        return [targets.reduce((best, e) => (e.hp > best.hp ? e : best))];
      case 'shock':
        return targets.slice(0, this.def.targets);
      default:
        return [targets[0]];
    }
  }

  destroy() {
    this.base.destroy();
    this.sprite.destroy();
    this.pips.destroy();
  }
}
