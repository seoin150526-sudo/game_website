import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, FONT_FAMILY, SHOW_DEBUG_INFO, PLAYER, DEPTH, TIMELINE, BOSS, ENEMY_DEATH, HIT_SPARK, DAMAGE_NUMBERS } from '../config.js';
import { createPlaceholderTextures, TEX } from '../gfx/placeholders.js';
import { createTextureFromImage } from '../gfx/imageAssets.js';
import Controls from '../systems/Controls.js';
import MapManager from '../systems/MapManager.js';
import EnemySpawner from '../systems/EnemySpawner.js';
import WeaponManager from '../weapons/WeaponManager.js';
import FireStorm from '../skills/FireStorm.js';
import GemManager from '../systems/GemManager.js';
import MagicCircle from '../systems/MagicCircle.js';
import BossController from '../systems/BossController.js';
import Experience from '../systems/Experience.js';
import { pickUpgrades } from '../systems/Upgrades.js';
import { calcScore } from '../systems/Score.js';
import { Settings } from '../systems/Settings.js';
import Player from '../objects/Player.js';
import DamageNumbers from '../systems/DamageNumbers.js';

// 실제 플레이 화면
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    createPlaceholderTextures(this, createTextureFromImage);

    // 바닥: 화면에 고정된 타일 그림을 카메라 위치만큼 밀어서 끝없이 이어지는 것처럼 보이게 한다.
    this.ground = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, TEX.ground)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.floor);

    // 나무·바위·장식. 판마다 배치가 달라지도록 새 씨앗을 쓴다.
    this.map = new MapManager(this, Math.floor(Math.random() * 0xffffffff));

    // 루미엔은 맵 중앙(0, 0)에서 시작한다.
    this.player = new Player(this, 0, 0);
    this.controls = new Controls(this);
    this.physics.add.collider(this.player, this.map.obstacles);

    // 몬스터: 화면 밖에서 생겨나 루미엔을 쫓아온다.
    this.spawner = new EnemySpawner(this, this.player);
    const enemies = this.spawner.group;
    this.physics.add.collider(
      enemies,
      this.map.obstacles,
      (enemy, obstacle) => enemy.onHitObstacle(obstacle, this.time.now),
      (enemy) => !enemy.isBoss, // 거대한 보스는 나무·바위에 막히지 않는다
    );
    // 몬스터끼리 겹치지 않고 서로 밀어낸다.
    this.physics.add.collider(enemies, enemies);

    // 무기: 시작 무기는 푸른 파이어볼 (자동 조준). 나머지는 레벨업 카드로 얻는다.
    this.kills = 0;
    this.weapons = new WeaponManager(this, this.player, enemies);
    this.weapons.add('fireball');

    // 고유 능력: 화염 폭풍 (스페이스바)
    this.fireStorm = new FireStorm(this, this.player, enemies);
    this.onSkillKey = (event) => {
      if (event.code !== 'Space') return;
      event.preventDefault(); // 스페이스바로 웹페이지가 스크롤되지 않게
      if (this.scene.isActive() && !this.isGameOver) this.fireStorm.cast();
    };
    window.addEventListener('keydown', this.onSkillKey);
    this.events.once('shutdown', () => window.removeEventListener('keydown', this.onSkillKey));

    // 화상 입은 몬스터 몸에서 피어오르는 작은 불꽃 (Enemy.js가 사용)
    this.burnParticles = this.add
      .particles(0, 0, TEX.spark, {
        lifespan: 380,
        speedY: { min: -50, max: -20 },
        speedX: { min: -8, max: 8 },
        scale: { start: 1, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xff8a2b, 0xffd75e, 0xd9381e],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(DEPTH.effects - 3);

    // 기사가 방패로 공격을 막을 때 튀는 은빛 불꽃 / 방패가 부서질 때 흩어지는 조각 (Enemy.js가 사용)
    this.shieldParticles = this.add
      .particles(0, 0, TEX.spark, {
        lifespan: 200,
        speed: { min: 60, max: 140 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0xffffff, 0xc9d4ff],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(DEPTH.effects);
    this.shieldBreakParticles = this.add
      .particles(0, 0, TEX.spark, {
        lifespan: 600,
        speed: { min: 50, max: 200 },
        gravityY: 300,
        scale: { start: 1.6, end: 0.4 },
        alpha: { start: 1, end: 0 },
        tint: [0x1b1925, 0xb3202a, 0x5c5470, 0x9a93b5],
        emitting: false,
      })
      .setDepth(DEPTH.effects);

    // 생존 시간 (ms). 레벨업 카드를 고르는 동안에는 늘지 않는다.
    this.elapsed = 0;

    // 경험치: 몬스터가 떨어뜨린 보석을 주우면 오른다.
    this.experience = new Experience();
    this.gems = new GemManager(this, this.player, (value) => this.experience.add(value));

    // 마법진: 1:00부터 60초마다 나타나고, 안에서 5초 버티면 강화 카드
    this.magicCircle = new MagicCircle(this, this.player);

    // 보스: 6:00에 등장 (startBossFight)
    this.boss = null;
    this.bossController = null;
    this.bossStarted = false;

    // 경험치바·레벨 표시(HUD)를 게임 화면 위에 띄운다.
    this.scene.launch('Hud', { gameScene: this });
    this.events.once('shutdown', () => {
      ['Hud', 'LevelUp', 'Pause', 'Result'].forEach((key) => this.scene.stop(key));
    });

    // 몬스터가 루미엔에게 닿으면 피해를 준다.
    this.isGameOver = false;
    this.physics.add.overlap(this.player, enemies, (player, enemy) => this.onPlayerTouched(enemy));

    // 슬라임이 자폭할 때 터지는 보라색 입자
    this.popEffect = this.add
      .particles(0, 0, TEX.spark, {
        lifespan: 350,
        speed: { min: 40, max: 120 },
        scale: { start: 1.2, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0x7b3fc4, 0xa98be0, 0x4e2585],
        emitting: false,
      })
      .setDepth(DEPTH.effects);

    // 몬스터가 쓰러질 때: 납작해지며 사라지는 그림(재사용)과 몸 색 입자
    this.deathImages = this.add.group({ classType: Phaser.GameObjects.Image, maxSize: ENEMY_DEATH.maxAtOnce });
    this.deathParticles = this.add
      .particles(0, 0, TEX.spark, {
        lifespan: 380,
        speed: { min: 30, max: 110 },
        scale: { start: 1, end: 0 },
        alpha: { start: 0.9, end: 0 },
        emitting: false,
      })
      .setDepth(DEPTH.effects);

    // 타격감: 맞은 자리에 튀는 작은 불꽃과 떠오르는 피해 숫자
    this.hitSparks = this.add
      .particles(0, 0, TEX.spark, {
        lifespan: HIT_SPARK.lifespan,
        speed: { min: 60, max: 160 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0xffffff, 0xfff3b0, 0xffd27a],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(DEPTH.effects + 4);
    this.damageNumbers = new DamageNumbers(this);

    // 카메라가 루미엔을 항상 화면 정중앙에 두고 따라간다.
    const camera = this.cameras.main;
    camera.startFollow(this.player, true);
    camera.on(Phaser.Cameras.Scene2D.Events.FOLLOW_UPDATE, (cam) => {
      this.ground.setTilePosition(cam.scrollX, cam.scrollY);
    });
    camera.centerOn(0, 0);
    this.map.update(camera);

    // ESC: 일시정지 메뉴
    this.input.keyboard.on('keydown-ESC', () => this.openPause());

    if (SHOW_DEBUG_INFO) {
      // 개발용 키
      // K: 지금 시각에 나올 수 있는 몬스터 10마리를 바로 만든다.
      // T: 게임 시간을 30초 앞으로 돌린다. (후반 몬스터·생성 속도를 빨리 확인하기 위해)
      // L: 경험치를 채워 바로 레벨업한다. (강화 카드를 빨리 확인하기 위해)
      window.addEventListener('keydown', this.onDebugKey = (event) => {
        if (!this.scene.isActive()) return;
        const seconds = this.elapsed / 1000;
        if (event.code === 'KeyK') for (let i = 0; i < 10; i += 1) this.spawner.spawn(this.spawner.pickType(seconds));
        if (event.code === 'KeyT') this.elapsed += 30000;
        if (event.code === 'KeyL') this.experience.add(this.experience.needed - this.experience.xp);
        if (event.code === 'KeyM' && !this.magicCircle.circle) this.magicCircle.spawn();
        if (event.code === 'KeyB' && !this.bossStarted) this.elapsed = (TIMELINE.bossTime - 1) * 1000;
      });
      this.events.once('shutdown', () => window.removeEventListener('keydown', this.onDebugKey));

      this.debugText = this.add
        .text(12, 56, '', {
          fontFamily: FONT_FAMILY,
          fontSize: '14px',
          color: '#8d89b3',
          backgroundColor: '#0d0b1acc',
          padding: { x: 8, y: 6 },
        })
        .setScrollFactor(0)
        .setDepth(DEPTH.ui);
    }
  }

  // 투사체가 몬스터에 맞았을 때: 투사체는 사라지고 몬스터는 피해를 받는다.
  onProjectileHit(projectile, enemy) {
    if (!projectile.active || !enemy.active) return;
    if (projectile.pierce) {
      // 뚫고 지나가는 투사체(검기)는 몬스터마다 한 번만 때린다.
      if (projectile.hitEnemies.has(enemy)) return;
      projectile.hitEnemies.add(enemy);
    } else {
      projectile.despawn();
    }
    if (enemy.takeDamage(projectile.damage)) {
      this.onEnemyKilled(enemy);
      return;
    }
    // 발화 효과가 있는 투사체(파이어볼 Lv5)는 맞은 적을 불태운다.
    if (projectile.burn) enemy.applyBurn(projectile.burn.time, projectile.burn.dps);
  }

  // 몬스터가 쓰러졌을 때: 그 자리에 경험치 보석을 떨어뜨린다.
  onEnemyKilled(enemy) {
    if (!enemy.active) return;
    if (enemy.isBoss) {
      this.onBossDefeated(enemy);
      return;
    }
    this.gems.drop(enemy.x, enemy.y, enemy.stats.xp);
    this.playEnemyDeath(enemy);
    enemy.despawn();
    this.kills += 1;
  }

  // 몬스터가 피해를 받았을 때 (Enemy.takeDamage가 부른다): 불꽃 + 피해 숫자
  onEnemyDamaged(enemy, amount, kind) {
    const top = enemy.y - enemy.height / 2;
    const burn = kind === 'burn';
    if (!burn) this.hitSparks.emitParticleAt(enemy.x, enemy.y - 2, HIT_SPARK.count);
    this.damageNumbers.show(enemy.x, top, amount, burn ? DAMAGE_NUMBERS.burnColor : DAMAGE_NUMBERS.color);
  }

  // 쓰러지는 연출: 같은 모습의 그림이 발밑을 기준으로 옆으로 퍼지며 납작해지고 사라진다. + 몸 색 입자
  playEnemyDeath(enemy) {
    const colors = ENEMY_DEATH.colors[enemy.typeKey];
    if (colors) {
      this.deathParticles.setParticleTint(colors);
      this.deathParticles.emitParticleAt(enemy.x, enemy.y, ENEMY_DEATH.particles);
    }

    const image = this.deathImages.get(enemy.x, enemy.y, enemy.texture.key);
    if (!image) return; // 한꺼번에 너무 많이 쓰러지면 입자만
    image
      .setTexture(enemy.texture.key)
      .setActive(true)
      .setVisible(true)
      .setOrigin(0.5, 1)
      .setPosition(enemy.x, enemy.y + enemy.height / 2)
      .setFlipX(enemy.flipX)
      .setAngle(0)
      .setScale(1)
      .setAlpha(1)
      .setDepth(enemy.depth)
      .clearTint();
    this.tweens.add({
      targets: image,
      scaleX: ENEMY_DEATH.squashX,
      scaleY: ENEMY_DEATH.squashY,
      alpha: 0,
      duration: ENEMY_DEATH.time,
      ease: 'Quad.easeIn',
      onComplete: () => this.deathImages.killAndHide(image),
    });
  }

  // 몬스터가 루미엔에게 닿았을 때.
  // 무적 시간 중이면 아무 일도 없다. (슬라임도 자폭하지 않고 계속 붙어 있다)
  onPlayerTouched(enemy) {
    if (this.isGameOver || !enemy.active) return;
    // 루나 슬래셔 Lv5에 베인 몬스터는 공격력이 약해져 있다.
    // 마법진 안에 있으면 받는 피해가 2배가 된다.
    const damage = enemy.stats.damage * enemy.attackMultiplier * this.magicCircle.damageMultiplier;
    const hurt = this.player.takeDamage(damage, enemy.x, enemy.y);
    if (!hurt) return;

    this.shake(PLAYER.shakeTime, PLAYER.shakeIntensity);
    // 슬라임은 자폭: 피해를 주고 사라진다. (보석 없음, 처치 수에 안 들어감)
    if (enemy.stats.selfDestruct) {
      this.popEffect.emitParticleAt(enemy.x, enemy.y, 10);
      enemy.despawn();
    }
    if (this.player.isDead) this.onPlayerDied();
  }

  // ---------- 보스전 ----------

  // 6:00: 남은 일반 몬스터가 사라지고, 화면이 어두워지며 종말의 군주가 나타난다. (보스와 1:1)
  startBossFight() {
    this.bossStarted = true;
    const enemies = this.spawner.group;

    // 남아 있던 일반 몬스터는 검은 연기로 사라진다 (보석·처치 수 없음)
    enemies.getChildren().forEach((enemy) => {
      if (!enemy.active) return;
      this.popEffect.emitParticleAt(enemy.x, enemy.y, 6);
      enemy.despawn();
    });

    // 화면이 어두워졌다가 돌아오고, 붉은 글씨가 나타난다.
    const dark = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x07060d, 0)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(DEPTH.ui - 3);
    this.tweens.add({
      targets: dark,
      fillAlpha: 0.6,
      duration: 400,
      yoyo: true,
      hold: 1600,
      onComplete: () => dark.destroy(),
    });
    const title = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, '종말의 군주 등장!', {
        fontFamily: FONT_FAMILY,
        fontSize: '56px',
        fontStyle: 'bold',
        color: '#ff2a3a',
        stroke: '#1a0408',
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH.ui - 2)
      .setAlpha(0)
      .setScale(1.6);
    this.tweens.add({ targets: title, alpha: 1, scale: 1, duration: 450, ease: 'Back.easeOut' });
    this.tweens.add({ targets: title, alpha: 0, delay: 2100, duration: 500, onComplete: () => title.destroy() });
    this.shake(600, 0.008);

    // 루미엔에게서 조금 떨어진 화면 안 자리에 검은 기운과 함께 나타난다.
    const angle = Math.random() * Math.PI * 2;
    const x = this.player.x + Math.cos(angle) * BOSS.spawnDistance;
    const y = this.player.y + Math.sin(angle) * BOSS.spawnDistance * 0.6;
    const boss = enemies.get(x, y);
    boss.spawn('boss', x, y, this.player);
    boss.setAlpha(0).setScale(0.4);
    this.tweens.add({ targets: boss, alpha: 1, scale: 1, duration: 900, ease: 'Back.easeOut' });
    this.popEffect.emitParticleAt(x, y, 40);
    this.boss = boss;

    this.bossController = new BossController(this, boss, this.player);
    this.physics.add.overlap(this.player, this.bossController.projectiles, (player, projectile) =>
      this.onBossProjectileHit(projectile),
    );
  }

  // 보스의 에너지볼·검기에 맞았을 때
  onBossProjectileHit(projectile) {
    if (this.isGameOver || !projectile.active) return;
    // 무적 시간에는 보스 공격이 몸을 통과한다. (사라지지 않고 계속 날아간다)
    if (this.player.isInvulnerable) return;
    projectile.despawn();
    const hurt = this.player.takeDamage(projectile.damage, projectile.x, projectile.y);
    if (!hurt) return;
    this.shake(PLAYER.shakeTime, PLAYER.shakeIntensity);
    if (this.player.isDead) this.onPlayerDied();
  }

  // 보스 처치: 보스가 작아지며 하얀 입자로 폭발하고 Victory 화면으로
  onBossDefeated(boss) {
    this.isGameOver = true;
    this.kills += 1;
    this.physics.pause();
    this.bossController.destroy();
    boss.setTintFill(0xffffff);

    const flash = this.add
      .particles(0, 0, TEX.spark, {
        lifespan: 1200,
        speed: { min: 80, max: 360 },
        scale: { start: 2.2, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0xffffff, 0xfff4c2, 0xe6f4ff],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(DEPTH.effects + 3);
    this.tweens.add({
      targets: boss,
      scale: 0.15,
      angle: 25,
      duration: 900,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        flash.emitParticleAt(boss.x, boss.y, 120);
        this.shake(400, 0.01);
        boss.setScale(1).setAngle(0).despawn();
        this.time.delayedCall(1400, () => this.showResult(true));
      },
    });
  }

  // 화면 흔들림 (설정에서 끌 수 있다)
  shake(duration, intensity) {
    if (Settings.get('screenShake')) this.cameras.main.shake(duration, intensity);
  }

  // 체력이 0이 되었을 때: 쓰러지는 연출 뒤 Game Over 결과 화면
  onPlayerDied() {
    this.isGameOver = true;
    this.physics.pause();
    const player = this.player;
    player.invulnLeft = 0;
    player.flashLeft = 0;
    player.clearTint().setAlpha(1);

    // 쓰러진 뒤 작은 빛 입자로 흩어지며 사라진다.
    const light = this.add
      .particles(0, 0, TEX.spark, {
        lifespan: 900,
        speed: { min: 20, max: 90 },
        gravityY: -60,
        scale: { start: 1, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0x9fd8ff, 0xffffff, 0x5ab4ff],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(DEPTH.effects);
    this.tweens.add({
      targets: player,
      angle: player.flipX ? -90 : 90,
      duration: 300,
      ease: 'Quad.easeIn',
      onComplete: () => {
        light.emitParticleAt(player.x, player.y, 40);
        this.tweens.add({ targets: player, alpha: 0, duration: 500 });
        this.time.delayedCall(900, () => this.showResult(false));
      },
    });
  }

  // 결과 화면 (victory: 승리면 true. 승리는 A9에서 보스 처치 때 부른다)
  showResult(victory) {
    const seconds = this.elapsed / 1000;
    const level = this.experience.level;
    this.scene.launch('Result', {
      gameScene: this,
      victory,
      seconds,
      kills: this.kills,
      level,
      score: calcScore({ kills: this.kills, seconds, level, bossKilled: victory }),
    });
  }

  // ---------- 일시정지 / 다시 시작 / 메인 화면 ----------
  openPause() {
    if (this.isGameOver || !this.scene.isActive()) return;
    this.scene.pause();
    this.scene.launch('Pause', { gameScene: this });
  }

  resumeFromPause() {
    this.scene.stop('Pause');
    this.scene.resume();
  }

  restartGame() {
    this.scene.restart();
  }

  goToMenu() {
    this.scene.start('Menu');
  }

  // 강화 카드 화면을 띄우고 게임을 멈춘다.
  // source: 'level'(레벨업) 또는 'circle'(마법진 보상). 마법진 보상은 제목과 색이 다르다.
  openLevelUp(source = 'level') {
    const cam = this.cameras.main;
    this.upgradeSource = source;
    this.scene.pause();
    this.scene.launch('LevelUp', {
      gameScene: this,
      options: pickUpgrades(this),
      origin: { x: this.player.x - cam.scrollX, y: this.player.y - cam.scrollY },
      title: source === 'circle' ? '마법진 보상!' : 'LEVEL UP!',
      color: source === 'circle' ? 'purple' : 'gold',
    });
  }

  // 카드를 골랐을 때 (LevelUpScene이 부른다). 남은 레벨업·보상이 있으면 다음 프레임에 다시 열린다.
  onUpgradeChosen(upgrade) {
    upgrade.apply(this);
    if (this.upgradeSource === 'circle') this.magicCircle.pendingRewards -= 1;
    else this.experience.pendingLevelUps -= 1;
    this.scene.stop('LevelUp');
    this.scene.resume();
  }

  update(time, delta) {
    if (this.isGameOver) return;
    if (!this.player.isDead) {
      if (this.experience.pendingLevelUps > 0) {
        this.openLevelUp('level');
        return;
      }
      if (this.magicCircle.pendingRewards > 0) {
        this.openLevelUp('circle');
        return;
      }
    }
    this.elapsed += delta;
    this.damageNumbers.update(delta);
    this.player.move(this.controls.getMoveVector());
    this.spawner.update(delta, this.elapsed / 1000);
    this.magicCircle.update(delta, this.elapsed / 1000);
    if (!this.bossStarted && this.elapsed / 1000 >= TIMELINE.bossTime) this.startBossFight();
    if (this.bossController) this.bossController.update(delta);
    this.weapons.update(delta);
    this.fireStorm.update(delta);
    this.gems.update(time, delta);
    // 발 위치 기준으로 나무·묘비와 앞뒤 순서를 정한다. (나무 아래쪽에 있으면 나무 앞에 보임)
    this.player.setDepth(this.player.y + PLAYER.feetOffset);
    this.map.update(this.cameras.main);

    if (this.debugText) {
      const { x, y } = this.player;
      const speed = this.player.body.velocity.length();
      const stats = this.map.getStats();
      this.debugText.setText(
        `[개발용] 체력 ${this.player.hp}/${this.player.maxHp} · ` +
          `위치 (${Math.round(x)}, ${Math.round(y)}) · 속도 ${Math.round(speed)} px/s · ` +
          `구역 ${stats.chunks} · 장애물 ${stats.obstacles}\n` +
          `몬스터 ${this.spawner.getActiveCount()} · 처치 ${this.kills} · 파이어볼 Lv.${this.weapons.get('fireball').level} · ` +
          `경험치 ${this.experience.xp}/${this.experience.needed} · 보석 ${this.gems.getActiveCount()}\n` +
          `K: 몬스터 10마리 · T: 시간 +30초 · L: 바로 레벨업 · M: 마법진 · B: 보스`,
      );
    }
  }
}
