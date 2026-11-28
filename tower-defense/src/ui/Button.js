import Phaser from 'phaser';
import { FONT_FAMILY } from '../config.js';

// 물방울 느낌의 둥근 버튼 (GDD 9장)
// tone: 'normal' 기본 / 'active' 켜짐 / 'danger' 돈 부족(붉은색) / 'disabled' 누를 수 없음
const TONES = {
  normal: { fill: 0x0f4c7a, hover: 0x1766a3, border: 0x7fd3ff, text: '#e8f6ff' },
  active: { fill: 0x1f8acb, hover: 0x2aa0e6, border: 0xd8f1ff, text: '#ffffff' },
  danger: { fill: 0x6b1d26, hover: 0x82242f, border: 0xff8a8a, text: '#ffd6d6' },
  disabled: { fill: 0x1c2a38, hover: 0x1c2a38, border: 0x3f5468, text: '#6f8599' },
};

export default class Button extends Phaser.GameObjects.Container {
  // iconTop: 그림을 위에, 글씨를 아래에 (상점 카드)
  constructor(scene, x, y, label, onClick, { width = 160, height = 48, fontSize = 18, icon, iconTop = false } = {}) {
    super(scene, x, y);
    this.w = width;
    this.h = height;
    this.onClick = onClick;
    this.tone = 'normal';
    this.hovered = false;

    this.bg = scene.add.graphics();
    this.add(this.bg);
    let textX = 0;
    let textY = 0;
    if (icon && iconTop) {
      this.icon = scene.add.image(0, -height / 2 + 20, icon).setScale(0.7);
      this.add(this.icon);
      textY = 14;
    } else if (icon) {
      this.icon = scene.add.image(-width / 2 + height / 2 + 4, 0, icon);
      this.add(this.icon);
      textX = height / 2 - 4;
    }
    this.label = scene.add
      .text(textX, textY, label, {
        fontFamily: FONT_FAMILY,
        fontSize: `${fontSize}px`,
        fontStyle: 'bold',
        color: TONES.normal.text,
        align: 'center',
        lineSpacing: 2,
      })
      .setOrigin(0.5);
    this.add(this.label);

    this.setSize(width, height).setInteractive({ useHandCursor: true });
    this.on('pointerover', () => {
      this.hovered = true;
      this.draw();
    });
    this.on('pointerout', () => {
      this.hovered = false;
      this.setScale(1);
      this.draw();
    });
    this.on('pointerdown', () => this.setScale(0.95));
    this.on('pointerup', () => {
      this.setScale(1);
      if (this.tone !== 'disabled') this.onClick();
    });
    this.draw();
    scene.add.existing(this);
  }

  draw() {
    const t = TONES[this.tone];
    const { w, h } = this;
    const r = Math.min(h / 2, 22);
    const g = this.bg;
    g.clear();
    g.fillStyle(this.hovered ? t.hover : t.fill, 0.95).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(2, t.border, this.tone === 'disabled' ? 0.6 : 1).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    // 물방울처럼 왼쪽 위에 맺힌 빛
    g.fillStyle(0xffffff, this.tone === 'disabled' ? 0.06 : 0.22).fillEllipse(-w / 2 + r * 0.9, -h / 2 + h * 0.28, r * 0.9, h * 0.2);
    this.label.setColor(t.text);
    if (this.icon) this.icon.setAlpha(this.tone === 'disabled' ? 0.4 : 1);
  }

  setTone(tone) {
    if (this.tone !== tone) {
      this.tone = tone;
      this.draw();
    }
    return this;
  }

  setLabel(text) {
    this.label.setText(text);
    return this;
  }
}
