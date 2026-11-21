import Weapon from './Weapon.js';
import { WEAPONS, DEPTH } from '../config.js';
import { TEX } from '../gfx/placeholders.js';
import Projectile from '../objects/Projectile.js';

// 루나 슬래셔 (레벨업 카드로 얻음)
// 6초마다 루미엔 주변 60px을 원형으로 한 바퀴 베고(피해 20), 바깥쪽으로 검기를 날린다.
// 검기 수: Lv1 1개 → Lv5 5개 (보고 있는 방향으로 부채꼴, 차례로 발사). 검기는 몬스터를 뚫고 지나간다.
// Lv5(최종 강화): 원형 베기에 맞은 적의 공격력 50% 약화 + 보라색 검
export default class SlasherWeapon extends Weapon {
  constructor(scene, player, enemies) {
    super(scene, player, enemies, WEAPONS.slasher);
    this.cooldownLeft = 0; // 얻자마자 한 번 벤다
    this.swingCount = 0;
    this.projectiles = scene.physics.add.group({ classType: Projectile, maxSize: 40 });
  }

  get isPurple() {
    return Boolean(this.levelStats.purple);
  }

  get icon() {
    return this.isPurple ? TEX.iconSlasherPurple : TEX.iconSlasher;
  }

  update(delta) {
    this.cooldownLeft = Math.max(0, this.cooldownLeft - delta);
    if (this.cooldownLeft > 0 || this.player.isDead) return;
    this.swing();
    this.cooldownLeft = this.def.cooldown * this.player.cooldownMultiplier;
  }

  swing() {
    this.swingCount += 1;
    const { x, y } = this.player;
    this.player.playAttack();
    this.playSwingEffect();

    // 원형 베기: 몬스터 몸이 30px 원에 닿으면 맞는다.
    const weaken = Boolean(this.levelStats.weaken);
    this.enemies.getChildren().forEach((enemy) => {
      if (!enemy.active) return;
      if (Math.hypot(enemy.x - x, enemy.y - y) > this.def.range + enemy.stats.radius) return;
      if (enemy.takeDamage(this.def.damage)) {
        this.scene.onEnemyKilled(enemy);
        return;
      }
      if (weaken) enemy.weaken(this.def.weakenRatio);
    });

    // 검기: 0.15초마다 하나씩 차례로, 가까운 몬스터를 자동으로 노려서 날린다. (2026-11-15 변경)
    // i번째 검기는 그 순간 i번째로 가까운 몬스터를 노린다. 몬스터가 검기보다 적으면 가까운 몬스터부터
    // 다시 차례로 노린다. 날아갈 거리 안에 몬스터가 없으면 전처럼 보는 방향으로 부채꼴.
    // 각 검기는 날아가는 순간의 루미엔 위치에서 출발한다. (게임 시계를 써서 일시정지하면 같이 멈춘다)
    const count = this.levelStats.waves;
    const spread = (this.def.waveSpread * Math.PI) / 180;
    for (let i = 0; i < count; i += 1) {
      const shoot = () => {
        if (this.player.isDead) return;
        const { x: px, y: py, facing } = this.player;
        const targets = this.findNearestEnemies(count);
        let angle;
        if (targets.length > 0) {
          const target = targets[i % targets.length];
          angle = Math.atan2(target.y - py, target.x - px);
        } else {
          angle = Math.atan2(facing.y, facing.x) + (i - (count - 1) / 2) * spread;
        }
        this.launchWave(px, py, Math.cos(angle), Math.sin(angle));
      };
      if (i === 0) shoot();
      else this.scene.time.delayedCall(i * this.def.waveInterval, shoot);
    }
  }

  // 검기가 닿을 수 있는 거리 안의 몬스터를 가까운 순서로 count마리까지
  findNearestEnemies(count) {
    const { x, y } = this.player;
    const range2 = this.def.wave.maxDistance * this.def.wave.maxDistance;
    const list = [];
    this.enemies.getChildren().forEach((enemy) => {
      if (!enemy.active) return;
      const d2 = (enemy.x - x) ** 2 + (enemy.y - y) ** 2;
      if (d2 < range2) list.push({ enemy, d2 });
    });
    list.sort((a, b) => a.d2 - b.d2);
    return list.slice(0, count).map((item) => item.enemy);
  }

  launchWave(x, y, dirX, dirY) {
    const wave = this.projectiles.get(x, y);
    if (!wave) return;
    const stats = this.def.wave;
    wave.fire(x + dirX * 16, y + dirY * 16, dirX, dirY, {
      texture: this.isPurple ? TEX.wavePurple : TEX.wave,
      speed: stats.speed,
      maxDistance: stats.maxDistance,
      radius: stats.radius,
      damage: stats.damage,
      pierce: true, // 몬스터를 뚫고 지나간다 (한 몬스터는 한 번만 맞음)
    });
  }

  // 검이 루미엔 주위를 한 바퀴 돌고, 지나간 자리에 빛의 궤적이 남는다.
  playSwingEffect() {
    const scene = this.scene;
    const player = this.player;
    const color = this.isPurple ? 0xb07cff : 0x5ab4ff;
    const sword = scene.add.image(player.x, player.y, this.isPurple ? TEX.swordPurple : TEX.sword).setDepth(DEPTH.effects);
    sword.setOrigin(0, 0.5); // 손잡이 쪽을 루미엔에게 두고 돈다
    const trail = scene.add.graphics().setDepth(DEPTH.effects - 1);
    const start = player.flipX ? Math.PI : 0;
    const reach = this.def.range + 4;
    // 검 끝이 베는 범위 끝에 닿도록 검을 길게 늘린다. (그림은 32px, 루미엔 중심에서 6px 떨어져 시작)
    sword.setScale((reach - 6) / 32, 1.4);

    scene.tweens.addCounter({
      from: 0,
      to: Math.PI * 2,
      duration: this.def.swingTime,
      onUpdate: (tween) => {
        const turned = tween.getValue();
        const angle = start + turned;
        sword.setPosition(player.x + Math.cos(angle) * 6, player.y + Math.sin(angle) * 6).setRotation(angle);
        trail.clear();
        trail.lineStyle(10, color, 0.35).beginPath().arc(player.x, player.y, reach, start, angle).strokePath();
        trail.lineStyle(3, 0xffffff, 0.6).beginPath().arc(player.x, player.y, reach + 2, Math.max(start, angle - 1.2), angle).strokePath();
      },
      onComplete: () => {
        sword.destroy();
        scene.tweens.add({ targets: trail, alpha: 0, duration: 160, onComplete: () => trail.destroy() });
      },
    });
  }
}
