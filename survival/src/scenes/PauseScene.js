import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, FONT_FAMILY } from '../config.js';
import Button from '../ui/Button.js';

const CX = GAME_WIDTH / 2;

// 일시정지 화면 (ESC): [계속하기] [다시 시작] [메인 화면]
// 떠 있는 동안 게임 화면은 멈춰 있다. ESC를 한 번 더 누르면 계속한다.
export default class PauseScene extends Phaser.Scene {
  constructor() {
    super('Pause');
  }

  init(data) {
    this.gameScene = data.gameScene;
  }

  create() {
    // 어두운 배경. (클릭을 받게 하면 버튼보다 먼저 클릭을 가로채므로 클릭 설정은 하지 않는다)
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x07060d, 0.65).setOrigin(0);
    this.add.rectangle(CX, GAME_HEIGHT / 2, 420, 400, 0x1d1936, 0.97).setStrokeStyle(3, 0x8a5cff);
    this.add
      .text(CX, 220, '일시정지', {
        fontFamily: FONT_FAMILY,
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    new Button(this, CX, 320, '계속하기', () => this.gameScene.resumeFromPause());
    new Button(this, CX, 392, '다시 시작', () => this.gameScene.restartGame());
    new Button(this, CX, 464, '메인 화면', () => this.gameScene.goToMenu());

    this.input.keyboard.on('keydown-ESC', () => this.gameScene.resumeFromPause());
  }
}
