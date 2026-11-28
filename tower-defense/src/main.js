import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from './config.js';
import MenuScene from './scenes/MenuScene.js';
import GameScene from './scenes/GameScene.js';
import ResultScene from './scenes/ResultScene.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: COLORS.background,
  pixelArt: true,
  scale: {
    // 창 크기가 바뀌어도 16:9 비율을 지키며 화면 안에 꽉 맞춘다. (PC·휴대폰 모두)
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  // 뒤에 있을수록 위에 그려진다: 게임 → 결과
  scene: [MenuScene, GameScene, ResultScene],
});

// 브라우저 콘솔에서 상태를 확인할 수 있도록 노출 (개발 서버에서만)
if (import.meta.env.DEV) {
  window.__FISH__ = game;
}
