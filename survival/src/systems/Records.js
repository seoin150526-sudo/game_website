// 최고 기록 (브라우저에 저장해서 다음에 켜도 남아 있다)
// 저장이 막힌 환경(시크릿 창 등)에서도 오류 없이 동작하고, 그때는 이번 실행 동안만 기억한다.
const STORAGE_KEY = 'survival_records';

let memory = { bestScore: 0, bestTime: 0, wins: 0 };
try {
  memory = { ...memory, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
} catch (e) {
  // 저장된 기록을 읽을 수 없으면 0부터 시작한다.
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch (e) {
    // 저장이 막혀 있어도 이번 실행 동안은 기억한다.
  }
}

export const Records = {
  get bestScore() {
    return memory.bestScore;
  },

  // 한 판이 끝났을 때 부른다. 최고 점수를 새로 세웠으면 true
  submit({ score, seconds, victory }) {
    const isNewBest = score > memory.bestScore;
    if (isNewBest) memory.bestScore = score;
    memory.bestTime = Math.max(memory.bestTime, Math.floor(seconds));
    if (victory) memory.wins += 1;
    save();
    return isNewBest;
  },
};
