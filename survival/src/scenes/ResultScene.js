import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, FONT_FAMILY } from '../config.js';
import { TEX } from '../gfx/placeholders.js';
import Button from '../ui/Button.js';
import { formatTime } from './HudScene.js';
import { SCORE } from '../systems/Score.js';
import { Records } from '../systems/Records.js';

const CX = GAME_WIDTH / 2;
const TITLE_Y = 150;

// 게임 종료 화면: 승리 또는 패배 문구 + 기록 + 최고 점수 + [Retry] [Main Menu]
// 승리: 황금빛 Victory, 뒤에서 도는 빛줄기, 떨어지는 색종이, 터지는 불꽃
// 패배: 화면이 어두워지고 붉은 Game Over
export default class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  // data: { gameScene, victory, seconds, kills, level, score }
  init(data) {
    this.result = data;
  }

  create() {
    const { gameScene, victory, score, seconds } = this.result;
    // 최고 점수를 저장하고, 새 기록인지 확인한다.
    this.isNewBest = Records.submit({ score, seconds, victory });

    // 화면이 천천히 어두워진다.
    const dim = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x07060d, 0).setOrigin(0);
    this.tweens.add({ targets: dim, fillAlpha: victory ? 0.7 : 0.78, duration: 500 });

    if (victory) this.playCelebration();
    this.createTitle(victory);
    this.createRecordPanel();

    const retry = new Button(this, CX - 150, 620, 'Retry', () => gameScene.restartGame(), { width: 260 });
    const menu = new Button(this, CX + 150, 620, 'Main Menu', () => gameScene.goToMenu(), { width: 260 });
    [retry, menu].forEach((b) => {
      b.setAlpha(0);
      this.tweens.add({ targets: b, alpha: 1, duration: 300, delay: 900 });
    });
    this.input.keyboard.on('keydown-ENTER', () => gameScene.restartGame());
  }

  createTitle(victory) {
    const title = this.add
      .text(CX, TITLE_Y, victory ? 'Victory' : 'Game Over', {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: '96px',
        fontStyle: 'bold',
        color: victory ? '#ffd75e' : '#e0393e',
        stroke: victory ? '#5a3c00' : '#3a0a0c',
        strokeThickness: 6,
        padding: { x: 30, y: 20 },
      })
      .setOrigin(0.5)
      .setAlpha(0)
      .setScale(0.8);
    if (victory) title.setShadow(0, 0, '#ffd75e', 26, true, true);
    this.tweens.add({ targets: title, alpha: 1, scale: 1, duration: 500, delay: 200, ease: 'Back.easeOut' });
    // 승리 문구는 천천히 숨 쉬듯 커졌다 작아진다.
    if (victory) {
      this.tweens.add({ targets: title, scale: 1.05, duration: 1200, delay: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  // 축하 효과: 빛줄기, 색종이, 불꽃
  playCelebration() {
    // 제목 뒤에서 천천히 도는 황금빛 빛줄기
    const rays = this.add.graphics({ x: CX, y: TITLE_Y }).setAlpha(0);
    for (let i = 0; i < 12; i += 1) {
      const a = (Math.PI * 2 * i) / 12;
      rays.fillStyle(0xffd75e, 0.08).fillTriangle(0, 0, Math.cos(a - 0.12) * 520, Math.sin(a - 0.12) * 520, Math.cos(a + 0.12) * 520, Math.sin(a + 0.12) * 520);
    }
    this.tweens.add({ targets: rays, alpha: 1, duration: 600 });
    this.tweens.add({ targets: rays, rotation: Math.PI * 2, duration: 24000, repeat: -1 });

    // 위에서 떨어지는 색종이
    this.add.particles(0, 0, TEX.spark, {
      x: { min: 0, max: GAME_WIDTH },
      y: -10,
      lifespan: 5200,
      speedY: { min: 90, max: 200 },
      speedX: { min: -50, max: 50 },
      gravityY: 30,
      rotate: { min: 0, max: 360 },
      scaleX: { min: 1, max: 1.6 },
      scaleY: { min: 1.6, max: 2.6 },
      alpha: { start: 1, end: 0.6 },
      tint: [0xffd75e, 0xb07cff, 0x5ab4ff, 0xff8fb0, 0x9fe870, 0xffffff],
      frequency: 35,
    });

    // 하늘에서 팡팡 터지는 불꽃
    const fireworks = this.add.particles(0, 0, TEX.spark, {
      lifespan: 900,
      speed: { min: 80, max: 260 },
      gravityY: 120,
      scale: { start: 1.6, end: 0 },
      alpha: { start: 1, end: 0 },
      blendMode: 'ADD',
      emitting: false,
    });
    const palettes = [
      [0xffd75e, 0xfff4c2],
      [0xb07cff, 0xd6b8ff],
      [0x5ab4ff, 0xe6f4ff],
      [0xff8fb0, 0xffffff],
    ];
    this.time.addEvent({
      delay: 550,
      loop: true,
      callback: () => {
        fireworks.setParticleTint(Phaser.Utils.Array.GetRandom(palettes)[0]);
        fireworks.emitParticleAt(Phaser.Math.Between(160, GAME_WIDTH - 160), Phaser.Math.Between(70, 300), 36);
      },
    });
  }

  // 기록 표: 생존 시간 / 몬스터 처치 / 최종 레벨 / (승리면 보스 처치 보너스) / 최종 점수 / 최고 점수
  createRecordPanel() {
    const { victory, seconds, kills, level, score } = this.result;
    const rows = [
      ['생존 시간', formatTime(seconds)],
      ['몬스터 처치', `${kills}마리`],
      ['최종 레벨', `Lv.${level}`],
    ];
    if (victory) rows.push(['보스 처치 보너스', `+${SCORE.bossBonus.toLocaleString('ko-KR')}`]);
    rows.push(['최종 점수', score.toLocaleString('ko-KR')]);

    const rowGap = 44;
    const height = rows.length * rowGap + 64;
    const panel = this.add.container(CX, 405).setAlpha(0);
    panel.add(this.add.rectangle(0, 0, 480, height, 0x1d1936, 0.95).setStrokeStyle(2, victory ? 0xb08a2a : 0x5c5480));

    const top = -height / 2 + 32;
    rows.forEach(([label, value], i) => {
      const y = top + i * rowGap;
      const isScore = i === rows.length - 1;
      const isBonus = label === '보스 처치 보너스';
      panel.add(
        this.add.text(-200, y, label, { fontFamily: FONT_FAMILY, fontSize: '20px', color: '#a9a4d6' }).setOrigin(0, 0.5),
      );
      panel.add(
        this.add
          .text(200, y, value, {
            fontFamily: FONT_FAMILY,
            fontSize: isScore ? '28px' : '22px',
            fontStyle: 'bold',
            color: isScore || isBonus ? '#ffd75e' : '#ffffff',
          })
          .setOrigin(1, 0.5),
      );
    });

    // 맨 아래: 최고 점수 (새 기록이면 NEW BEST!)
    const bestY = height / 2 - 22;
    panel.add(this.add.rectangle(0, bestY - 18, 440, 1, 0x3b3566));
    panel.add(
      this.add
        .text(-200, bestY, '최고 점수', { fontFamily: FONT_FAMILY, fontSize: '17px', color: '#8d89b3' })
        .setOrigin(0, 0.5),
    );
    panel.add(
      this.add
        .text(200, bestY, Records.bestScore.toLocaleString('ko-KR'), {
          fontFamily: FONT_FAMILY,
          fontSize: '17px',
          fontStyle: 'bold',
          color: '#c9c3ff',
        })
        .setOrigin(1, 0.5),
    );
    this.tweens.add({ targets: panel, alpha: 1, duration: 400, delay: 500 });

    if (this.isNewBest) {
      const badge = this.add
        .text(CX + 260, 405 + top + (rows.length - 1) * rowGap, 'NEW BEST!', {
          fontFamily: FONT_FAMILY,
          fontSize: '18px',
          fontStyle: 'bold',
          color: '#1a1200',
          backgroundColor: '#ffd75e',
          padding: { x: 8, y: 4 },
        })
        .setOrigin(0, 0.5)
        .setAngle(-8)
        .setAlpha(0);
      this.tweens.add({ targets: badge, alpha: 1, duration: 300, delay: 900 });
      this.tweens.add({ targets: badge, scale: 1.12, duration: 500, delay: 1200, yoyo: true, repeat: -1 });
    }
  }
}
