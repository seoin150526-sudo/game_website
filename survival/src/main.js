import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from './config.js';
import MenuScene from './scenes/MenuScene.js';
import GameScene from './scenes/GameScene.js';
import HudScene from './scenes/HudScene.js';
import LevelUpScene from './scenes/LevelUpScene.js';
import PauseScene from './scenes/PauseScene.js';
import ResultScene from './scenes/ResultScene.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: COLORS.background,
  pixelArt: true,
  scale: {
    // 창 크기가 바뀌어도 16:9 비율을 지키며 화면 안에 꽉 맞춘다.
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    // 전체 화면은 게임을 감싼 #game 영역을 키운다. (Phaser가 임시 영역을 새로 만들지 않게)
    fullscreenTarget: 'game',
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: 0 }, debug: false },
  },
  // 뒤에 있을수록 위에 그려진다: 게임 → HUD → 레벨업 카드 → 일시정지 → 결과
  scene: [MenuScene, GameScene, HudScene, LevelUpScene, PauseScene, ResultScene],
});

// 브라우저 콘솔에서 상태를 확인할 수 있도록 노출 (개발 서버에서만)
if (import.meta.env.DEV) {
  window.__SURVIVAL__ = game;
  // itch.io 스크린샷·커버 자동 촬영 (콘솔에서 await __release.all())
  import('./tools/releaseCapture.js').then((m) => m.installReleaseCapture(game));
}
