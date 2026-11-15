import Phaser from 'phaser';
import { FONT_FAMILY } from '../config.js';

const STYLE = {
  fill: 0x1d1936,
  fillHover: 0x2a2450,
  border: 0x5c5480,
  borderHover: 0x9fd8ff, // 마우스를 올리면 테두리가 푸르게 빛난다
  glow: 0x5ab4ff,
  text: '#e6e9f5',
};

// 메뉴 버튼: 마우스를 올리면 테두리가 빛나고, 누르면 살짝 눌렸다가 onClick이 불린다.
// (효과음은 Polish 단계에서 사운드를 넣기로 하면 여기에 추가한다)
export default class Button extends Phaser.GameObjects.Container {
  constructor(scene, x, y, label, onClick, { width = 280, height = 52, fontSize = 22, color } = {}) {
    super(scene, x, y);
    this.onClick = onClick;

    this.glow = scene.add.rectangle(0, 0, width + 14, height + 14, STYLE.glow, 0);
    this.bg = scene.add.rectangle(0, 0, width, height, STYLE.fill).setStrokeStyle(2, STYLE.border);
    this.label = scene.add
      .text(0, 0, label, {
        fontFamily: FONT_FAMILY,
        fontSize: `${fontSize}px`,
        fontStyle: 'bold',
        color: color || STYLE.text,
      })
      .setOrigin(0.5);
    this.add([this.glow, this.bg, this.label]);

    this.setSize(width, height).setInteractive({ useHandCursor: true });
    this.on('pointerover', () => this.setHighlight(true));
    this.on('pointerout', () => this.setHighlight(false));
    this.on('pointerdown', () => this.setScale(0.96));
    this.on('pointerup', () => {
      this.setScale(1);
      this.onClick();
    });
    scene.add.existing(this);
  }

  setHighlight(on) {
    this.bg.setFillStyle(on ? STYLE.fillHover : STYLE.fill);
    this.bg.setStrokeStyle(on ? 3 : 2, on ? STYLE.borderHover : STYLE.border);
    this.glow.setFillStyle(STYLE.glow, on ? 0.18 : 0);
  }

  setLabel(text) {
    this.label.setText(text);
    return this;
  }
}
