import FireballWeapon from './FireballWeapon.js';
import SlasherWeapon from './SlasherWeapon.js';
import GuardianWeapon from './GuardianWeapon.js';
import ThunderWeapon from './ThunderWeapon.js';

// 무기 이름 → 무기 클래스. 새 무기를 만들면 여기에 한 줄 추가한다.
export const WEAPON_CLASSES = {
  fireball: FireballWeapon,
  slasher: SlasherWeapon,
  guardian: GuardianWeapon,
  thunder: ThunderWeapon,
};

// 루미엔이 가진 무기들을 관리한다. (획득, 레벨, 매 프레임 동작)
export default class WeaponManager {
  constructor(scene, player, enemies) {
    this.scene = scene;
    this.player = player;
    this.enemies = enemies;
    this.weapons = new Map(); // 얻은 순서대로 저장된다
  }

  add(key) {
    if (this.weapons.has(key)) return this.weapons.get(key);
    const weapon = new WEAPON_CLASSES[key](this.scene, this.player, this.enemies);
    weapon.key = key;
    this.weapons.set(key, weapon);
    // 투사체가 있는 무기는 몬스터와의 충돌을 등록한다.
    if (weapon.projectiles) {
      this.scene.physics.add.overlap(weapon.projectiles, this.enemies, (projectile, enemy) =>
        this.scene.onProjectileHit(projectile, enemy),
      );
    }
    return weapon;
  }

  has(key) {
    return this.weapons.has(key);
  }

  get(key) {
    return this.weapons.get(key);
  }

  list() {
    return [...this.weapons.values()];
  }

  update(delta) {
    this.weapons.forEach((weapon) => weapon.update(delta));
  }
}
