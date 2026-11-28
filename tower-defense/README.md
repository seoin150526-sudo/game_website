# fish!

용왕이 되어 물고기로 용궁을 지키는 바닷속 타워 디펜스 게임. (Phaser 3 + Vite)

- 기획서: [GDD.md](GDD.md)
- 바뀐 점: [CHANGELOG.md](CHANGELOG.md)
- 그림 목록·힉스필드 프롬프트: [ASSETS.md](ASSETS.md)
- 지금 단계: **움직이는 그림·공격 효과 (v0.5.0)**. MVP: 물고기 6종(+해룡 진화) + 낮 전용 날치·밤 전용 초롱아귀, 적 4종, 보스, 15웨이브, 낮/밤

## 실행하기

처음 한 번만:

```bash
npm install
```

개발 서버 켜기 (http://localhost:5192):

```bash
npm run dev
```

## 숫자 고치기

가격, 공격력, 체력, 웨이브 같은 숫자는 모두 `src/config.js`에 있다. 맵(길·꾸밈·용궁 위치)은 `src/mapData.js`.
고치고 저장하면 개발 서버가 켜진 브라우저가 바로 새로고침된다.

## 조작

| 조작 | 방법 |
|---|---|
| 물고기 설치 | 상점 → 물고기 → 길이 아닌 빈 칸 클릭 (오른쪽 클릭 또는 Esc로 취소) |
| 진화 / 업그레이드 / 팔기 | 설치한 물고기 클릭 (해마는 5초 뒤 해룡 진화) |
| 일찍 부르기 | 적이 다 나온 뒤 "다음 웨이브" (+15G) |
| 용왕의 힘 | 상점이 닫혀 있을 때 커서를 적 위에 올려 두면 자동 공격 (0.5초마다 10 피해). 휴대폰은 적을 누르고 있기 |
| 일시정지 | Esc 또는 버튼 |
| 2배속 | F 또는 버튼 |

## 폴더

```
src/
├ config.js        숫자 모음 (여기만 고치면 됨)
├ mapData.js       맵 숫자 (길, 꾸밈, 용궁, 배경 위치 조정)
├ main.js          게임 시작
├ scenes/          시작 화면, 게임 화면, 결과 화면
├ objects/         적, 물고기, 투사체
├ systems/         맵, 화면 효과
├ ui/Button.js     물방울 버튼
├ gfx/             임시 그림(placeholders.js), 그림 교체(imageAssets.js)
├ tools/           그림 미리보기 페이지
└ images/          힉스필드 그림 넣는 곳
art/               맵 배치도 (npm run layout)
```

## 그림 넣기

1. [ASSETS.md](ASSETS.md)의 프롬프트로 힉스필드에서 그림을 만든다
2. 파일 이름대로 `src/images/`에 넣는다
3. http://localhost:5192/assets-preview.html 에서 확인한다

힉스필드 시트(초록 배경)를 잘라 넣기, 맵 배경 다시 조립하기 (ASSETS.md 6장):

```bash
python scripts/cut-sprites.py art/higgsfield/sheet-fish.png tower-squirt tower-puffer ...
```

```bash
python scripts/make-map-background.py
```

맵 배치도 다시 만들기:

```bash
npm run layout
```

## 게임 박스에 올리기 (6단계에서)

```bash
npm run build:site
```

빌드 결과가 `../my-game-site/games/tower-defense/`로 복사된다.
