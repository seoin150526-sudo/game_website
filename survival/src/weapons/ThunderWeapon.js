import Phaser from 'phaser';
import Weapon from './Weapon.js';
import { WEAPONS, DEPTH } from '../config.js';
import { TEX, YELLOW_BOLT, BLUE_BOLT } from '../gfx/placeholders.js';

// 썬더볼트 (레벨업 카드로 얻음)
// 8초마다 화면 안의 무작위 몬스터에게 하늘에서 번개가 떨어진다. 피해 25 + 6초 감전(움직이지 못함)
// 번개 수: Lv1 1개 → Lv5 5개 (서로 다른 몬스터)
// Lv5(최종 강화): 번개가 파란색으로 바뀐다
export default class ThunderWeapon extends Weapon {
  constructor(scene, player, enemies) {
    super(scene, player, enemies, WEAPONS.thunder);
    this.cooldownLeft = 0; // 얻자마자 한 번 떨어진다
    this.strikeCount = 0;

    // 번개가 떨어진 자리에서 튀는 불꽃 (노란색 / 파란색)
    const makeSparks = (tint) =>
      scene.add
        .particles(0, 0, TEX.spark, {
          lifespan: 320,
          speed: { min: 60, max: 180 },
          scale: { start: 1.3, end: 0 },
          alpha: { start: 1, end: 0 },
          tint,
          blendMode: 'ADD',
          emitting: false,
        })
        .setDepth(DEPTH.effects);
    this.yellowSparks = makeSparks([YELLOW_BOLT[0], YELLOW_BOLT[1]]);
    this.blueSparks = makeSparks([BLUE_BOLT[0], BLUE_BOLT[1]]);

    // 감전된 몬스터 몸에서 튀는 작은 전기 (Enemy.js가 사용)
    scene.stunParticles = scene.add
      .particles(0, 0, TEX.spark, {
        lifespan: 180,
        speed: { min: 20, max: 60 },
        scale: { start: 0.8, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [YELLOW_BOLT[0], YELLOW_BOLT[1]],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(DEPTH.effects - 2);
  }

  get isBlue() {
    return Boolean(this.levelStats.blue);
  }

  get icon() {
    return this.isBlue ? TEX.iconThunderBlue : TEX.iconThunder;
  }

  update(delta) {
    this.cooldownLeft = Math.max(0, this.cooldownLeft - delta);
    if (this.cooldownLeft > 0 || this.player.isDead) return;

    const targets = this.pickTargets(this.levelStats.bolts);
    if (targets.length === 0) return; // 화면에 몬스터가 없으면 나타날 때까지 기다린다
    this.player.playAttack();
    targets.forEach((enemy) => this.strike(enemy));
    this.cooldownLeft = this.def.cooldown * this.player.cooldownMultiplier;
  }

  // 화면 안에 보이는 몬스터 중에서 서로 다른 몬스터를 무작위로 count마리
  pickTargets(count) {
    const view = this.scene.cameras.main.worldView;
    const m = this.def.strikeMargin;
    const visible = this.enemies.getChildren().filter(
      (enemy) =>
        enemy.active &&
        enemy.x > view.x + m &&
        enemy.x < view.right - m &&
        enemy.y > view.y + m &&
        enemy.y < view.bottom - m,
    );
    return Phaser.Utils.Array.Shuffle(visible).slice(0, count);
  }

  strike(enemy) {
    this.strikeCount += 1;
    const { x, y } = enemy;
    this.playBoltEffect(x, y);
    if (enemy.takeDamage(this.def.damage)) {
      this.scene.onEnemyKilled(enemy);
      return;
    }
    enemy.stun(this.def.stunTime);
  }

  // 화면 위쪽에서 몬스터까지 지그재그 번개가 내리꽂히고, 떨어진 자리가 번쩍인다.
  playBoltEffect(x, y) {
    const scene = this.scene;
    const [light, bolt, edge] = this.isBlue ? BLUE_BOLT : YELLOW_BOLT;
    const top = scene.cameras.main.worldView.y - 20;

    // 지그재그 점들 (위에서 아래로)
    const points = [];
    const steps = 9;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const jitter = i === 0 || i === steps ? 0 : Phaser.Math.Between(-18, 18);
      points.push({ x: x + jitter, y: Phaser.Math.Linear(top, y, t) });
    }

    const g = scene.add.graphics().setDepth(DEPTH.effects + 1).setBlendMode('ADD');
    const drawLine = (width, color, alpha) => {
      g.lineStyle(width, color, alpha).beginPath().moveTo(points[0].x, points[0].y);
      points.slice(1).forEach((p) => g.lineTo(p.x, p.y));
      g.strokePath();
    };
    drawLine(10, edge, 0.35);
    drawLine(5, bolt, 0.9);
    drawLine(2, light, 1);
    g.fillStyle(bolt, 0.5).fillCircle(x, y, 22);
    g.fillStyle(light, 0.9).fillCircle(x, y, 8);

    scene.tweens.add({ targets: g, alpha: 0, duration: 260, ease: 'Quad.easeIn', onComplete: () => g.destroy() });
    (this.isBlue ? this.blueSparks : this.yellowSparks).emitParticleAt(x, y, 14);
  }
}
