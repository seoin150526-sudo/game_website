import Phaser from 'phaser';
import { ENEMIES, SPAWN, ENEMY_ANIM } from '../config.js';
import { TEX, ANIM_FRAMES } from '../gfx/placeholders.js';

const AVOID_RAD = Phaser.Math.DegToRad(SPAWN.avoidAngle);
const ENEMY_FLASH_MS = 80; // 맞았을 때 하얗게 깜빡이는 시간
const BURN_TICK_MS = 1000; // 화상 피해 간격 (1초마다)
const BURN_TINT = 0xff9a4d; // 화상 중인 몬스터 색
const WEAKEN_TINT = 0x9a8fd0; // 공격력이 약해진 몬스터 색 (흐린 연보라)
const STUN_TINT = 0xfff07a; // 감전된 몬스터 색 (노란빛)
const SLOW_TINT = 0xd08a8a; // 느려진 몬스터 색 (흐린 붉은빛, 붉은 수리검에 맞은 표시)
const BURN_PARTICLE_MS = 120; // 화상 불꽃 입자 간격
const SHIELD_BAR = { width: 24, height: 3 }; // 기사 방패 내구도 막대 크기

// 몬스터 한 마리. 죽거나 사라진 몬스터는 지우지 않고 숨겨 두었다가 다시 꺼내 쓴다. (성능을 위해)
export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, TEX.slime);
  }

  // 몬스터를 꺼내서 typeKey 종류로 설정한다.
  spawn(typeKey, x, y, target) {
    const type = ENEMIES[typeKey];
    this.typeKey = typeKey;
    this.stats = type;
    this.target = target;
    this.hp = type.hp;
    this.speed = type.speed;
    this.avoidUntil = 0;
    this.avoidSign = 1;
    this.flashLeft = 0;
    this.knockLeft = 0; // 남은 넉백 시간
    this.knockVX = 0;
    this.knockVY = 0;
    this.burnTicks = 0; // 남은 화상 피해 횟수 (2초 화상 = 1초마다 2번)
    this.burnTickLeft = 0; // 다음 화상 피해까지 남은 시간
    this.burnDps = 0;
    this.burnParticleLeft = 0;
    this.attackMultiplier = 1; // 공격력 배율 (루나 슬래셔 Lv5에 베이면 0.5)
    this.speedMultiplier = 1; // 이동 속도 배율 (수호자 Lv5에 맞으면 0.7)
    this.hitTimes = {}; // 무기별로 마지막에 맞은 시각 (같은 무기에 너무 자주 맞지 않게)
    this.stunLeft = 0; // 남은 감전 시간 (썬더볼트)
    this.dashLeft = 0; // 남은 돌진 시간 (보스)
    this.dashVX = 0;
    this.dashVY = 0;
    this.stunSparkLeft = 0;
    this.shieldHits = type.shieldHits || 0; // 남은 방패 막기 횟수 (저주받은 기사)
    this.justBlocked = false; // 방금 받은 공격을 방패로 막았는지 (막았으면 그 공격의 효과도 무시)

    this.baseTexture = type.texture; // 지금 모습의 기본 그림 (기사는 방패가 부서지면 바뀐다)
    this.animFrame = -1; // 지금 보여주는 애니메이션 그림 번호
    this.animOffset = Math.random() * 1000; // 몬스터마다 걸음이 어긋나도록
    this.setTexture(type.texture).setFlipX(false).setAngle(0).clearTint();
    this.enableBody(true, x, y, true, true);
    // 충돌 판정은 그림 가운데의 원
    this.body.setCircle(type.radius, this.width / 2 - type.radius, this.height / 2 - type.radius);
    this.updateShieldBar();
    return this;
  }

  despawn() {
    this.disableBody(true, true);
    this.updateShieldBar();
  }

  get isBoss() {
    return Boolean(this.stats && this.stats.isBoss);
  }

  get isBurning() {
    return this.burnTicks > 0;
  }

  get hasShield() {
    return this.shieldHits > 0;
  }

  // 피해를 받는다. 쓰러졌으면 true를 돌려준다. (쓰러진 뒤 처리는 GameScene이 한다)
  // - 방패가 있으면(기사) 피해 없이 막고 남은 횟수를 하나 줄인다. 화상 1틱도 1번으로 센다.
  // - 도마뱀처럼 damageTaken이 있으면 그 비율만큼만 받는다.
  // kind: 'burn'이면 화상 피해 (피해 숫자 색이 다르고 불꽃이 튀지 않는다)
  takeDamage(amount, kind) {
    if (!this.active || this.hp <= 0) return false;
    this.justBlocked = false;
    if (this.hasShield) {
      this.blockHit();
      return false;
    }
    // 루미엔의 공격력 카드 배율을 곱한다 (몬스터가 받는 피해는 모두 루미엔의 공격이다)
    const attack = this.scene.player?.powerMultiplier ?? 1;
    const dealt = amount * attack * (this.stats.damageTaken ?? 1);
    this.hp -= dealt;
    if (this.scene.onEnemyDamaged) this.scene.onEnemyDamaged(this, dealt, kind);
    // 맞으면 짧게 하얗게 깜빡인다.
    this.flashLeft = ENEMY_FLASH_MS;
    this.refreshTint();
    return this.hp <= 0;
  }

  // 방패로 공격을 막는다. 15번째로 막으면 방패가 부서진다.
  blockHit() {
    this.justBlocked = true;
    this.shieldHits -= 1;
    const fx = this.scene.shieldParticles;
    const front = this.flipX ? -10 : 10;
    if (fx) fx.emitParticleAt(this.x + front, this.y, 4);
    if (this.shieldHits === 0) {
      // 방패가 산산조각 나고, 방패 없는 모습으로 바뀐다.
      if (this.scene.shieldBreakParticles) this.scene.shieldBreakParticles.emitParticleAt(this.x + front, this.y, 18);
      if (this.stats.textureBroken) {
        this.baseTexture = this.stats.textureBroken;
        this.animFrame = -1;
        this.setTexture(this.baseTexture);
      }
    }
    this.updateShieldBar();
  }

  // 기사 머리 위의 방패 내구도 막대 (남은 막기 횟수). 처음 필요할 때 만든다.
  updateShieldBar() {
    const show = this.active && this.hasShield;
    if (!show) {
      if (this.shieldBarBack) {
        this.shieldBarBack.setVisible(false);
        this.shieldBarFill.setVisible(false);
      }
      return;
    }
    if (!this.shieldBarBack) {
      this.shieldBarBack = this.scene.add.rectangle(0, 0, SHIELD_BAR.width + 2, SHIELD_BAR.height + 2, 0x0d0b1a);
      this.shieldBarFill = this.scene.add
        .rectangle(0, 0, SHIELD_BAR.width, SHIELD_BAR.height, 0xc9d4ff)
        .setOrigin(0, 0.5);
    }
    const y = this.y - this.height / 2 - 4;
    const depth = this.depth + 1;
    this.shieldBarBack.setPosition(this.x, y).setDepth(depth).setVisible(true);
    this.shieldBarFill
      .setPosition(this.x - SHIELD_BAR.width / 2, y)
      .setDepth(depth + 1)
      .setScale(this.shieldHits / this.stats.shieldHits, 1)
      .setVisible(true);
  }

  // (dirX, dirY) 방향으로 distance만큼 duration(ms) 동안 밀려난다.
  knockback(dirX, dirY, distance, duration) {
    if (this.justBlocked) return; // 방패로 막은 공격은 밀려나지도 않는다
    if (this.stats.immune) return; // 보스는 상태이상·넉백에 걸리지 않는다
    const speed = distance / (duration / 1000);
    this.knockVX = dirX * speed;
    this.knockVY = dirY * speed;
    this.knockLeft = duration;
  }

  // 화상: duration(ms) 동안 1초마다 dps만큼 피해. 다시 걸리면 남은 횟수가 새로 채워진다.
  // (시간을 빼는 대신 피해 횟수를 세야 소수점 오차로 마지막 피해가 빠지지 않는다)
  applyBurn(duration, dps) {
    if (this.justBlocked) return; // 방패로 막은 공격은 효과도 없다
    if (this.stats.immune) return; // 보스는 상태이상·넉백에 걸리지 않는다
    if (!this.isBurning) this.burnTickLeft = BURN_TICK_MS;
    this.burnTicks = Math.round(duration / BURN_TICK_MS);
    this.burnDps = dps;
    this.refreshTint();
  }

  get isWeakened() {
    return this.attackMultiplier < 1;
  }

  // 공격력 약화 (루나 슬래셔 Lv5). ratio = 남는 공격력 비율 (0.5 = 절반). 쓰러질 때까지 유지된다.
  weaken(ratio) {
    if (this.justBlocked) return; // 방패로 막은 공격은 효과도 없다
    if (this.stats.immune) return; // 보스는 상태이상·넉백에 걸리지 않는다
    this.attackMultiplier = Math.min(this.attackMultiplier, ratio);
    this.refreshTint();
  }

  get isSlowed() {
    return this.speedMultiplier < 1;
  }

  // 이동 속도 감소 (수호자 Lv5). ratio = 남는 속도 비율 (0.7 = 30% 감소). 쓰러질 때까지 유지된다.
  slow(ratio) {
    if (this.justBlocked) return; // 방패로 막은 공격은 효과도 없다
    if (this.stats.immune) return; // 보스는 상태이상·넉백에 걸리지 않는다
    this.speedMultiplier = Math.min(this.speedMultiplier, ratio);
    this.refreshTint();
  }

  // 돌진: (dirX, dirY) 방향으로 speed 속도로 duration(ms) 동안 달린다. (보스가 스스로 하는 동작이라 면역과 상관없음)
  dash(dirX, dirY, speed, duration) {
    this.dashVX = dirX * speed;
    this.dashVY = dirY * speed;
    this.dashLeft = duration;
  }

  get isDashing() {
    return this.dashLeft > 0;
  }

  get isStunned() {
    return this.stunLeft > 0;
  }

  // 감전 (썬더볼트): duration(ms) 동안 움직이지 못한다. 다시 맞으면 시간이 새로 채워진다.
  stun(duration) {
    if (this.justBlocked) return; // 방패로 막은 공격은 효과도 없다
    if (this.stats.immune) return; // 보스는 상태이상·넉백에 걸리지 않는다
    this.stunLeft = Math.max(this.stunLeft, duration);
    this.refreshTint();
  }

  // 지금 상태에 맞게 색을 입힌다: 맞은 순간 흰색 > 감전 노란색 > 화상 주황색 > 약화 연보라 > 감속 붉은빛 > 원래 색
  refreshTint() {
    if (this.flashLeft > 0) this.setTintFill(0xffffff);
    else if (this.isStunned) this.setTint(STUN_TINT);
    else if (this.isBurning) this.setTint(BURN_TINT);
    else if (this.isWeakened) this.setTint(WEAKEN_TINT);
    else if (this.isSlowed) this.setTint(SLOW_TINT);
    else this.clearTint();
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    if (!this.active || !this.target) return;
    this.justBlocked = false;

    if (this.flashLeft > 0) {
      this.flashLeft -= delta;
      if (this.flashLeft <= 0) this.refreshTint();
    }

    this.updateAnimation(time);

    if (this.isBurning && this.updateBurn(delta)) return;

    this.setDepth(this.y + this.stats.feetOffset);
    if (this.hasShield) this.updateShieldBar();

    // 돌진 중에는 정해진 방향으로 빠르게 움직인다. (보스 특수 공격)
    if (this.dashLeft > 0) {
      this.dashLeft -= delta;
      this.setVelocity(this.dashVX, this.dashVY);
      this.setFlipX(this.dashVX < 0);
      return;
    }

    // 넉백 중에는 쫓아가지 않고 밀려난다.
    if (this.knockLeft > 0) {
      this.knockLeft -= delta;
      this.setVelocity(this.knockVX, this.knockVY);
      return;
    }

    // 감전 중에는 제자리에 멈춰서 작은 전기가 튄다.
    if (this.isStunned) {
      this.stunLeft -= delta;
      this.setVelocity(0, 0);
      this.stunSparkLeft -= delta;
      if (this.stunSparkLeft <= 0 && this.scene.stunParticles) {
        this.stunSparkLeft = 150;
        this.scene.stunParticles.emitParticleAt(this.x + Phaser.Math.Between(-8, 8), this.y + Phaser.Math.Between(-8, 4), 1);
      }
      if (this.stunLeft <= 0) this.refreshTint();
      return;
    }

    // 플레이어의 현재 위치를 향해 매 프레임 방향을 다시 잡는다.
    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    const length = Math.hypot(dx, dy);
    if (length < 1) {
      this.setVelocity(0, 0);
      return;
    }
    let nx = dx / length;
    let ny = dy / length;

    // 장애물에 막힌 직후에는 잠깐 옆으로 꺾어서 돌아간다.
    if (time < this.avoidUntil) {
      const angle = AVOID_RAD * this.avoidSign;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      [nx, ny] = [nx * cos - ny * sin, nx * sin + ny * cos];
    }

    const speed = this.speed * this.speedMultiplier;
    this.setVelocity(nx * speed, ny * speed);
    this.setFlipX(dx < 0);
  }

  // 움직임 애니메이션: 정해진 시간마다 다음 그림으로 바꾼다. 감전 중에는 멈춘다.
  // 그림 크기가 같아서 충돌 판정은 그대로이고, 기우는 각도(angle)도 충돌에는 영향이 없다.
  updateAnimation(time) {
    const frames = ANIM_FRAMES[this.baseTexture];
    const anim = ENEMY_ANIM[this.typeKey];
    if (!frames || !anim || this.isStunned) return;
    const index = Math.floor((time + this.animOffset) / anim.frameTime) % frames.length;
    if (index === this.animFrame) return;
    this.animFrame = index;
    this.setTexture(frames[index]);
    if (anim.sway) this.setAngle(index % 2 ? anim.sway : -anim.sway);
  }

  // 화상 진행. 화상 피해로 쓰러졌으면 true
  updateBurn(delta) {
    this.burnTickLeft -= delta;

    // 몸에서 작은 불꽃이 피어오른다.
    this.burnParticleLeft -= delta;
    if (this.burnParticleLeft <= 0 && this.scene.burnParticles) {
      this.burnParticleLeft = BURN_PARTICLE_MS;
      this.scene.burnParticles.emitParticleAt(this.x + Phaser.Math.Between(-6, 6), this.y - 4, 1);
    }

    if (this.burnTickLeft <= 0) {
      this.burnTickLeft += BURN_TICK_MS;
      this.burnTicks -= 1; // 마지막 피해면 여기서 화상이 끝난다 (색은 아래 takeDamage가 정리)
      if (this.takeDamage(this.burnDps, 'burn')) {
        this.burnTicks = 0;
        this.scene.onEnemyKilled(this);
        return true;
      }
    }
    return false;
  }

  // 나무·바위에 부딪혔을 때 불린다. 장애물 반대쪽으로 꺾을 방향을 정한다.
  onHitObstacle(obstacle, time) {
    if (time < this.avoidUntil) return;
    const tx = this.target.x - this.x;
    const ty = this.target.y - this.y;
    const ox = obstacle.x - this.x;
    const oy = obstacle.y - this.y;
    const cross = tx * oy - ty * ox;
    this.avoidSign = cross > 0 ? -1 : 1;
    this.avoidUntil = time + SPAWN.avoidTime;
  }
}
