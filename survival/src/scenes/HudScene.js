import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, FONT_FAMILY } from '../config.js';
import { TEX } from '../gfx/placeholders.js';

const BAR_HEIGHT = 14;
// 화면 왼쪽 아래: 화염 폭풍 칸
const SKILL = { x: 52, y: GAME_HEIGHT - 60, size: 64 };
// 화면 아래 가운데: 무기 칸
const WEAPON_BAR = { slots: 4, size: 52, gap: 10 };
// 화면 상단 가운데: 보스 체력바
const BOSS_BAR = { width: 560, height: 16, y: 74 };

// 게임 화면 위에 겹쳐 그리는 정보 표시(HUD).
// 게임 화면과 따로 그리기 때문에 화면이 흔들려도 HUD는 흔들리지 않는다.
export default class HudScene extends Phaser.Scene {
  constructor() {
    super('Hud');
  }

  init(data) {
    this.gameScene = data.gameScene; // 정보를 읽어 올 게임 화면
  }

  create() {
    // 화면 상단 전체: 파란 경험치바
    this.add.rectangle(0, 0, GAME_WIDTH, BAR_HEIGHT + 2, 0x0d0b1a).setOrigin(0);
    this.xpFill = this.add.rectangle(1, 1, GAME_WIDTH - 2, BAR_HEIGHT, 0x3f8cff).setOrigin(0);
    this.xpShine = this.add.rectangle(1, 1, GAME_WIDTH - 2, 4, 0x9fd8ff, 0.6).setOrigin(0);
    this.add.rectangle(0, BAR_HEIGHT + 1, GAME_WIDTH, 1, 0x3b3566).setOrigin(0);

    // 경험치바 왼쪽 아래: Lv.3
    this.levelText = this.add
      .text(12, BAR_HEIGHT + 6, 'Lv.1', {
        fontFamily: FONT_FAMILY,
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#e6e9f5',
        stroke: '#0d0b1a',
        strokeThickness: 4,
      });

    // 경험치바 오른쪽 아래: 생존 시간 03:25
    this.timeText = this.add
      .text(GAME_WIDTH - 12, BAR_HEIGHT + 6, '00:00', {
        fontFamily: FONT_FAMILY,
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#e6e9f5',
        stroke: '#0d0b1a',
        strokeThickness: 4,
      })
      .setOrigin(1, 0);

    this.createSkillSlot();
    this.createWeaponBar();
    this.createBossBar();
  }

