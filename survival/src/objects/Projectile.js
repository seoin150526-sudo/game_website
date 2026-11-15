import Phaser from 'phaser';
import { DEPTH } from '../config.js';

// 날아가는 투사체 하나 (파이어볼 등). 사라진 투사체는 숨겨 두었다가 재사용한다.
// (Image가 아닌 Sprite를 쓰는 이유: Sprite만 매 프레임 preUpdate가 자동으로 불린다)
export default class Projectile extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture) {
    super(scene, x, y, texture);
  }

  // options: { texture, speed, maxDistance, radius, damage, trail, burn, pierce }
  fire(x, y, dirX, dirY, options) {
    this.setTexture(options.texture);
    this.enableBody(true, x, y, true, true);
    this.body.setCircle(options.radius, this.width / 2 - options.radius, this.height / 2 - options.radius);
    this.setVelocity(dirX * options.speed, dirY * options.speed);
    this.setRotation(Math.atan2(dirY, dirX));
    this.setDepth(DEPTH.effects);

    this.damage = options.damage;
    this.burn = options.burn || null; // { time, dps } 이면 맞은 적에게 발화
    this.pierce = Boolean(options.pierce); // true면 맞아도 사라지지 않고 뚫고 지나간다
    this.hitEnemies = new Set(); // 뚫고 지나가는 투사체가 이미 맞힌 몬스터 (같은 몬스터를 두 번 때리지 않게)
    this.speed = options.speed;
    this.maxDistance = options.maxDistance;
    this.travelled = 0;
    this.trail = options.trail; // 꼬리 입자를 뿌릴 파티클 (없어도 됨)
    this.trailTimer = 0;
    return this;
  }

  despawn() {
    this.disableBody(true, true);
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    this.travelled += (this.speed * delta) / 1000;
    if (this.travelled >= this.maxDistance) {
      this.despawn();
      return;
    }

    // 30ms마다 작은 빛 입자를 떨어뜨려 꼬리를 만든다.
    if (this.trail) {
      this.trailTimer -= delta;
      if (this.trailTimer <= 0) {
        this.trailTimer = 30;
        this.trail.emitParticleAt(this.x, this.y, 1);
      }
    }
  }
}
