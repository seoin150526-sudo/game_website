import Phaser from 'phaser';
import { VERSION, IS_SITE_BUILD, SITE_HOME_URL, GAME_WIDTH, GAME_HEIGHT, COLORS, FONT_FAMILY } from '../config.js';
import { createPlaceholderTextures, TEX } from '../gfx/placeholders.js';
import { createTextureFromImage, preloadImageAssets } from '../gfx/imageAssets.js';
import Button from '../ui/Button.js';
import { Settings } from '../systems/Settings.js';
import { isFullscreen, toggleFullscreen, onFullscreenChange } from '../systems/Fullscreen.js';

const CX = GAME_WIDTH / 2;

// 시작 화면: 안개 낀 어두운 숲 + 은빛 로고 + [시작] [플레이 방법] [설정]
export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  // 직접 만든 이미지(src/images)가 있으면 먼저 불러온다. (Polish P5)
  preload() {
    preloadImageAssets(this);
  }

  create() {
    createPlaceholderTextures(this, createTextureFromImage);
    this.drawForest();
    this.drawLogo();

    this.mainButtons = [
      new Button(this, CX, 410, '시작', () => this.scene.start('Game')),
      new Button(this, CX, 478, '플레이 방법', () => this.openPanel(this.createHowToPanel())),
      new Button(this, CX, 546, '설정', () => this.openPanel(this.createSettingsPanel())),
    ];
    // Enter로도 바로 시작할 수 있다.
    this.input.keyboard.on('keydown-ENTER', () => {
      if (!this.panel) this.scene.start('Game');
    });
    this.input.keyboard.on('keydown-ESC', () => this.closePanel());

    this.add
      .text(GAME_WIDTH - 16, GAME_HEIGHT - 12, `v${VERSION}`, {
        fontFamily: FONT_FAMILY,
        fontSize: '16px',
        color: COLORS.textDim,
      })
      .setOrigin(1, 1);

    if (IS_SITE_BUILD) {
      new Button(this, 110, 40, '← 게임 목록으로', () => {
        window.location.href = SITE_HOME_URL;
      }, { width: 190, height: 40, fontSize: 17 });
    }
  }

  // ---------- 배경: 안개 낀 어두운 숲 ----------
  drawForest() {
    const g = this.add.graphics();
    g.fillGradientStyle(0x0b0918, 0x0b0918, 0x1c1636, 0x1c1636, 1).fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    // 희미한 달빛
    g.fillStyle(0xc9c3ff, 0.06).fillCircle(980, 150, 120);
    g.fillStyle(0xc9c3ff, 0.12).fillCircle(980, 150, 46);

    // 멀리 있는 나무 실루엣 → 가까운 나무 순서로 겹쳐 깊이감을 준다.
    const rows = [
      { y: 600, scale: 2.2, tint: 0x15112a, count: 14 },
      { y: 690, scale: 3.2, tint: 0x0f0c1f, count: 10 },
      { y: 760, scale: 4.4, tint: 0x09070f, count: 7 },
    ];
    rows.forEach((row, r) => {
      for (let i = 0; i < row.count; i += 1) {
        const x = (i + (r % 2) * 0.5) * (GAME_WIDTH / (row.count - 1)) + Phaser.Math.Between(-20, 20);
        this.add.image(x, row.y, TEX.tree).setOrigin(0.5, 1).setScale(row.scale).setTint(row.tint);
      }
    });

    // 천천히 흘러가는 안개
    for (let i = 0; i < 9; i += 1) {
      const fog = this.add
        .image(Phaser.Math.Between(-100, GAME_WIDTH + 100), Phaser.Math.Between(380, 700), TEX.fog)
        .setScale(Phaser.Math.FloatBetween(4, 7), Phaser.Math.FloatBetween(1.2, 2))
        .setTint(0x9a8fd0)
        .setAlpha(Phaser.Math.FloatBetween(0.12, 0.25));
      this.tweens.add({
        targets: fog,
        x: fog.x + Phaser.Math.Between(120, 260) * (i % 2 ? 1 : -1),
        duration: Phaser.Math.Between(9000, 15000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // 떠다니는 푸른 빛 입자
    this.add.particles(0, 0, TEX.spark, {
      x: { min: 0, max: GAME_WIDTH },
      y: { min: 200, max: GAME_HEIGHT },
      lifespan: 4000,
      speedY: { min: -14, max: -4 },
      speedX: { min: -6, max: 6 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 0.7, end: 0 },
      tint: [0x5ab4ff, 0x9fd8ff, 0x8a5cff],
      blendMode: 'ADD',
      frequency: 260,
    });
  }

  // ---------- 로고: 은색 판타지 글씨 + 푸른 빛 ----------
  drawLogo() {
    const logo = this.add
      .text(CX, 210, 'Survival', {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: '110px',
        fontStyle: 'bold italic',
        color: COLORS.silver,
        stroke: '#3a4a7a',
        strokeThickness: 4,
        padding: { x: 40, y: 30 }, // 푸른 빛이 글자 밖으로 퍼질 여백 (없으면 빛이 네모나게 잘린다)
      })
      .setOrigin(0.5)
      .setShadow(0, 0, COLORS.glowBlue, 28, true, true);
    this.tweens.add({ targets: logo, scale: 1.03, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.add
      .text(CX, 300, '마지막 마법사 루미엔의 생존기', {
        fontFamily: FONT_FAMILY,
        fontSize: '24px',
        color: '#a9a4d6',
      })
      .setOrigin(0.5);
  }

  // ---------- 패널 (플레이 방법 / 설정) ----------
  openPanel(panel) {
    this.closePanel();
    this.panel = panel;
    this.mainButtons.forEach((b) => b.disableInteractive());
  }

  closePanel() {
    if (!this.panel) return;
    this.panel.destroy();
    this.panel = null;
    this.mainButtons.forEach((b) => b.setInteractive({ useHandCursor: true }));
  }

  createPanelFrame(title, height) {
    const panel = this.add.container(CX, GAME_HEIGHT / 2);
    const dim = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x07060d, 0.7).setInteractive();
    const box = this.add.rectangle(0, 0, 720, height, 0x1d1936, 0.97).setStrokeStyle(3, 0x8a5cff);
    const heading = this.add
      .text(0, -height / 2 + 40, title, {
        fontFamily: FONT_FAMILY,
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    const close = new Button(this, 0, height / 2 - 46, '닫기', () => this.closePanel(), { width: 200, height: 46 });
    panel.add([dim, box, heading, close]);
    return panel;
  }

  createHowToPanel() {
    const panel = this.createPanelFrame('플레이 방법', 560);
    const lines = [
      ['WASD', '이동'],
      ['자동 공격', '가장 가까운 몬스터에게 푸른 파이어볼을 쏩니다'],
      ['스페이스바', '화염 폭풍 — 주변 몬스터를 불태우고 밀어냅니다 (15초)'],
      ['ESC', '일시정지'],
      ['파란 보석', '몬스터가 떨어뜨린 보석을 모으면 레벨업 → 강화를 하나 고릅니다'],
      ['마법진', '안에서 5초 버티면 강화를 얻습니다 (안에서는 받는 피해 2배)'],
      ['목표', '6분 동안 살아남고, 나타나는 종말의 군주를 쓰러뜨리세요!'],
    ];
    lines.forEach(([key, desc], i) => {
      const y = -180 + i * 50;
      panel.add(
        this.add
          .text(-310, y, key, { fontFamily: FONT_FAMILY, fontSize: '19px', fontStyle: 'bold', color: '#9fd8ff' })
          .setOrigin(0, 0.5),
      );
      panel.add(
        this.add
          .text(-160, y, desc, {
            fontFamily: FONT_FAMILY,
            fontSize: '18px',
            color: '#e6e9f5',
            wordWrap: { width: 470, useAdvancedWrap: true },
          })
          .setOrigin(0, 0.5),
      );
    });
    return panel;
  }

  createSettingsPanel() {
    const panel = this.createPanelFrame('설정', 380);
    const onOff = (v) => (v ? '켜짐' : '꺼짐');

    panel.add(
      this.add
        .text(-250, -60, '화면 흔들림', { fontFamily: FONT_FAMILY, fontSize: '20px', color: '#e6e9f5' })
        .setOrigin(0, 0.5),
    );
    const shake = new Button(this, 170, -60, onOff(Settings.get('screenShake')), () => {
      Settings.set('screenShake', !Settings.get('screenShake'));
      shake.setLabel(onOff(Settings.get('screenShake')));
    }, { width: 160, height: 44, fontSize: 19 });

    panel.add(
      this.add
        .text(-250, 10, '전체 화면', { fontFamily: FONT_FAMILY, fontSize: '20px', color: '#e6e9f5' })
        .setOrigin(0, 0.5),
    );
    // 전체 화면을 쓸 수 없는 환경이면 버튼 아래에 안내 문구를 보여준다.
    const notice = this.add
      .text(0, 72, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '16px',
        color: '#ffb36b',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5);
    const fullscreen = new Button(this, 170, 10, onOff(isFullscreen()), () => {
      notice.setText('');
      // 클릭 처리 안에서 바로 불러야 브라우저가 허락한다.
      toggleFullscreen(() => {
        if (notice.active) {
          notice.setText('이 화면에서는 전체 화면을 쓸 수 없어요.\nChrome·Edge 같은 브라우저에서 열거나 F11 키를 눌러 주세요.');
        }
      });
    }, { width: 160, height: 44, fontSize: 19 });

    // 전체 화면이 켜지고 꺼질 때(ESC로 빠져나올 때 포함) 버튼 글자를 맞춘다.
    const stopWatching = onFullscreenChange((on) => fullscreen.setLabel(onOff(on)));
    panel.once('destroy', stopWatching);
    this.events.once('shutdown', stopWatching);

    panel.add([shake, fullscreen, notice]);
    return panel;
  }
}
