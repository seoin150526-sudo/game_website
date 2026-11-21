import Phaser from 'phaser';
import { DAMAGE_NUMBERS, DEPTH, FONT_FAMILY } from '../config.js';

const FONT_KEY = 'damage-digits';
const CHARS = '0123456789';

// 피해 숫자용 글꼴: 숫자 0~9를 한 번만 그림으로 그려 두고(비트맵 글꼴), 숫자를 띄울 때는 그 그림을 이어 붙인다.
// 몬스터가 많을 때 글자를 매번 새로 그리면 느려서 이렇게 한다.
function createDigitFont(scene) {
  if (scene.cache.bitmapFont.exists(FONT_KEY)) return;
  const { cellWidth: w, cellHeight: h, fontSize } = DAMAGE_NUMBERS;
  const canvas = scene.textures.exists(FONT_KEY)
    ? scene.textures.get(FONT_KEY)
    : scene.textures.createCanvas(FONT_KEY, w * CHARS.length, h);
  const ctx = canvas.getContext();
  ctx.clearRect(0, 0, w * CHARS.length, h);
  ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0d0b1a'; // 어두운 테두리 (밝은 바닥·이펙트 위에서도 잘 보이게)
  ctx.fillStyle = '#ffffff'; // 흰 글자 → 색은 tint로 입힌다
  [...CHARS].forEach((char, i) => {
    const x = i * w + w / 2;
    const y = h / 2 + 1;
    ctx.strokeText(char, x, y);
    ctx.fillText(char, x, y);
  });
  canvas.refresh();

  const data = Phaser.GameObjects.RetroFont.Parse(scene, {
    image: FONT_KEY,
    width: w,
    height: h,
    chars: CHARS,
    charsPerRow: CHARS.length,
    spacing: { x: 0, y: 0 },
    offset: { x: 0, y: 0 },
    lineSpacing: 0,
  });
  scene.cache.bitmapFont.add(FONT_KEY, data);
}

// 몬스터가 맞을 때 머리 위로 떠오르는 피해 숫자 (Polish P3)
// 숫자는 지우지 않고 숨겨 두었다가 다시 쓴다. (성능을 위해)
export default class DamageNumbers {
  constructor(scene) {
    this.scene = scene;
    createDigitFont(scene);
    this.pool = []; // 쉬고 있는 숫자
    this.active = []; // 떠오르는 중인 숫자
  }

  // (x, y) 위치에서 amount 피해 숫자를 color 색으로 띄운다.
  show(x, y, amount, color = DAMAGE_NUMBERS.color) {
    if (this.active.length >= DAMAGE_NUMBERS.maxAtOnce) return; // 너무 많으면 건너뛴다
    const value = Math.max(1, Math.round(amount));
    let text = this.pool.pop();
    if (!text) {
      text = this.scene.add
        .bitmapText(0, 0, FONT_KEY, '')
        .setOrigin(0.5, 1)
        .setLetterSpacing(DAMAGE_NUMBERS.letterSpacing)
        .setDepth(DEPTH.effects + 5);
    }
    const big = value >= DAMAGE_NUMBERS.bigValue;
    text
      .setText(String(value))
      .setTint(big ? DAMAGE_NUMBERS.bigColor : color)
      .setVisible(true)
      .setAlpha(1);
    text.startX = x + Phaser.Math.Between(-DAMAGE_NUMBERS.spreadX, DAMAGE_NUMBERS.spreadX);
    text.startY = y;
    text.life = 0;
    text.baseScale = big ? DAMAGE_NUMBERS.bigScale : 1;
    this.active.push(text);
  }

  // 매 프레임: 위로 떠오르며(점점 느려짐) 처음에 톡 커졌다가 줄고, 끝에 흐려지며 사라진다.
  update(delta) {
    const { lifetime, rise, popTime, popScale, fadeStart } = DAMAGE_NUMBERS;
    for (let i = this.active.length - 1; i >= 0; i -= 1) {
      const text = this.active[i];
      text.life += delta;
      const p = text.life / lifetime;
      if (p >= 1) {
        text.setVisible(false);
        this.active[i] = this.active[this.active.length - 1];
        this.active.pop();
        this.pool.push(text);
        continue;
      }
      const up = rise * (1 - (1 - p) * (1 - p));
      const pop = text.life < popTime ? popScale - (popScale - 1) * (text.life / popTime) : 1;
      const alpha = p < fadeStart ? 1 : 1 - (p - fadeStart) / (1 - fadeStart);
      text.setPosition(text.startX, text.startY - up).setScale(pop * text.baseScale).setAlpha(alpha);
    }
  }
}
