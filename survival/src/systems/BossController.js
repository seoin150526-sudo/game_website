import Phaser from 'phaser';
import { BOSS, DEPTH } from '../config.js';
import { TEX } from '../gfx/placeholders.js';
import Projectile from '../objects/Projectile.js';

// 종말의 군주의 공격을 맡는다. (이동·피해 받기는 일반 몬스터와 같은 Enemy가 처리)
// - 일반 공격: 2초마다 루미엔 쪽으로 붉고 검은 에너지볼 4개를 부채꼴로 한꺼번에
// - 특수 공격: 8초마다 돌진 + 360도 검기 18개
//   1) 경고(1초): 멈춰서 돌진할 경로와 도착 지점을 붉게 보여준다. (경고가 시작될 때의 루미엔 위치를 향함)
//   2) 돌진: 그 지점까지 빠르게 달려간다. (몸에 닿으면 접촉 피해)
//   3) 폭발: 도착하면 사방(360도)으로 검기 18개를 날린다.
export default class BossController {
  constructor(scene, boss, player) {
    this.scene = scene;
    this.boss = boss;
    this.player = player;
    this.introLeft = BOSS.introTime; // 등장 연출 동안은 공격하지 않는다
    this.ballLeft = BOSS.energyBall.interval;
    this.specialLeft = BOSS.special.interval;
    this.state = 'chase'; // 'chase' 쫓기 / 'warn' 경고 / 'dash' 돌진
    this.stateLeft = 0;
    this.target = null; // 돌진 도착 지점
    this.ballsFired = 0;
    this.specialsDone = 0;

    this.projectiles = scene.physics.add.group({ classType: Projectile, maxSize: 120 });
    this.warning = scene.add.graphics().setDepth(DEPTH.effects - 4);
    this.trail = scene.add
      .particles(0, 0, TEX.spark, {
        lifespan: 300,
        speed: { min: 4, max: 16 },
        scale: { start: 1.1, end: 0 },
        alpha: { start: 0.8, end: 0 },
        tint: [0xff2a3a, 0x7a0f14, 0x15101f],
        emitting: false,
      })
      .setDepth(DEPTH.effects - 1);
    this.burst = scene.add
      .particles(0, 0, TEX.spark, {
        lifespan: 500,
        speed: { min: 120, max: 320 },
        scale: { start: 1.8, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0xff2a3a, 0xff7a85, 0x15101f],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(DEPTH.effects + 1);
  }

  // 이전 이름과의 호환 (경고 중인지)
  get isWarning() {
    return this.state === 'warn';
  }

  update(delta) {
    const boss = this.boss;
    if (!boss.active || boss.hp <= 0) {
      this.warning.clear();
      return;
    }
    if (this.introLeft > 0) {
      this.introLeft -= delta;
      return;
    }

    if (this.state === 'warn') {
      this.stateLeft -= delta;
      this.drawWarning();
      if (this.stateLeft <= 0) this.startDash();
      return;
    }
    if (this.state === 'dash') {
      this.stateLeft -= delta;
      if (this.stateLeft <= 0) this.finishDash();
      return;
    }

    // 쫓는 동안: 에너지볼과 특수 공격 대기
    this.ballLeft -= delta;
    if (this.ballLeft <= 0) {
      this.ballLeft += BOSS.energyBall.interval;
      this.fireEnergyBalls();
    }
    this.specialLeft -= delta;
    if (this.specialLeft <= 0) {
      this.specialLeft += BOSS.special.interval;
      this.startWarning();
    }
  }

  // 에너지볼 여러 개(config의 count, 지금 5개)를 루미엔 쪽으로 부채꼴로 한꺼번에. 가운데 공이 루미엔을 정확히 노린다
  fireEnergyBalls() {
    const b = BOSS.energyBall;
    const { x, y } = this.staffTip();
    const center = Math.atan2(this.player.y - y, this.player.x - x);
    const spread = Phaser.Math.DegToRad(b.spread);
    for (let i = 0; i < b.count; i += 1) {
      const angle = center + (i - (b.count - 1) / 2) * spread;
      this.launch(x, y, angle, TEX.energyBall, b, this.trail);
    }
    this.ballsFired += b.count;
  }

  // 1) 경고: 멈추고, 지금 루미엔이 있는 곳(최대 거리까지)을 도착 지점으로 정한다.
  startWarning() {
    const s = BOSS.special;
    const boss = this.boss;
    const dx = this.player.x - boss.x;
    const dy = this.player.y - boss.y;
    const dist = Math.min(Math.hypot(dx, dy), s.dashMaxDistance);
    const angle = Math.atan2(dy, dx);
    this.target = { x: boss.x + Math.cos(angle) * dist, y: boss.y + Math.sin(angle) * dist, angle, dist };
    this.state = 'warn';
    this.stateLeft = s.warnTime;
    boss.speed = 0;
    this.drawWarning();
  }

  // 2) 돌진: 도착 지점까지 빠르게 달린다.
  startDash() {
    const s = BOSS.special;
    const { angle, dist } = this.target;
    const duration = (dist / s.dashSpeed) * 1000;
    this.warning.clear();
    this.boss.dash(Math.cos(angle), Math.sin(angle), s.dashSpeed, duration);
    this.state = 'dash';
    this.stateLeft = duration;
  }

  // 3) 도착: 사방으로 검기 18개를 날리고 다시 쫓기 시작한다.
  finishDash() {
    const s = BOSS.special;
    const boss = this.boss;
    // 검기는 보스 몸 바깥쪽(30px)에서 출발해 사방으로 퍼진다.
    const startRadius = boss.stats.radius;
    for (let i = 0; i < s.burstCount; i += 1) {
      const angle = (Math.PI * 2 * i) / s.burstCount;
      const sx = boss.x + Math.cos(angle) * startRadius;
      const sy = boss.y + Math.sin(angle) * startRadius;
      this.launch(sx, sy, angle, TEX.bossWave, s, null);
    }
    this.burst.emitParticleAt(boss.x, boss.y, 40);
    this.scene.shake(220, 0.007);
    this.specialsDone += 1;
    this.state = 'chase';
    boss.speed = boss.stats.speed;
  }

  launch(x, y, angle, texture, stats, trail) {
    const p = this.projectiles.get(x, y);
    if (!p) return;
    p.fire(x, y, Math.cos(angle), Math.sin(angle), {
      texture,
      speed: stats.speed,
      maxDistance: stats.maxDistance,
      radius: stats.radius,
      damage: stats.damage,
      trail,
    });
  }

  // 지팡이 끝(붉은 보석) 위치
  staffTip() {
    const side = this.boss.flipX ? -1 : 1;
    return { x: this.boss.x + 28 * side, y: this.boss.y - 36 };
  }

  // 돌진 경로(붉은 띠)와 도착 지점(검기가 퍼질 원과 18방향 표시). 돌진이 가까울수록 진해진다.
  drawWarning() {
    const s = BOSS.special;
    const g = this.warning;
    const { x, y } = this.boss;
    const t = this.target;
    const progress = 1 - this.stateLeft / s.warnTime;
    const blink = Math.floor(this.stateLeft / 120) % 2 === 0 ? 1 : 0.6;
    g.clear();
    // 돌진 경로
    g.lineStyle(60, 0xff2a3a, (0.1 + 0.15 * progress) * blink).lineBetween(x, y, t.x, t.y);
    g.lineStyle(3, 0xff4d5a, (0.5 + 0.5 * progress) * blink).lineBetween(x, y, t.x, t.y);
    // 도착 지점: 검기 18개가 퍼져 나갈 방향
    g.lineStyle(3, 0xff4d5a, (0.5 + 0.5 * progress) * blink).strokeCircle(t.x, t.y, 34);
    for (let i = 0; i < s.burstCount; i += 1) {
      const a = (Math.PI * 2 * i) / s.burstCount;
      const r1 = 40;
      const r2 = 40 + 50 * progress;
      g.lineStyle(2, 0xff2a3a, (0.3 + 0.5 * progress) * blink).lineBetween(
        t.x + Math.cos(a) * r1,
        t.y + Math.sin(a) * r1,
        t.x + Math.cos(a) * r2,
        t.y + Math.sin(a) * r2,
      );
    }
  }

  destroy() {
    this.warning.clear();
    this.projectiles.getChildren().forEach((p) => p.active && p.despawn());
  }
}
