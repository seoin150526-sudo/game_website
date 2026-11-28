import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, FONT_FAMILY, COLORS, ECONOMY } from '../config.js';
import Button from '../ui/Button.js';

const CX = GAME_WIDTH / 2;

// 별점 (GDD 2장): 생명 20 그대로 ★3 / 10 이상 ★2 / 그 밖 ★1
function starsFor(lives) {
  if (lives >= ECONOMY.startLives) return 3;
  if (lives >= 10) return 2;
  return 1;
}

// 결과 화면: 승리/패배, 막은 웨이브 수, 별점
export default class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  create({ win, cleared, total, lives }) {
    this.add.rectangle(CX, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000814, 0.7);
    const box = this.add.graphics();
    box.fillStyle(0x031020, 0.97).fillRoundedRect(CX - 300, 150, 600, 420, 28);
    box.lineStyle(3, win ? 0xffd34d : 0xff6b6b).strokeRoundedRect(CX - 300, 150, 600, 420, 28);

    this.add
      .text(CX, 220, win ? '용궁을 지켰다!' : '용궁이 무너졌다…', {
        fontFamily: FONT_FAMILY,
        fontSize: '44px',
        fontStyle: 'bold',
        color: win ? COLORS.gold : COLORS.danger,
      })
      .setOrigin(0.5);
    this.add
      .text(CX, 290, `막은 웨이브  ${cleared} / ${total}`, { fontFamily: FONT_FAMILY, fontSize: '26px', color: COLORS.text })
      .setOrigin(0.5);

    if (win) {
      const stars = starsFor(lives);
      for (let i = 0; i < 3; i += 1) {
        const star = this.add
          .text(CX - 70 + i * 70, 370, '★', { fontFamily: FONT_FAMILY, fontSize: '64px', color: i < stars ? '#ffd34d' : '#2a3a4a' })
          .setOrigin(0.5)
          .setScale(0);
        this.tweens.add({ targets: star, scale: 1, delay: 200 + i * 220, duration: 300, ease: 'Back.out' });
      }
      this.add
        .text(CX, 425, `남은 생명 ${lives}`, { fontFamily: FONT_FAMILY, fontSize: '20px', color: COLORS.textDim })
        .setOrigin(0.5);
    }

    new Button(this, CX - 110, 500, '다시 하기', () => {
      this.scene.stop('Game');
      this.scene.start('Game');
    }, { width: 190, height: 56, fontSize: 20 });
    new Button(this, CX + 110, 500, '처음 화면', () => {
      this.scene.stop('Game');
      this.scene.start('Menu');
    }, { width: 190, height: 56, fontSize: 20 });
  }
}
