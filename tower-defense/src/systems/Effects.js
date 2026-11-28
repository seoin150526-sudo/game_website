import Phaser from 'phaser';
import { FONT_FAMILY, COLORS } from '../config.js';
import { TEX } from '../gfx/placeholders.js';

// 화면 효과 모음 (GDD 10장)
export default class Effects {
  constructor(scene) {
    this.scene = scene;
  }

  // 공격이 맞으면 하얀 반짝이
  sparkle(x, y) {
    for (let i = 0; i < 5; i += 1) {
      const s = this.scene.add.image(x, y, TEX.spark).setDepth(40).setScale(0.6);
      const a = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const d = Phaser.Math.Between(10, 22);
      this.scene.tweens.add({
        targets: s,
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d,
        scale: 0.1,
        alpha: 0,
        duration: 280,
        onComplete: () => s.destroy(),
      });
    }
  }

  // 적이 죽으면 펑 하고 연기
  puff(x, y) {
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2;
      const c = this.scene.add.circle(x, y, 7, 0xcfd8e3, 0.75).setDepth(40);
      this.scene.tweens.add({
        targets: c,
        x: x + Math.cos(a) * 22,
        y: y + Math.sin(a) * 22,
        scale: 2.2,
        alpha: 0,
        duration: 420,
        ease: 'Quad.out',
        onComplete: () => c.destroy(),
      });
    }
  }

  // 동전이 튀어 오르며 +G 표시
  coin(x, y, amount) {
    const coin = this.scene.add.image(x - 14, y - 10, TEX.coin).setDepth(41);
    const text = this.scene.add
      .text(x + 2, y - 10, `+${amount}G`, {
        fontFamily: FONT_FAMILY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: COLORS.gold,
        stroke: '#2a1a00',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5)
      .setDepth(41);
    this.scene.tweens.add({
      targets: [coin, text],
      y: '-=36',
      alpha: { from: 1, to: 0 },
      duration: 900,
      ease: 'Quad.out',
      onComplete: () => {
        coin.destroy();
        text.destroy();
      },
    });
  }

  // 퍼지는 고리 (용왕의 힘, 용궁 피해 등)
  ripple(x, y, color = 0x7fd3ff, radius = 26) {
    const ring = this.scene.add.circle(x, y, radius, color, 0).setStrokeStyle(3, color, 0.9).setDepth(42).setScale(0.3);
    this.scene.tweens.add({
      targets: ring,
      scale: 1,
      alpha: 0,
      duration: 350,
      ease: 'Quad.out',
      onComplete: () => ring.destroy(),
    });
  }

  // 짧게 보였다가 사라지는 선 그림
  flashGraphics(draw, duration = 260) {
    const g = this.scene.add.graphics().setDepth(38);
    draw(g);
    this.scene.tweens.add({ targets: g, alpha: 0, duration, onComplete: () => g.destroy() });
  }

  // 전기뱀장어 감전: 지그재그 번개
  lightning(x1, y1, x2, y2) {
    this.flashGraphics((g) => {
      const pts = [{ x: x1, y: y1 }];
      for (let i = 1; i < 6; i += 1) {
        const t = i / 6;
        pts.push({ x: x1 + (x2 - x1) * t + Phaser.Math.Between(-8, 8), y: y1 + (y2 - y1) * t + Phaser.Math.Between(-8, 8) });
      }
      pts.push({ x: x2, y: y2 });
      g.lineStyle(5, 0xfff26b, 0.35).strokePoints(pts);
      g.lineStyle(2, 0xffffff, 1).strokePoints(pts);
    }, 320);
  }

  // 청새치 관통: 곧게 뻗는 물살
  streak(x1, y1, x2, y2) {
    this.flashGraphics((g) => {
      g.lineStyle(12, 0x4fa8ff, 0.3).lineBetween(x1, y1, x2, y2);
      g.lineStyle(4, 0xd8f1ff, 1).lineBetween(x1, y1, x2, y2);
    }, 300);
  }

  // 복어 범위 공격: 퍼지는 고리
  pulse(x, y, radius, color = 0xffffff) {
    const ring = this.scene.add.circle(x, y, radius, color, 0.12).setStrokeStyle(3, color, 0.8).setDepth(38).setScale(0.2);
    this.scene.tweens.add({ targets: ring, scale: 1, alpha: 0, duration: 380, ease: 'Quad.out', onComplete: () => ring.destroy() });
  }

  // 날치: 물 위로 뛰어올랐다가 목표에 떨어진다. 떨어지는 순간 onLand()
  leap(texture, x1, y1, target, onLand) {
    const fish = this.scene.add.image(x1, y1, texture).setDepth(45);
    const x2 = target.x;
    const y2 = target.y;
    fish.setRotation(Math.atan2(y2 - y1, x2 - x1));
    this.scene.tweens.add({
      targets: fish,
      x: x2,
      y: y2,
      duration: 450,
      ease: 'Sine.inOut',
      onUpdate: (tw) => fish.setScale(1 + Math.sin(tw.progress * Math.PI) * 0.8), // 높이 뛰는 느낌
      onComplete: () => {
        fish.destroy();
        this.ripple(x2, y2, 0x7fc8ff, 34);
        onLand();
      },
    });
  }

  // 어부가 던지는 낚싯줄·작살
  throwLine(x1, y1, x2, y2, harpoon) {
    this.flashGraphics((g) => {
      if (harpoon) {
        g.lineStyle(4, 0x111111, 1).lineBetween(x1, y1, x2, y2);
        g.fillStyle(0xf2f2f2).fillCircle(x2, y2, 5);
      } else {
        g.lineStyle(1.5, 0xf2f2f2, 0.9).lineBetween(x1, y1, x2, y2);
        g.lineStyle(2, 0xc0c0c0).strokeCircle(x2, y2, 4);
      }
    }, 450);
  }

  // 업그레이드할 때 반짝이는 빛
  shine(x, y) {
    const glow = this.scene.add.circle(x, y, 34, 0xfff1b8, 0.5).setDepth(39).setScale(0.4);
    this.scene.tweens.add({ targets: glow, scale: 1.3, alpha: 0, duration: 500, onComplete: () => glow.destroy() });
    for (let i = 0; i < 8; i += 1) this.sparkle(x + Phaser.Math.Between(-18, 18), y + Phaser.Math.Between(-18, 18));
  }
}
