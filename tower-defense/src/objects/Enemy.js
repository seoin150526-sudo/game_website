import Phaser from 'phaser';
import { ENEMIES, TILE } from '../config.js';
import { TEX, playAnim, faceToward } from '../gfx/placeholders.js';

// 길을 따라 용궁으로 가는 적
export default class Enemy {
  // start: 보스가 파괴된 자리에서 소환될 때 시작 위치 { seg, x, y, dist }
  constructor(scene, type, points, wave, start = null) {
    this.scene = scene;
    this.type = type;
    this.def = ENEMIES[type];
    this.wave = wave;
    this.maxHp = this.def.hp;
    this.hp = this.maxHp;
    this.points = points;
    this.seg = start?.seg ?? 0; // 지금 지나는 구간 (points[seg] → points[seg+1])
    this.dist = start?.dist ?? 0; // 지금까지 간 거리 (가장 앞의 적을 고를 때 씀)
    this.x = start?.x ?? points[0].x;
    this.y = start?.y ?? points[0].y;
    this.alive = true;
    this.arrived = false;
    this.slows = []; // { factor, until }
    this.stunUntil = 0;
    this.flashUntil = 0;
    // 방해 능력 첫 사용은 조금씩 다르게 (모두 한꺼번에 던지지 않게)
    this.abilityTimer = this.def.ability ? this.def.ability.every * Phaser.Math.FloatBetween(0.3, 1) : Infinity;

    this.sprite = scene.add.sprite(this.x, this.y, TEX[type]).setDepth(this.def.boss ? 22 : 20);
    playAnim(this.sprite, TEX[type]);
    this.bobPhase = Math.random() * Math.PI * 2;
    this.bar = scene.add.graphics().setDepth(23);
  }

  get isBoss() {
    return !!this.def.boss;
  }

  slowFactor(now) {
    this.slows = this.slows.filter((s) => s.until > now);
    return this.slows.reduce((min, s) => Math.min(min, s.factor), 1);
  }

  applySlow(factor, duration, now) {
    this.slows.push({ factor, until: now + duration });
  }

  // 감전: 보스에게는 안 통함
  stun(duration, now) {
    if (this.def.stunImmune) return false;
    this.stunUntil = Math.max(this.stunUntil, now + duration);
    return true;
  }

  update(dt, now) {
    const stunned = now < this.stunUntil;
    const factor = this.slowFactor(now);
    let move = stunned ? 0 : this.def.speed * TILE * dt * factor;
    while (move > 0 && this.seg < this.points.length - 1) {
      const to = this.points[this.seg + 1];
      const dx = to.x - this.x;
      const dy = to.y - this.y;
      const left = Math.hypot(dx, dy);
      if (left > 0) faceToward(this.sprite, TEX[this.type], dx, dy); // 가는 방향의 자세 (왼쪽은 뒤집기, 아래는 아래 자세)
      if (move >= left) {
        this.x = to.x;
        this.y = to.y;
        this.dist += left;
        move -= left;
        this.seg += 1;
      } else {
        this.x += (dx / left) * move;
        this.y += (dy / left) * move;
        this.dist += move;
        move = 0;
      }
    }
    if (this.seg >= this.points.length - 1) this.arrived = true;
    // 헤엄치며 살짝 위아래로 흔들린다 (보스는 묵직하게 천천히)
    const bob = this.isBoss ? Math.sin(now / 700 + this.bobPhase) * 2 : Math.sin(now / 260 + this.bobPhase) * 2;
    this.sprite.setPosition(this.x, this.y + (stunned ? 0 : bob));
    // 감전되면 움직임 멈춤, 느려지면 움직임도 느리게
    this.sprite.anims.timeScale = factor;
    if (stunned) this.sprite.anims.pause();
    else if (this.sprite.anims.isPaused) this.sprite.anims.resume();

    // 색으로 상태 표시: 맞음(흰색) > 감전(노랑) > 느려짐(파랑)
    if (now < this.flashUntil) this.sprite.setTintFill(0xffffff);
    else if (stunned) this.sprite.setTint(0xfff26b);
    else if (factor < 1) this.sprite.setTint(0x8fd0ff);
    else this.sprite.clearTint();
    this.drawBar();
  }

  drawBar() {
    this.bar.clear();
    const rate = Phaser.Math.Clamp(this.hp / this.maxHp, 0, 1);
    if (rate >= 1 || this.isBoss) return; // 다치기 전에는 숨김, 보스는 화면 위 큰 체력 줄
    const w = 34;
    const x = this.x - w / 2;
    const y = this.y - 28;
    this.bar.fillStyle(0x000000, 0.6).fillRect(x - 1, y - 1, w + 2, 6);
    this.bar.fillStyle(rate > 0.5 ? 0x5de08a : rate > 0.25 ? 0xffc94d : 0xff5a5a).fillRect(x, y, w * rate, 4);
  }

  // 죽으면 true
  hit(damage, now) {
    this.hp -= damage;
    this.flashUntil = now + 70;
    return this.hp <= 0;
  }

  destroy() {
    this.alive = false;
    this.sprite.destroy();
    this.bar.destroy();
  }
}