  // 화면 상단 가운데: 보스 이름과 붉은 체력바 (보스가 있을 때만 보임)
  createBossBar() {
    const { width, height, y } = BOSS_BAR;
    const x = (GAME_WIDTH - width) / 2;
    this.bossBar = this.add.container(0, 0).setVisible(false);
    const name = this.add
      .text(GAME_WIDTH / 2, y - 6, '종말의 군주', {
        fontFamily: FONT_FAMILY,
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ff7a85',
        stroke: '#0d0b1a',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 1);
    const back = this.add.rectangle(x - 2, y - 2, width + 4, height + 4, 0x0d0b1a).setOrigin(0).setStrokeStyle(2, 0x7a0f14);
    this.bossLag = this.add.rectangle(x, y, width, height, 0xffd0d0, 0.6).setOrigin(0); // 깎인 체력이 천천히 따라 줄어드는 부분
    this.bossFill = this.add.rectangle(x, y, width, height, 0xe0202e).setOrigin(0);
    this.bossShine = this.add.rectangle(x, y, width, 4, 0xff7a85, 0.7).setOrigin(0);
    this.bossBar.add([name, back, this.bossLag, this.bossFill, this.bossShine]);
    this.bossLagRatio = 1;
  }

  updateBossBar() {
    const boss = this.gameScene.boss;
    const show = Boolean(boss && boss.active && boss.isBoss);
    this.bossBar.setVisible(show);
    if (!show) return;
    const ratio = Phaser.Math.Clamp(boss.hp / boss.stats.hp, 0, 1);
    this.bossFill.setScale(ratio, 1);
    this.bossShine.setScale(ratio, 1);
    // 흰 부분이 실제 체력을 천천히 따라가서 방금 깎인 양이 보이게 한다.
    this.bossLagRatio = Math.max(ratio, this.bossLagRatio - 0.004);
    this.bossLag.setScale(this.bossLagRatio, 1);
  }

  // 화면 아래 가운데: 가진 무기 아이콘과 레벨 (최대 4칸, 빈칸은 흐리게)
  createWeaponBar() {
    const { slots, size, gap } = WEAPON_BAR;
    const total = slots * size + (slots - 1) * gap;
    const y = GAME_HEIGHT - 44;
    this.weaponSlots = [];
    for (let i = 0; i < slots; i += 1) {
      const x = (GAME_WIDTH - total) / 2 + size / 2 + i * (size + gap);
      const bg = this.add.rectangle(x, y, size, size, 0x1d1936, 0.85).setStrokeStyle(2, 0x3b3566);
      const icon = this.add.image(x, y - 4, TEX.iconFireball).setScale(1.6).setVisible(false);
      const level = this.add
        .text(x, y + size / 2 - 3, '', {
          fontFamily: FONT_FAMILY,
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#e6e9f5',
          stroke: '#0d0b1a',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 1);
      this.weaponSlots.push({ bg, icon, level });
    }
  }

  updateWeaponBar() {
    const weapons = this.gameScene.weapons.list();
    this.weaponSlots.forEach((slot, i) => {
      const weapon = weapons[i];
      if (!weapon) {
        slot.icon.setVisible(false);
        slot.level.setText('');
        slot.bg.setStrokeStyle(2, 0x3b3566);
        return;
      }
      slot.icon.setTexture(weapon.icon).setVisible(true);
      // 최대 레벨이면 금색 MAX
      slot.level.setText(weapon.isMaxLevel ? 'MAX' : `Lv.${weapon.level}`);
      slot.level.setColor(weapon.isMaxLevel ? '#ffd75e' : '#e6e9f5');
      slot.bg.setStrokeStyle(2, weapon.isMaxLevel ? 0xffd75e : 0x8a5cff);
    });
  }

  // 화염 폭풍 칸: 불꽃 아이콘 + 대기시간 동안 어둡게 덮이는 시계 모양 + 남은 초
  createSkillSlot() {
    const { x, y, size } = SKILL;
    this.add.rectangle(x, y, size, size, 0x1d1936, 0.9);
    this.skillBorder = this.add.rectangle(x, y, size, size).setStrokeStyle(3, 0xffd75e);
    this.add.image(x, y, TEX.iconFlame).setScale(2);
    this.skillShade = this.add.graphics();
    // 어두운 시계 모양이 네모 칸 밖으로 나가지 않게 잘라 낸다.
    const clip = this.make.graphics({ add: false }).fillRect(x - size / 2, y - size / 2, size, size);
    this.skillShade.setMask(clip.createGeometryMask());
    this.skillTimeText = this.add
      .text(x, y, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0d0b1a',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.add
      .text(x, y + size / 2 + 4, 'SPACE', {
        fontFamily: FONT_FAMILY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#c9c3ff',
        stroke: '#0d0b1a',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0);
  }

  updateSkillSlot(time) {
    const storm = this.gameScene.fireStorm;
    const { x, y, size } = SKILL;
    this.skillShade.clear();
    if (storm.isReady) {
      // 사용할 수 있을 때는 테두리가 은은하게 빛난다.
      this.skillBorder.setStrokeStyle(3, 0xffd75e, 0.6 + 0.4 * Math.sin(time * 0.006));
      this.skillTimeText.setText('');
      return;
    }
    this.skillBorder.setStrokeStyle(3, 0x5c5480, 1);
    // 남은 대기시간만큼 시계 방향으로 어둡게 덮는다.
    const start = Phaser.Math.DegToRad(-90);
    const end = start + Math.PI * 2 * storm.cooldownRatio;
    this.skillShade.fillStyle(0x07060d, 0.7);
    this.skillShade.slice(x, y, size * 0.72, start, end, false).fillPath();
    this.skillShade.fillStyle(0x07060d, 0.25).fillRect(x - size / 2, y - size / 2, size, size);
    this.skillTimeText.setText(String(Math.ceil(storm.cooldownLeft / 1000)));
  }

  update(time) {
    this.updateSkillSlot(time);
    this.updateWeaponBar();
    this.updateBossBar();
    const exp = this.gameScene.experience;
    const ratio = Phaser.Math.Clamp(exp.progress, 0, 1);
    this.xpFill.setScale(ratio, 1);
    this.xpShine.setScale(ratio, 1);
    this.levelText.setText(`Lv.${exp.level}`);
    this.timeText.setText(formatTime(this.gameScene.elapsed / 1000));
  }
}

// 초 → "03:25"
export function formatTime(seconds) {
  const total = Math.floor(seconds);
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}
