import { FIRE_STORM, DEPTH } from '../config.js';
import { TEX } from '../gfx/placeholders.js';

// 루미엔 고유 능력: 화염 폭풍 (스페이스바)
// 루미엔 주변 120px 안의 몬스터에게 피해 20을 주고, 바깥으로 밀어내고, 2초 동안 불태운다.
// 재사용 대기시간 15초.
export default class FireStorm {
  constructor(scene, player, enemies) {
    this.scene = scene;
    this.player = player;
    this.enemies = enemies;
    this.cooldownLeft = 0;
    this.castCount = 0;

    // 퍼져 나가는 불꽃 입자
    this.flames = scene.add
      .particles(0, 0, TEX.spark, {
        lifespan: { min: 300, max: 520 },
        speed: { min: 140, max: 300 },
        scale: { start: 1.6, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0xd9381e, 0xff8a2b, 0xffd75e, 0xff5a1f],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(DEPTH.effects);
  }

  get isReady() {
    return this.cooldownLeft <= 0;
  }

  // 0이면 사용 가능, 1이면 방금 사용함
  get cooldownRatio() {
    return this.cooldownLeft / FIRE_STORM.cooldown;
  }

  update(delta) {
    this.cooldownLeft = Math.max(0, this.cooldownLeft - delta);
  }

  // 사용했으면 true (대기시간 중이면 false)
  cast() {
    if (!this.isReady || this.player.isDead) return false;
    this.cooldownLeft = FIRE_STORM.cooldown;
    this.castCount += 1;

    const { x, y } = this.player;
    this.playEffect(x, y);

    // 범위 안의 몬스터 찾기 (몬스터 몸이 원에 조금이라도 닿으면 포함)
    const targets = this.enemies.getChildren().filter((enemy) => {
      if (!enemy.active) return false;
      return Math.hypot(enemy.x - x, enemy.y - y) <= FIRE_STORM.radius + enemy.stats.radius;
    });

    targets.forEach((enemy) => {
      const dx = enemy.x - x;
      const dy = enemy.y - y;
      const length = Math.hypot(dx, dy) || 1;
      if (enemy.takeDamage(FIRE_STORM.damage)) {
        this.scene.onEnemyKilled(enemy);
        return;
      }
      enemy.knockback(dx / length, dy / length, FIRE_STORM.knockback, FIRE_STORM.knockbackTime);
      enemy.applyBurn(FIRE_STORM.burnTime, FIRE_STORM.burnDps);
    });

    this.scene.shake(140, 0.004);
    return true;
  }

  playEffect(x, y) {
    const scene = this.scene;
    // 주황색 불길이 원형으로 퍼진다.
    const blast = scene.add
      .circle(x, y, FIRE_STORM.radius, 0xff7a2f, 0.45)
      .setBlendMode('ADD')
      .setDepth(DEPTH.effects - 2)
      .setScale(0.15);
    scene.tweens.add({
      targets: blast,
      scale: 1,
      alpha: 0,
      duration: 380,
      ease: 'Cubic.easeOut',
      onComplete: () => blast.destroy(),
    });

    // 바깥 테두리 (범위가 어디까지인지 보여준다)
    const ring = scene.add
      .circle(x, y, FIRE_STORM.radius)
      .setStrokeStyle(4, 0xffd75e)
      .setDepth(DEPTH.effects - 1)
      .setScale(0.15);
    scene.tweens.add({
      targets: ring,
      scale: 1,
      duration: 260,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        scene.tweens.add({ targets: ring, alpha: 0, duration: 200, onComplete: () => ring.destroy() });
      },
    });

    this.flames.emitParticleAt(x, y, 50);
  }
}
