import Phaser from 'phaser';
import { XP, DEPTH } from '../config.js';
import { TEX } from '../gfx/placeholders.js';

// 바닥에 떨어진 경험치 보석들.
// 보석은 물리 계산이 필요 없어서 그림만 두고, 매 프레임 루미엔과의 거리만 잰다.
export default class GemManager {
  constructor(scene, player, onCollect) {
    this.scene = scene;
    this.player = player;
    this.onCollect = onCollect; // 보석을 주웠을 때 불릴 함수 (경험치 값을 넘겨줌)
    this.group = scene.add.group({ classType: Phaser.GameObjects.Image, maxSize: XP.maxGems });

    // 주울 때 반짝이는 파란 입자
    this.sparkle = scene.add
      .particles(0, 0, TEX.spark, {
        lifespan: 250,
        speed: { min: 30, max: 80 },
        scale: { start: 0.8, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0x5ab4ff, 0xe6f4ff],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(DEPTH.effects);
  }

  drop(x, y, value) {
    const gem = this.group.get(x, y, TEX.gem);
    if (!gem) {
      // 보석이 너무 많으면 새로 만들지 않고 아무 보석에나 경험치를 더해 둔다.
      const existing = this.group.getFirstAlive();
      if (existing) existing.xpValue += value;
      return;
    }
    gem.setActive(true).setVisible(true).setDepth(DEPTH.floorDecor + 10);
    gem.xpValue = value;
    gem.twinkle = Math.random() * Math.PI * 2; // 반짝이는 타이밍을 보석마다 다르게
  }

  update(time) {
    const { x: px, y: py } = this.player;
    const r2 = XP.pickupRadius * XP.pickupRadius;
    this.group.getChildren().forEach((gem) => {
      if (!gem.active) return;
      const dx = gem.x - px;
      const dy = gem.y - py;
      if (dx * dx + dy * dy <= r2) {
        this.sparkle.emitParticleAt(gem.x, gem.y, 4);
        gem.setActive(false).setVisible(false);
        this.onCollect(gem.xpValue);
        return;
      }
      // 크기가 살짝 커졌다 작아지며 반짝여서 눈에 잘 띄게 한다.
      const wave = Math.sin(time * 0.006 + gem.twinkle);
      gem.setScale(1 + 0.12 * wave);
      gem.setAlpha(0.88 + 0.12 * wave);
    });
  }

  getActiveCount() {
    return this.group.countActive(true);
  }
}
