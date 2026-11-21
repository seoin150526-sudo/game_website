import Phaser from 'phaser';
import { PLAYER, PLAYER_ANIM, DEPTH, UPGRADES } from '../config.js';
import { TEX } from '../gfx/placeholders.js';

const HP_BAR = { width: 30, height: 4, offsetY: 21 };

// 플레이어 루미엔
export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, TEX.player);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.speed = PLAYER.speed;
    this.speedLevel = 0; // 이동 속도 강화를 받은 횟수
    this.attackLevel = 0; // 공격력 카드를 받은 횟수
    this.cooldownLevel = 0; // 쿨타임 감소 카드를 받은 횟수
    this.maxHp = PLAYER.maxHp;
    this.hp = PLAYER.maxHp;
    this.defense = PLAYER.defense;
    this.invulnLeft = 0; // 남은 무적 시간
    this.flashLeft = 0; // 남은 빨간 깜빡임 시간
    this.knockLeft = 0; // 남은 넉백 시간
    this.knockX = 0;
    this.knockY = 0;
    this.isDead = false;
    // 보고 있는 방향 (마지막으로 움직인 방향, 길이 1). 처음에는 오른쪽.
    this.facing = { x: 1, y: 0 };

    // 충돌 판정은 발 쪽의 작은 원. 원이라서 나무·바위에 비스듬히 부딪히면 미끄러지듯 돌아간다.
    this.body.setCircle(9, 7, 13);

    // 캐릭터 밑 빨간 체력바
    this.hpBarBack = scene.add.rectangle(0, 0, HP_BAR.width + 2, HP_BAR.height + 2, 0x0d0b1a).setDepth(DEPTH.effects - 10);
    this.hpBarFill = scene.add
      .rectangle(0, 0, HP_BAR.width, HP_BAR.height, 0xe0393e)
      .setOrigin(0, 0.5)
      .setDepth(DEPTH.effects - 9);
    // 물리 계산이 끝나 위치가 확정된 뒤(postupdate)에 체력바를 옮겨야 흔들리지 않는다.
    scene.events.on('postupdate', this.updateHpBar, this);
    this.once('destroy', () => scene.events.off('postupdate', this.updateHpBar, this));
    this.updateHpBar();

    // 화면에 보이는 루미엔: 몸과 지팡이를 따로 움직인다. (이 스프라이트는 충돌 판정만 맡고 숨긴다)
    // 깜빡임·투명도·회전·좌우 반전은 이 스프라이트에 그대로 주면, 매 프레임 보이는 그림에 옮겨 준다.
    this.bodyImage = scene.add.image(0, 0, TEX.playerBody);
    this.staffImage = scene.add
      .image(PLAYER_ANIM.staffX, PLAYER_ANIM.staffY, TEX.playerStaff)
      .setOrigin(0.5, PLAYER_ANIM.staffGrip);
    this.visual = scene.add.container(x, y, [this.bodyImage, this.staffImage]);
    this.setVisible(false);
    this.animTime = 0; // 걷기·대기 흔들림에 쓰는 시계
    this.swingLeft = 0; // 남은 지팡이 휘두르기 시간
    scene.events.on('postupdate', this.updateVisual, this);
    this.once('destroy', () => {
      scene.events.off('postupdate', this.updateVisual, this);
      if (this.visual.scene) this.visual.destroy();
    });
    this.updateVisual();
  }

  // 무기를 쓸 때 부른다: 보는 쪽으로 지팡이를 휘두른다.
  playAttack() {
    if (this.isDead) return;
    this.swingLeft = PLAYER_ANIM.swingTime;
  }

  // 공격력 카드 배율: 받은 횟수만큼 +50%씩 (1, 1.5, 2, 2.5)
  get powerMultiplier() {
    return 1 + (UPGRADES.attack.percent / 100) * this.attackLevel;
  }

  // 무기 쿨타임 배율: 받은 횟수만큼 -10%씩 (1, 0.9, ... 0.5)
  get cooldownMultiplier() {
    return 1 - (UPGRADES.cooldown.percent / 100) * this.cooldownLevel;
  }

  get isInvulnerable() {
    return this.invulnLeft > 0;
  }

  // direction: 길이 0 또는 1인 방향 벡터
  move(direction) {
    if (this.isDead) return;

    // 넉백 중에는 조작 대신 밀려나는 방향으로 움직인다.
    if (this.knockLeft > 0) {
      this.setVelocity(this.knockX * PLAYER.knockbackSpeed, this.knockY * PLAYER.knockbackSpeed);
      return;
    }

    this.setVelocity(direction.x * this.speed, direction.y * this.speed);

    // 움직이는 동안은 그 방향을 "보고 있는 방향"으로 기억한다. (멈추면 마지막 방향 유지, 대각선 포함 8방향)
    if (direction.x !== 0 || direction.y !== 0) this.facing = { x: direction.x, y: direction.y };

    // 좌우로 움직일 때만 바라보는 방향을 바꾸고, 위아래로만 움직이면 마지막 방향을 유지한다.
    if (direction.x < 0) this.setFlipX(true);
    else if (direction.x > 0) this.setFlipX(false);
  }

  // 피해를 받는다. (fromX, fromY)는 때린 쪽 위치 → 반대 방향으로 밀려난다.
  // 실제로 피해를 받았으면 true (무적 중이면 false)
  takeDamage(amount, fromX, fromY) {
    if (this.isDead || this.isInvulnerable) return false;

    const damage = Math.max(1, amount - this.defense);
    this.hp = Math.max(0, this.hp - damage);
    this.invulnLeft = PLAYER.invulnTime;
    this.flashLeft = PLAYER.hitFlashTime;
    this.setTintFill(0xff3b3b);

    const dx = this.x - fromX;
    const dy = this.y - fromY;
    const length = Math.hypot(dx, dy) || 1;
    this.knockX = dx / length;
    this.knockY = dy / length;
    this.knockLeft = PLAYER.knockbackTime;

    if (this.hp <= 0) this.isDead = true;
    this.updateHpBar();
    return true;
  }

  // 체력 회복 (최대 체력을 넘지 않는다)
  heal(amount) {
    if (this.isDead) return;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    this.updateHpBar();
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    this.animTime += delta;
    if (this.swingLeft > 0) this.swingLeft = Math.max(0, this.swingLeft - delta);
    if (this.knockLeft > 0) this.knockLeft -= delta;

    if (this.flashLeft > 0) {
      this.flashLeft -= delta;
      if (this.flashLeft <= 0) this.clearTint();
    }

    // 무적 시간 동안은 살짝 깜빡여서 무적임을 알려준다.
    if (this.invulnLeft > 0) {
      this.invulnLeft -= delta;
      this.setAlpha(this.invulnLeft > 0 && Math.floor(this.invulnLeft / 100) % 2 === 0 ? 0.45 : 1);
    }
  }

  // 보이는 그림을 충돌 스프라이트 위치에 맞추고, 대기·걷기·공격 움직임을 더한다.
  updateVisual() {
    const anim = PLAYER_ANIM;
    let offsetY = 0;
    let tilt = 0;
    if (!this.isDead) {
      const walking = this.knockLeft <= 0 && this.body.velocity.lengthSq() > 1;
      if (walking) {
        // 걸음마다 통통 뜨고, 왼발·오른발에 맞춰 좌우로 살짝 기운다.
        const phase = (this.animTime / anim.walkPeriod) * Math.PI * 2;
        offsetY = -Math.abs(Math.sin(phase)) * anim.walkHop;
        tilt = Math.sin(phase) * anim.walkTilt;
      } else {
        // 가만히 있으면 숨 쉬듯 천천히 위아래로 흔들린다.
        offsetY = Math.sin((this.animTime / anim.idlePeriod) * Math.PI * 2) * anim.idleAmount;
      }
    }

    // 지팡이: 앞으로 휘둘렀다가 제자리로 (0 → 최대 각도 → 0)
    const progress = this.swingLeft > 0 ? 1 - this.swingLeft / anim.swingTime : 0;
    this.staffImage.setAngle(Math.sin(progress * Math.PI) * anim.swingAngle);

    this.visual
      .setPosition(this.x, this.y + offsetY)
      .setScale(this.flipX ? -1 : 1, 1)
      .setAngle(this.angle + tilt)
      .setAlpha(this.alpha)
      .setDepth(this.depth);

    [this.bodyImage, this.staffImage].forEach((image) => {
      if (this.isTinted) {
        image.setTint(this.tintTopLeft);
        image.tintFill = this.tintFill;
      } else {
        image.clearTint();
      }
    });
  }

  updateHpBar() {
    const left = this.x - HP_BAR.width / 2;
    const y = this.y + HP_BAR.offsetY;
    this.hpBarBack.setPosition(this.x, y);
    this.hpBarFill.setPosition(left, y);
    this.hpBarFill.setScale(this.hp / this.maxHp, 1);
    const visible = !this.isDead;
    this.hpBarBack.setVisible(visible);
    this.hpBarFill.setVisible(visible);
  }
}
