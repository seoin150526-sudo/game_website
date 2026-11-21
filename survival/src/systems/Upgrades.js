import { UPGRADES, PLAYER, WEAPONS } from '../config.js';
import { TEX } from '../gfx/placeholders.js';
import { WEAPON_CLASSES } from '../weapons/WeaponManager.js';

// 레벨업 때 나오는 강화 카드 목록.
// 카드 하나 = { id, icon, name, describe(scene), canOffer(scene), apply(scene) }
// 기본 카드(체력·속도) + 무기 획득 카드 + 가진 무기의 강화 카드

// 이동 속도 강화를 level번 받았을 때의 속도 (기본 속도의 10%씩 더해짐: 180 → 198 → 216 ...)
const speedAt = (level) => Math.round(PLAYER.speed * (1 + (UPGRADES.speed.percent / 100) * level));

export const UPGRADE_LIST = [
  {
    id: 'maxHp',
    icon: TEX.iconHeart,
    name: '최대 체력 증가',
    describe: ({ player }) => [
      `최대 체력 +${UPGRADES.maxHp.amount}`,
      `체력 ${UPGRADES.maxHp.heal} 회복`,
      `최대 체력 ${player.maxHp} → ${player.maxHp + UPGRADES.maxHp.amount}`,
    ],
    canOffer: () => true,
    apply: ({ player }) => {
      player.maxHp += UPGRADES.maxHp.amount;
      player.heal(UPGRADES.maxHp.heal);
    },
  },
  {
    id: 'speed',
    icon: TEX.iconBoots,
    name: '이동 속도 증가',
    describe: ({ player }) => [
      `이동 속도 +${UPGRADES.speed.percent}%`,
      '',
      `초당 ${speedAt(player.speedLevel)}px → ${speedAt(player.speedLevel + 1)}px`,
    ],
    canOffer: () => true,
    apply: ({ player }) => {
      player.speedLevel += 1;
      player.speed = speedAt(player.speedLevel);
    },
  },
  // 패시브 카드: 공격력 증가 (최대 횟수를 다 받으면 카드에서 빠진다)
  {
    id: 'attack',
    icon: TEX.iconPower,
    name: '공격력 증가',
    describe: ({ player }) => [
      `공격력 +${UPGRADES.attack.percent}%`,
      '모든 무기·화염 폭풍',
      `피해 ×${percentText(player.powerMultiplier)} → ×${percentText(
        player.powerMultiplier + UPGRADES.attack.percent / 100,
      )} (${player.attackLevel + 1}/${UPGRADES.attack.maxLevel})`,
    ],
    canOffer: ({ player }) => player.attackLevel < UPGRADES.attack.maxLevel,
    apply: ({ player }) => {
      player.attackLevel += 1;
    },
  },
  // 패시브 카드: 쿨타임 감소 (무기 4종, 화염 폭풍은 제외)
  {
    id: 'cooldown',
    icon: TEX.iconHourglass,
    name: '쿨타임 감소',
    describe: ({ player }) => [
      `무기 쿨타임 -${UPGRADES.cooldown.percent}%`,
      '화염 폭풍은 제외',
      `쿨타임 -${Math.round((1 - player.cooldownMultiplier) * 100)}% → -${Math.round(
        (1 - player.cooldownMultiplier) * 100 + UPGRADES.cooldown.percent,
      )}% (${player.cooldownLevel + 1}/${UPGRADES.cooldown.maxLevel})`,
    ],
    canOffer: ({ player }) => player.cooldownLevel < UPGRADES.cooldown.maxLevel,
    apply: ({ player }) => {
      player.cooldownLevel += 1;
    },
  },
];

// 1.5 → "1.5", 2 → "2.0" 처럼 소수 한 자리로
function percentText(multiplier) {
  return multiplier.toFixed(1);
}

// 고를 수 있는 카드가 3장보다 적을 때만 채워 넣는 카드
export const FALLBACK_UPGRADE = {
  id: 'heal',
  icon: TEX.iconPotion,
  name: '체력 회복',
  describe: ({ player }) => [`체력 ${UPGRADES.heal.amount} 회복`, '', `체력 ${player.hp} / ${player.maxHp}`],
  canOffer: () => true,
  apply: ({ player }) => player.heal(UPGRADES.heal.amount),
};

// 가지고 있는 무기의 강화 카드. 최대 레벨(Lv5)이 된 무기는 카드에서 빠진다.
function weaponUpgradeCards(scene) {
  return scene.weapons
    .list()
    .filter((weapon) => !weapon.isMaxLevel)
    .map((weapon) => {
      const next = weapon.def.levels[weapon.level]; // 다음 레벨 능력치
      return {
        id: `weapon-${weapon.key}`,
        // 최종 강화 카드는 바뀔 모습(보라색 등)의 아이콘을 보여준다.
        icon: next.purple && weapon.def.iconMax ? weapon.def.iconMax : weapon.icon,
        name: `${weapon.name} 강화`,
        describe: () => [`Lv.${weapon.level} → Lv.${weapon.level + 1}`, ...next.text],
        canOffer: () => true,
        apply: () => weapon.levelUp(),
      };
    });
}

// 아직 없는 무기의 획득 카드 (시작 무기인 파이어볼은 제외)
function weaponAcquireCards(scene) {
  return Object.keys(WEAPON_CLASSES)
    .filter((key) => WEAPONS[key].acquireText && !scene.weapons.has(key))
    .map((key) => ({
      id: `acquire-${key}`,
      icon: WEAPONS[key].icon,
      name: `${WEAPONS[key].name} 획득`,
      describe: () => ['새 무기!', ...WEAPONS[key].acquireText],
      canOffer: () => true,
      apply: () => scene.weapons.add(key),
    }));
}

// 고를 수 있는 카드 중에서 서로 다른 카드를 무작위로 count장 뽑는다.
export function pickUpgrades(scene, count = UPGRADES.choices) {
  const pool = [...UPGRADE_LIST, ...weaponAcquireCards(scene), ...weaponUpgradeCards(scene)].filter((upgrade) =>
    upgrade.canOffer(scene),
  );
  // 카드 섞기 (Fisher–Yates)
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, count);
  while (picked.length < count) picked.push(FALLBACK_UPGRADE);
  return picked;
}
