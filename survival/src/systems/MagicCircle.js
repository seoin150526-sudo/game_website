import Phaser from 'phaser';
import { MAGIC_CIRCLE, TIMELINE, DEPTH, GAME_WIDTH, GAME_HEIGHT, FONT_FAMILY } from '../config.js';
import { TEX } from '../gfx/placeholders.js';

const PURPLE = 0xb07cff;
const RED = 0xff4d5a;
const GOLD = 0xffd75e;

// 마법진 (게임의 차별화 요소)
// 1:00부터 60초마다 루미엔 근처에 나타나 20초 동안 유지된다.
// 안에서 총 5초를 버티면 강화 카드 3장 중 1장을 고른다. 안에 있는 동안은 받는 피해가 2배.
// 밖으로 나가면 진행도가 멈추고, 다시 들어가면 이어서 채워진다. 6:00 보스전에는 나오지 않는다.
export default class MagicCircle {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this.nextAt = MAGIC_CIRCLE.firstAt; // 다음에 나타날 게임 시각(초)
    this.circle = null; // 지금 떠 있는 마법진 { x, y, lifeLeft, progress }
    this.pendingRewards = 0; // 아직 고르지 않은 보상 카드 횟수
    this.completedCount = 0;
    this.spin = 0;

    // 그림: 바닥의 마법진 / 진행도 고리 / 위쪽 안내 글자 / 화면 밖일 때 방향 화살표
    this.floor = scene.add.graphics().setDepth(DEPTH.floorDecor + 20).setVisible(false);
    this.gauge = scene.add.graphics().setDepth(DEPTH.effects - 5).setVisible(false);
    this.label = scene.add
      .text(0, 0, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#d6b8ff',
        stroke: '#0d0b1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.effects + 5)
      .setVisible(false);
    this.arrow = scene.add.graphics().setScrollFactor(0).setDepth(DEPTH.ui - 2).setVisible(false);

    this.burst = scene.add
      .particles(0, 0, TEX.spark, {
        lifespan: 700,
        speed: { min: 60, max: 220 },
        scale: { start: 1.6, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [PURPLE, 0xd6b8ff, GOLD],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(DEPTH.effects + 2);

    scene.events.on('postupdate', this.draw, this);
    scene.events.once('shutdown', () => scene.events.off('postupdate', this.draw, this));
  }

  get isPlayerInside() {
    if (!this.circle) return false;
    return Math.hypot(this.player.x - this.circle.x, this.player.y - this.circle.y) <= MAGIC_CIRCLE.radius;
  }

  // 루미엔이 받는 피해 배율 (마법진 안이면 2배)
  get damageMultiplier() {
    return this.isPlayerInside ? MAGIC_CIRCLE.damageMultiplier : 1;
  }

  update(delta, seconds) {
    if (!this.circle && seconds >= this.nextAt) {
      this.nextAt += MAGIC_CIRCLE.interval;
      if (seconds < TIMELINE.bossTime) this.spawn();
    }
    if (!this.circle) return;

    const c = this.circle;
    c.lifeLeft -= delta;
    if (this.isPlayerInside && !this.player.isDead) c.progress += delta;

    if (c.progress >= MAGIC_CIRCLE.holdTime) {
      this.complete();
    } else if (c.lifeLeft <= 0) {
      this.expire();
    }
  }

  // 루미엔 근처의 빈자리(나무·바위가 없는 곳)에 나타난다.
  spawn() {
    const { min, max } = MAGIC_CIRCLE.spawnDistance;
    let spot = null;
    for (let tries = 0; tries < 12 && !spot; tries += 1) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Phaser.Math.Between(min, max);
      const x = this.player.x + Math.cos(angle) * dist;
      const y = this.player.y + Math.sin(angle) * dist;
      if (this.scene.physics.overlapCirc(x, y, MAGIC_CIRCLE.radius * 0.7, false, true).length === 0) spot = { x, y };
    }
    if (!spot) spot = { x: this.player.x + min, y: this.player.y };

    this.circle = { ...spot, lifeLeft: MAGIC_CIRCLE.lifetime, progress: 0 };
    this.floor.setPosition(spot.x, spot.y).setAlpha(0).setScale(0.3).setVisible(true);
    this.scene.tweens.add({ targets: this.floor, alpha: 1, scale: 1, duration: 400, ease: 'Back.easeOut' });
    this.gauge.setVisible(true);
    this.label.setVisible(true);
    this.showToast('마법진이 나타났다!', '#d6b8ff');
  }

  // 5초를 채웠다: 보라·금빛으로 터지고 보상 카드를 고른다.
  complete() {
    const { x, y } = this.circle;
    this.burst.emitParticleAt(x, y, 40);
    this.pendingRewards += 1;
    this.completedCount += 1;
    this.showToast('마법진 성공! 강화를 고르세요', '#ffd75e');
    this.clear();
  }

  // 20초가 지나도록 못 채웠다: 조용히 사라진다.
  expire() {
    this.showToast('마법진이 사라졌다…', '#8d89b3');
    this.clear();
  }

  clear() {
    this.circle = null;
    this.gauge.clear().setVisible(false);
    this.label.setVisible(false);
    this.arrow.clear().setVisible(false);
    this.scene.tweens.add({
      targets: this.floor,
      alpha: 0,
      scale: 1.3,
      duration: 300,
      onComplete: () => this.floor.setVisible(false),
    });
  }

  // 화면 위쪽 가운데에 잠깐 나타나는 알림 글자 (새 알림이 나오면 이전 알림은 지운다)
  showToast(message, color) {
    if (this.toast) {
      this.scene.tweens.killTweensOf(this.toast);
      this.toast.destroy();
    }
    const toast = this.scene.add
      .text(GAME_WIDTH / 2, 120, message, {
        fontFamily: FONT_FAMILY,
        fontSize: '26px',
        fontStyle: 'bold',
        color,
        stroke: '#0d0b1a',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.ui - 1)
      .setAlpha(0);
    this.scene.tweens.add({
      targets: toast,
      alpha: 1,
      y: 110,
      duration: 250,
      yoyo: true,
      hold: 1400,
      onComplete: () => {
        toast.destroy();
        if (this.toast === toast) this.toast = null;
      },
    });
    this.toast = toast;
  }

  // 매 프레임 그리기 (루미엔 위치가 확정된 뒤)
  draw(time) {
    if (!this.circle) return;
    const c = this.circle;
    const r = MAGIC_CIRCLE.radius;
    const inside = this.isPlayerInside;
    // 사라지기 5초 전부터는 깜빡여서 곧 사라진다는 것을 알린다.
    const fading = c.lifeLeft < 5000 && Math.floor(c.lifeLeft / 250) % 2 === 0;
    const color = inside ? RED : PURPLE;

    // 바닥 마법진: 천천히 도는 이중 원 + 룬 문양
    this.spin += 0.01;
    const f = this.floor;
    f.clear();
    f.setRotation(this.spin);
    f.fillStyle(color, inside ? 0.16 : 0.1).fillCircle(0, 0, r);
    f.lineStyle(3, color, fading ? 0.35 : 0.9).strokeCircle(0, 0, r);
    f.lineStyle(2, color, 0.6).strokeCircle(0, 0, r * 0.72);
    for (let i = 0; i < 8; i += 1) {
      const a = (Math.PI * 2 * i) / 8;
      f.fillStyle(color, 0.85).fillRect(Math.cos(a) * r * 0.86 - 3, Math.sin(a) * r * 0.86 - 3, 6, 6);
    }
    // 가운데 별 모양 (삼각형 두 개)
    f.lineStyle(2, color, 0.7);
    f.strokeTriangle(0, -r * 0.6, r * 0.52, r * 0.3, -r * 0.52, r * 0.3);
    f.strokeTriangle(0, r * 0.6, r * 0.52, -r * 0.3, -r * 0.52, -r * 0.3);

    // 진행도 고리: 바깥쪽에 금빛으로 시계 방향으로 찬다.
    const ratio = Math.min(1, c.progress / MAGIC_CIRCLE.holdTime);
    this.gauge.clear();
    this.gauge.lineStyle(6, 0x0d0b1a, 0.6).strokeCircle(c.x, c.y, r + 8);
    if (ratio > 0) {
      this.gauge
        .lineStyle(6, GOLD, 1)
        .beginPath()
        .arc(c.x, c.y, r + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio)
        .strokePath();
    }

    // 위쪽 안내 글자
    const left = Math.max(0, (MAGIC_CIRCLE.holdTime - c.progress) / 1000).toFixed(1);
    this.label.setPosition(c.x, c.y - r - 16);
    if (inside) this.label.setText(`피해 2배! 버티기 ${left}초`).setColor('#ff7a85');
    else this.label.setText(`마법진 · ${left}초 버티면 강화`).setColor('#d6b8ff');

    this.drawArrow(time);
  }

  // 마법진이 화면 밖이면 화면 가장자리에 그쪽을 가리키는 화살표를 그린다.
  drawArrow(time) {
    const view = this.scene.cameras.main.worldView;
    const c = this.circle;
    const visible =
      c.x + MAGIC_CIRCLE.radius > view.x && c.x - MAGIC_CIRCLE.radius < view.right &&
      c.y + MAGIC_CIRCLE.radius > view.y && c.y - MAGIC_CIRCLE.radius < view.bottom;
    this.arrow.clear();
    if (visible) {
      this.arrow.setVisible(false);
      return;
    }
    this.arrow.setVisible(true);
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const angle = Math.atan2(c.y - view.centerY, c.x - view.centerX);
    // 화면 가운데에서 그 방향으로 뻗다가 가장자리(여백 40px)에 닿는 점
    const margin = 40;
    const sx = Math.cos(angle);
    const sy = Math.sin(angle);
    const scale = Math.min(
      sx !== 0 ? (cx - margin) / Math.abs(sx) : Infinity,
      sy !== 0 ? (cy - margin) / Math.abs(sy) : Infinity,
    );
    const ax = cx + sx * scale;
    const ay = cy + sy * scale;
    const pulse = 0.6 + 0.4 * Math.sin(time * 0.01);
    const tip = { x: ax + sx * 14, y: ay + sy * 14 };
    const side = { x: -sy * 11, y: sx * 11 };
    this.arrow.fillStyle(PURPLE, pulse).fillTriangle(
      tip.x, tip.y,
      ax - sx * 6 + side.x, ay - sy * 6 + side.y,
      ax - sx * 6 - side.x, ay - sy * 6 - side.y,
    );
    this.arrow.fillStyle(PURPLE, 0.25 * pulse).fillCircle(ax, ay, 18);
  }
}
