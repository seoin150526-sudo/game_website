// 점수 = 처치 수 × 10 + 생존 초 × 5 + 레벨 × 100 + 보스 처치 5000 (GDD 2장)
export const SCORE = {
  perKill: 10,
  perSecond: 5,
  perLevel: 100,
  bossBonus: 5000,
};

export function calcScore({ kills, seconds, level, bossKilled = false }) {
  return (
    kills * SCORE.perKill +
    Math.floor(seconds) * SCORE.perSecond +
    level * SCORE.perLevel +
    (bossKilled ? SCORE.bossBonus : 0)
  );
}
