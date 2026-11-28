import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, FONT_FAMILY, COLORS, VERSION, IS_SITE_BUILD, SITE_HOME_URL } from '../config.js';
import { TEX, createPlaceholders, playAnim } from '../gfx/placeholders.js';
import { drawSea, addBubbles } from '../systems/MapGrid.js';
import { preloadImageAssets } from '../gfx/imageAssets.js';
import Button from '../ui/Button.js';

const CX = GAME_WIDTH / 2;

// 시작 화면: 제목, 시작 / 게임 방법 버튼
export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  // src/images 폴더의 힉스필드 그림을 모두 불러온다 (없으면 임시 그림)
  preload() {
    // 그림이 많아서(200장 넘게) 처음에 잠깐 걸린다: 불러오는 동안 진행 막대를 보여 준다
    const bar = this.add.graphics();
    const label = this.add
      .text(CX, GAME_HEIGHT / 2 - 30, '바닷속을 불러오는 중…', { fontFamily: FONT_FAMILY, fontSize: '22px', color: COLORS.text })
      .setOrigin(0.5);
    this.load.on('progress', (p) => {
      bar.clear();
      bar.fillStyle(0x0f4c7a).fillRoundedRect(CX - 200, GAME_HEIGHT / 2, 400, 16, 8);
      bar.fillStyle(0x7fd3ff).fillRoundedRect(CX - 200, GAME_HEIGHT / 2, Math.max(16, 400 * p), 16, 8);
    });
    this.load.once('complete', () => {
      bar.destroy();
      label.destroy();
    });
    preloadImageAssets(this);
  }

  create() {
    createPlaceholders(this);
    // 시작 화면 그림(menu-background.png)이 있으면 그 그림, 없으면 코드로 그린 바다
    if (this.textures.exists(TEX.menuBg)) this.add.image(0, 0, TEX.menuBg).setOrigin(0, 0).setDepth(0);
    else drawSea(this, 0, GAME_HEIGHT);
    addBubbles(this, 0, GAME_HEIGHT, 24);

    // 멀리서 헤엄치는 물고기 무리
    for (let i = 0; i < 6; i += 1) {
      const y = Phaser.Math.Between(420, 640);
      const fish = this.add.sprite(-60 - i * 120, y, TEX.squirt).setAlpha(0.35).setScale(0.8).setDepth(2);
      playAnim(fish, TEX.squirt);
      this.tweens.add({ targets: fish, x: GAME_WIDTH + 80, duration: Phaser.Math.Between(14000, 20000), delay: i * 900, repeat: -1 });
    }

    this.add
      .text(CX, 130, 'fish!', {
        fontFamily: FONT_FAMILY,
        fontSize: '120px',
        fontStyle: 'bold',
        color: '#e8f6ff',
        stroke: '#0a3a66',
        strokeThickness: 10,
      })
      .setOrigin(0.5)
      .setDepth(10);
    this.add
      .text(CX, 218, '바다로 쳐들어오는 사람들로부터 용궁을 지켜라', {
        fontFamily: FONT_FAMILY,
        fontSize: '24px',
        color: '#9fd4ff',
      })
      .setOrigin(0.5)
      .setDepth(10);

    new Button(this, CX, 590, '시작', () => this.scene.start('Game'), { width: 260, height: 64, fontSize: 26 }).setDepth(10);
    new Button(this, CX, 662, '게임 방법', () => this.showHelp(), { width: 260, height: 56, fontSize: 22 }).setDepth(10);
    this.input.keyboard.on('keydown-ENTER', () => {
      if (!this.help) this.scene.start('Game');
    });
    this.input.keyboard.on('keydown-ESC', () => this.closeHelp());

    this.add
      .text(GAME_WIDTH - 16, GAME_HEIGHT - 12, `v${VERSION} MVP`, { fontFamily: FONT_FAMILY, fontSize: '16px', color: COLORS.textDim })
      .setOrigin(1, 1)
      .setDepth(10);

    if (IS_SITE_BUILD) {
      new Button(this, 110, 40, '← 게임 목록으로', () => {
        window.location.href = SITE_HOME_URL;
      }, { width: 190, height: 42, fontSize: 17 }).setDepth(10);
    }
  }

  showHelp() {
    if (this.help) return;
    this.help = this.add.container(0, 0).setDepth(50);
    const dim = this.add.rectangle(CX, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000814, 0.75).setInteractive();
    const box = this.add.graphics();
    box.fillStyle(0x031020, 0.97).fillRoundedRect(CX - 380, 80, 760, 540, 24);
    box.lineStyle(2, 0x7fd3ff).strokeRoundedRect(CX - 380, 80, 760, 540, 24);
    const lines = [
      '1. 아래 "상점"을 누르고 물고기를 골라 길이 아닌 빈 곳에 놓아요',
      '2. "웨이브 시작"을 누르면 적이 길을 따라 용궁으로 와요',
      '3. 적을 물리치면 G를 얻어요. 놓은 물고기를 누르면 업그레이드·팔기',
      '4. 해마는 놓고 5초가 지나면 해룡으로 진화할 수 있어요',
      '5. 웨이브마다 낮과 밤이 바뀌고, 나오는 적이 달라져요',
      '6. 어부는 낚싯대·작살을 던져 물고기를 방해해요',
      '7. 상점이 닫혀 있을 때 커서를 적 위에 올려 두면 용왕의 힘으로 자동 공격해요',
      '8. 15웨이브에 나오는 잠수함을 막으면 승리!',
      '',
      'Esc  일시정지  ·  F  2배속  ·  오른쪽 클릭  설치 취소',
    ];
    const title = this.add
      .text(CX, 126, '게임 방법', { fontFamily: FONT_FAMILY, fontSize: '32px', fontStyle: 'bold', color: COLORS.text })
      .setOrigin(0.5);
    const body = this.add
      .text(CX - 340, 170, lines.join('\n'), { fontFamily: FONT_FAMILY, fontSize: '20px', color: '#cfe8ff', lineSpacing: 10 })
      .setOrigin(0, 0);
    const close = new Button(this, CX, 575, '닫기', () => this.closeHelp(), { width: 180, height: 50 });
    this.help.add([dim, box, title, body, close]);
  }

  closeHelp() {
    this.help?.destroy();
    this.help = null;
  }
}
