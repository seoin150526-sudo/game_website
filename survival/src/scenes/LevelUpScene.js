import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, FONT_FAMILY } from '../config.js';

const CARD = { width: 300, height: 360, gap: 40, y: 410 };
const COLOR = {
  cardFill: 0x1d1936,
  border: 0x8a5cff, // 보라색 테두리
  borderHover: 0xd6c7ff,
  gold: 0xffd75e,
};
const KEY_CODES = ['Digit1', 'Digit2', 'Digit3'];
// 제목 색 묶음
const THEMES = {
  gold: { ring: 0xffd75e, text: '#ffd75e', stroke: '#3a2a00' }, // 레벨업
  purple: { ring: 0xb07cff, text: '#d6b8ff', stroke: '#2a1450' }, // 마법진 보상
};

// 레벨업 화면: 황금빛 원형 파동 + LEVEL UP 문구가 나온 뒤, 강화 카드 3장 중 하나를 고른다.
// 이 화면이 떠 있는 동안 게임 화면은 일시정지된다. (몬스터 이동, 시간 모두 멈춤)
export default class LevelUpScene extends Phaser.Scene {
  constructor() {
    super('LevelUp');
  }

  init(data) {
    this.gameScene = data.gameScene;
    this.options = data.options; // 보여줄 강화 카드 목록
    this.origin = data.origin; // 루미엔의 화면 위치 (파동이 시작되는 곳)
    this.title = data.title || 'LEVEL UP!'; // 마법진 보상이면 '마법진 보상!'
    this.theme = THEMES[data.color] || THEMES.gold;
    this.chosen = false;
    this.ready = false; // 카드가 다 나타나기 전에는 고를 수 없다 (실수로 누르는 것 방지)
  }

  create() {
    const dim = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x07060d, 0).setOrigin(0);
    this.tweens.add({ targets: dim, fillAlpha: 0.6, duration: 300 });

    this.playLevelUpEffect();
    this.time.delayedCall(380, () => this.showCards());

    this.onKeyDown = (event) => {
      const index = KEY_CODES.indexOf(event.code);
      if (index >= 0 && index < this.options.length) this.choose(index);
    };
    window.addEventListener('keydown', this.onKeyDown);
    this.events.once('shutdown', () => window.removeEventListener('keydown', this.onKeyDown));
  }

  // 루미엔 주변에 원형 파동이 퍼지고 제목 문구가 튀어나온다. (레벨업: 황금빛 / 마법진 보상: 보랏빛)
  playLevelUpEffect() {
    const { x, y } = this.origin;
    [0, 140].forEach((delay) => {
      const ring = this.add.circle(x, y, 40).setStrokeStyle(4, this.theme.ring).setScale(0.2);
      this.tweens.add({
        targets: ring,
        scale: 3.2,
        alpha: 0,
        delay,
        duration: 600,
        ease: 'Cubic.easeOut',
        onComplete: () => ring.destroy(),
      });
    });

    const text = this.add
      .text(x, y - 50, this.title, {
        fontFamily: this.title === 'LEVEL UP!' ? 'Georgia, "Times New Roman", serif' : FONT_FAMILY,
        fontSize: '44px',
        fontStyle: 'bold',
        color: this.theme.text,
        stroke: this.theme.stroke,
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setScale(0.4);
    this.tweens.add({ targets: text, scale: 1, duration: 260, ease: 'Back.easeOut' });
    this.tweens.add({ targets: text, y: 90, delay: 320, duration: 300, ease: 'Cubic.easeOut' });
  }

  showCards() {
    this.add
      .text(GAME_WIDTH / 2, 160, '강화를 하나 선택하세요', {
        fontFamily: FONT_FAMILY,
        fontSize: '22px',
        color: '#c9c3ff',
      })
      .setOrigin(0.5);

    const total = this.options.length * CARD.width + (this.options.length - 1) * CARD.gap;
    const firstX = (GAME_WIDTH - total) / 2 + CARD.width / 2;

    this.cards = this.options.map((upgrade, i) => {
      const card = this.createCard(upgrade, i, firstX + i * (CARD.width + CARD.gap), CARD.y);
      card.setAlpha(0).setY(CARD.y + 40);
      this.tweens.add({ targets: card, alpha: 1, y: CARD.y, delay: i * 70, duration: 220, ease: 'Cubic.easeOut' });
      return card;
    });
    this.time.delayedCall(this.options.length * 70 + 220, () => {
      this.ready = true;
    });
  }

  createCard(upgrade, index, x, y) {
    const { width: w, height: h } = CARD;
    const bg = this.add.rectangle(0, 0, w, h, COLOR.cardFill).setStrokeStyle(3, COLOR.border);
    const glow = this.add.rectangle(0, -h / 2 + 70, w - 24, 110, COLOR.border, 0.12);
    const icon = this.add.image(0, -h / 2 + 70, upgrade.icon).setScale(3);
    const name = this.add
      .text(0, -12, upgrade.name, {
        fontFamily: FONT_FAMILY,
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    const lines = upgrade.describe(this.gameScene);
    const desc = this.add
      .text(0, 32, lines.join('\n'), {
        fontFamily: FONT_FAMILY,
        fontSize: '18px',
        color: '#c9c3ff',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5, 0);
    const keyHint = this.add
      .text(-w / 2 + 14, -h / 2 + 10, String(index + 1), {
        fontFamily: FONT_FAMILY,
        fontSize: '16px',
        color: '#8d89b3',
      });

    const card = this.add.container(x, y, [bg, glow, icon, name, desc, keyHint]);
    card.setSize(w, h).setInteractive({ useHandCursor: true });

    // 마우스를 올리면 테두리가 빛나고 살짝 커진다.
    card.on('pointerover', () => {
      bg.setStrokeStyle(4, COLOR.borderHover);
      glow.setFillStyle(COLOR.border, 0.28);
      this.tweens.add({ targets: card, scale: 1.04, duration: 100 });
    });
    card.on('pointerout', () => {
      bg.setStrokeStyle(3, COLOR.border);
      glow.setFillStyle(COLOR.border, 0.12);
      this.tweens.add({ targets: card, scale: 1, duration: 100 });
    });
    card.on('pointerup', () => this.choose(index));
    return card;
  }

  choose(index) {
    if (!this.ready || this.chosen) return;
    this.chosen = true;
    this.gameScene.onUpgradeChosen(this.options[index]);
  }
}
