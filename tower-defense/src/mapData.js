// 맵 숫자 (GDD 8장). 게임(config.js)과 맵 배치도 스크립트(scripts/make-map-layout.mjs)가 함께 쓴다.
// 길이나 꾸밈 위치를 바꾸면 `npm run layout`으로 배치도 그림을 다시 만든다.

// 한 칸 = 64px. 맵은 가로 20칸 × 세로 9칸이고, 화면 위 56px은 정보 줄, 아래 88px은 버튼 줄이다.
export const TILE = 64;
export const MAP = {
  cols: 20,
  rows: 9,
  top: 56,
  // 적이 지나가는 길: [칸 x, 칸 y] 점을 차례로 잇는다. 왼쪽 밖에서 출발해 S자로 오른쪽 용궁까지.
  path: [
    [-1, 1],
    [16, 1],
    [16, 4],
    [3, 4],
    [3, 7],
    [18, 7],
  ],
  // 용궁이 차지하는 칸 (물고기를 놓을 수 없음)
  palace: { col: 18, row: 6, cols: 2, rows: 3 },
  // 꾸밈 요소 (물고기를 놓을 수 없음)
  decor: [
    { type: 'seaweed', col: 0, row: 6 },
    { type: 'seaweed', col: 7, row: 2 },
    { type: 'seaweed', col: 12, row: 6 },
    { type: 'seaweed', col: 19, row: 2 },
    { type: 'starfish', col: 9, row: 3 },
    { type: 'starfish', col: 14, row: 8 },
    { type: 'anemone', col: 1, row: 8 },
    { type: 'anemone', col: 6, row: 0 },
    { type: 'rock', col: 13, row: 0 },
    { type: 'coral', col: 10, row: 8 },
    { type: 'turtle', col: 18, row: 3 },
  ],
  // 힉스필드 맵 배경(map-background.png)의 길이 게임 속 길과 조금 어긋날 때 고치는 값 (ASSETS.md 5장)
  // x, y: 오른쪽·아래로 몇 px 옮길지 (음수면 왼쪽·위) / scaleX, scaleY: 가로·세로 몇 배로 늘릴지
  backgroundAdjust: { x: 0, y: 0, scaleX: 1, scaleY: 1 },
};

