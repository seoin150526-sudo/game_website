// 모든 무기의 공통 틀: 레벨(1~5)과 레벨별 능력치
// 새 무기는 이 클래스를 이어받아 update()와 onLevelChange()만 만들면 된다.
export default class Weapon {
  constructor(scene, player, enemies, def) {
    this.scene = scene;
    this.player = player;
    this.enemies = enemies;
    this.def = def; // config.js의 WEAPONS 항목
    this.level = 1;
  }

  get name() {
    return this.def.name;
  }

  get maxLevel() {
    return this.def.levels.length;
  }

  get isMaxLevel() {
    return this.level >= this.maxLevel;
  }

  // 지금 레벨의 능력치 (config.js의 levels 표에서 읽는다)
  get levelStats() {
    return this.def.levels[this.level - 1];
  }

  // HUD·카드에 보여줄 아이콘 (최종 강화 때 바뀌는 무기는 이어받아서 바꾼다)
  get icon() {
    return this.def.icon;
  }

  levelUp() {
    if (this.isMaxLevel) return;
    this.level += 1;
    this.onLevelChange();
  }

  onLevelChange() {}

  update() {}
}
