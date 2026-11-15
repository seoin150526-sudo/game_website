// 설정 값 (브라우저에 저장해서 다음에 켜도 유지된다)
// 저장이 막힌 환경(시크릿 창 등)에서도 오류 없이 기본값으로 동작한다.
const STORAGE_KEY = 'survival_settings';
const DEFAULTS = {
  screenShake: true, // 맞거나 화염 폭풍을 쓸 때 화면 흔들림
};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return { ...DEFAULTS, ...saved };
  } catch (e) {
    return { ...DEFAULTS };
  }
}

const values = load();

export const Settings = {
  get(key) {
    return values[key];
  },
  set(key, value) {
    values[key] = value;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    } catch (e) {
      // 저장이 막혀 있어도 이번 실행 동안은 적용된다.
    }
  },
};
