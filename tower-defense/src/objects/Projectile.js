// 목표를 따라가는 투사체 (물줄기, 먹물). 닿으면 onHit(target)을 부른다.
export default class Projectile {
  constructor(scene, x, y, target, speed, texture, onHit) {
    this.target = target;
    this.speed = speed;
    this.onHit = onHit;
    this.alive = true;
    this.sprite = scene.add.image(x, y, texture).setDepth(25);
  }

  update(dt) {
    if (!this.target.alive) {
      this.destroy();
      return;
    }
    const dx = this.target.x - this.sprite.x;
    const dy = this.target.y - this.sprite.y;
    const left = Math.hypot(dx, dy);
    const move = this.speed * dt;
    if (left <= Math.max(move, 10)) {
      this.onHit(this.target);
      this.destroy();
      return;
    }
    this.sprite.x += (dx / left) * move;
    this.sprite.y += (dy / left) * move;
  }

  destroy() {
    this.alive = false;
    this.sprite.destroy();
  }
}
