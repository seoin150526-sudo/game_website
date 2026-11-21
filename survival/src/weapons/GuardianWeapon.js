import Weapon from './Weapon.js';
import { WEAPONS, DEPTH } from '../config.js';
import { TEX } from '../gfx/placeholders.js';

// 수호자 (레벨업 카드로 얻음)
// 15초마다 5초 동안 수리검이 루미엔 주위를 돈다. 닿은 몬스터에게 피해 10을 주고 바깥으로 밀어낸다.
// 수리검 수: Lv1 2개 → Lv5 6개
// Lv5(최종 강화): 맞은 적 이동 속도 30% 감소 + 붉은 수리검
export default class GuardianWeapon extends Weapon {
  constructor(scene, player, enemies) {
    super(scene, player, enemies, WEAPONS.guardian);
    this.clock = 0; // 이 무기만의 시계 (ms). 게임이 멈추면 같이 멈춘다
    this.cycleLeft = 0; // 다음에 돌기 시작할 때까지 남은 시간 (얻자마자 바로 돈다)
    this.activeLeft = 0; // 돌고 있는 남은 시간
    this.angle = 0;
    this.blades = [];
    this.hitCount = 0;

    // 물리 계산이 끝나 루미엔 위치가 확정된 뒤에 수리검을 옮겨야 흔들리지 않는다.
    scene.events.on('postupdate', this.placeBlades, this);
    scene.events.once('shutdown', () => scene.events.off('postupdate', this.placeBlades, this));
  }

  get isRed() {
    return Boolean(this.levelStats.red);
  }

  get icon() {
    return this.isRed ? TEX.iconGuardianRed : TEX.iconGuardian;
  }

  get isActive() {
    return this.activeLeft > 0;
  }

  // 레벨이 오르면 도는 중인 수리검 수를 바로 늘린다.
  onLevelChange() {
    if (this.isActive) this.createBlades();
  }

  update(delta) {
    this.clock += delta;
    this.cycleLeft -= delta;
    if (this.cycleLeft <= 0 && !this.player.isDead) this.activate();
    if (!this.isActive) return;

    this.activeLeft -= delta;
    if (this.activeLeft <= 0) {
      this.deactivate();
      return;
    }
    this.angle += (this.def.orbitSpeed * delta) / 1000;
    this.checkHits();
  }

  activate() {
    this.cycleLeft = this.def.cycle * this.player.cooldownMultiplier; // 쿨타임 감소 카드만큼 짧아짐
    this.activeLeft = this.def.duration;
    this.createBlades();
  }

  // 수리검 그림을 지금 레벨의 개수만큼 만든다. (작게 시작해서 커지며 나타난다)
  createBlades() {
    this.blades.forEach((blade) => blade.destroy());
    const texture = this.isRed ? TEX.shurikenRed : TEX.shuriken;
    this.blades = [];
    for (let i = 0; i < this.levelStats.count; i += 1) {
      const blade = this.scene.add.image(this.player.x, this.player.y, texture).setDepth(DEPTH.effects).setScale(0.2);
      this.scene.tweens.add({ targets: blade, scale: 1, duration: 200, ease: 'Back.easeOut' });
      this.blades.push(blade);
    }
    this.placeBlades();
  }

  // 5초가 끝나면 작아지며 사라진다.
  deactivate() {
    const old = this.blades;
    this.blades = [];
    this.scene.tweens.add({
      targets: old,
      scale: 0,
      alpha: 0,
      duration: 200,
      onComplete: () => old.forEach((blade) => blade.destroy()),
    });
  }

  // i번째 수리검의 위치 (같은 간격으로 원 위에 놓인다)
  bladePosition(i) {
    const a = this.angle + (Math.PI * 2 * i) / this.levelStats.count;
    return {
      x: this.player.x + Math.cos(a) * this.def.orbitRadius,
      y: this.player.y + Math.sin(a) * this.def.orbitRadius,
    };
  }

  placeBlades() {
    this.blades.forEach((blade, i) => {
      const p = this.bladePosition(i);
      blade.setPosition(p.x, p.y);
      blade.setRotation(this.angle * 3); // 수리검 자체도 빙글빙글 돈다
    });
  }

  checkHits() {
    const { hitRadius, hitCooldown, damage, knockback, slowRatio } = this.def;
    const slow = Boolean(this.levelStats.slow);
    const count = this.levelStats.count;

    for (let i = 0; i < count; i += 1) {
      const p = this.bladePosition(i);
      this.enemies.getChildren().forEach((enemy) => {
        if (!enemy.active) return;
        const reach = hitRadius + enemy.stats.radius;
        if (Math.abs(enemy.x - p.x) > reach || Math.abs(enemy.y - p.y) > reach) return;
        if (Math.hypot(enemy.x - p.x, enemy.y - p.y) > reach) return;
        // 같은 몬스터는 0.3초 안에 다시 맞지 않는다 (수리검 여러 개가 동시에 닿아도 한 번)
        const last = enemy.hitTimes.guardian;
        if (last !== undefined && this.clock - last < hitCooldown) return;
        enemy.hitTimes.guardian = this.clock;
        this.hitCount += 1;

        if (enemy.takeDamage(damage)) {
          this.scene.onEnemyKilled(enemy);
          return;
        }
        // 루미엔 반대쪽(바깥)으로 밀어낸다.
        const dx = enemy.x - this.player.x;
        const dy = enemy.y - this.player.y;
        const length = Math.hypot(dx, dy) || 1;
        enemy.knockback(dx / length, dy / length, knockback.distance, knockback.time);
        if (slow) enemy.slow(slowRatio);
      });
    }
  }
}
