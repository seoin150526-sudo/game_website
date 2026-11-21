import Weapon from './Weapon.js';
import { WEAPONS, DEPTH } from '../config.js';
import { TEX } from '../gfx/placeholders.js';
import Projectile from '../objects/Projectile.js';

const BLUE_TRAIL = [0x5ab4ff, 0x9fd8ff, 0x3f8cff];
const PURPLE_TRAIL = [0xb07cff, 0xd6b8ff, 0x7b3fc4];

// 시작 무기: 푸른 파이어볼
// 0.8초마다 가까운 몬스터부터 투사체 수만큼 서로 다른 몬스터를 노려 발사한다.
// 근처에 몬스터가 없으면 기다렸다가, 몬스터가 들어오는 즉시 발사한다.
// Lv5(최종 강화): 맞은 적에게 발화 + 보라색 파이어볼
export default class FireballWeapon extends Weapon {
  constructor(scene, player, enemies) {
    super(scene, player, enemies, WEAPONS.fireball);
    this.cooldownLeft = 0;
    this.shotsFired = 0;

    this.projectiles = scene.physics.add.group({ classType: Projectile, maxSize: 100 });

    // 파이어볼 뒤를 따라가는 작은 입자 (파란색 / 최종 강화 후 보라색)
    const makeTrail = (tint) =>
      scene.add
        .particles(0, 0, TEX.spark, {
          lifespan: 280,
          speed: { min: 4, max: 18 },
          scale: { start: 1, end: 0 },
          alpha: { start: 0.8, end: 0 },
          tint,
          blendMode: 'ADD',
          emitting: false,
        })
        .setDepth(DEPTH.effects - 1);
    this.blueTrail = makeTrail(BLUE_TRAIL);
    this.purpleTrail = makeTrail(PURPLE_TRAIL);
  }

  get trail() {
    return this.isPurple ? this.purpleTrail : this.blueTrail;
  }

  get isPurple() {
    return Boolean(this.levelStats.purple);
  }

  get icon() {
    return this.isPurple ? TEX.iconFireballPurple : TEX.iconFireball;
  }

  update(delta) {
    this.cooldownLeft = Math.max(0, this.cooldownLeft - delta);
    if (this.cooldownLeft > 0) return;

    const targets = this.findNearestEnemies(this.levelStats.projectiles);
    if (targets.length === 0) return;

    this.fireAt(targets);
    this.cooldownLeft = this.def.cooldown * this.player.cooldownMultiplier;
  }

  // 사거리 안의 몬스터를 가까운 순서로 count마리까지
  findNearestEnemies(count) {
    const { x, y } = this.player;
    const range2 = this.def.targetRange * this.def.targetRange;
    const list = [];
    this.enemies.getChildren().forEach((enemy) => {
      if (!enemy.active) return;
      const d2 = (enemy.x - x) ** 2 + (enemy.y - y) ** 2;
      if (d2 < range2) list.push({ enemy, d2 });
    });
    list.sort((a, b) => a.d2 - b.d2);
    return list.slice(0, count).map((item) => item.enemy);
  }

  fireAt(targets) {
    // 지팡이 끝(루미엔이 보는 쪽 위)에서 발사한다.
    const startX = this.player.x + (this.player.flipX ? -10 : 10);
    const startY = this.player.y - 8;
    const count = this.levelStats.projectiles;
    this.player.playAttack();
    const spread = (this.def.spreadAngle * Math.PI) / 180;

    for (let i = 0; i < count; i += 1) {
      const target = targets[i % targets.length];
      let angle = Math.atan2(target.y - startY, target.x - startX);
      // 노릴 몬스터가 모자라서 같은 몬스터를 또 노리면 좌우로 번갈아 벌려서 쏜다.
      const round = Math.floor(i / targets.length);
      if (round > 0) angle += spread * Math.ceil(round / 2) * (round % 2 ? 1 : -1);
      this.launch(startX, startY, Math.cos(angle), Math.sin(angle));
    }
  }

  launch(x, y, dirX, dirY) {
    const projectile = this.projectiles.get(x, y);
    if (!projectile) return;
    projectile.fire(x, y, dirX, dirY, {
      texture: this.isPurple ? TEX.fireballPurple : TEX.fireball,
      speed: this.def.speed,
      maxDistance: this.def.maxDistance,
      radius: this.def.radius,
      damage: this.def.damage,
      trail: this.trail,
      burn: this.levelStats.burn ? this.def.burn : null,
    });
    this.shotsFired += 1;
  }
}
