import { XP } from '../config.js';

// 경험치와 레벨
// Lv.1 → 2: 25, Lv.2 → 3: 35, Lv.3 → 4: 45 ... (레벨마다 10씩 증가)
export default class Experience {
  constructor() {
    this.level = 1;
    this.xp = 0; // 지금 레벨에서 모은 경험치
    this.totalXp = 0;
    this.pendingLevelUps = 0; // 아직 강화 카드를 고르지 않은 레벨업 수 (M4에서 사용)
  }

  get needed() {
    return XP.firstLevel + XP.perLevel * (this.level - 1);
  }

  // 0~1 사이 값. 경험치바 길이에 쓴다.
  get progress() {
    return this.xp / this.needed;
  }

  // 경험치를 더하고, 이번에 오른 레벨 수를 돌려준다. (한 번에 여러 레벨이 오를 수도 있다)
  add(amount) {
    this.xp += amount;
    this.totalXp += amount;
    let gained = 0;
    while (this.xp >= this.needed) {
      this.xp -= this.needed;
      this.level += 1;
      gained += 1;
    }
    this.pendingLevelUps += gained;
    return gained;
  }
}
