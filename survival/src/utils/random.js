// 같은 씨앗(seed)을 넣으면 항상 같은 순서의 난수가 나오는 랜덤 함수 (mulberry32).
// 맵 구역을 다시 만들어도 나무·바위가 같은 자리에 나오게 하는 데 쓴다.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 구역 좌표 두 개와 판 씨앗을 섞어 하나의 씨앗으로 만든다.
export function hashCoords(x, y, seed) {
  let h = (seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
