# Survival

마법사 루미엔이 사방에서 몰려오는 몬스터를 자동 공격으로 처치하며 6분 동안 살아남고, 종말의 군주를 쓰러뜨리는 2D 탑다운 생존 액션 게임.

- 기획서: [GDD.md](GDD.md)
- 변경 기록: [CHANGELOG.md](CHANGELOG.md)
- 기술: Phaser 3 + Vite

## 명령어

`survival` 폴더의 터미널에서 실행한다.

| 명령 | 하는 일 |
|---|---|
| `npm install` | 처음 한 번, 필요한 도구 설치 |
| `npm run dev` | 개발용 서버 실행 → http://localhost:5190 |
| `npm run build` | itch.io용 빌드 → `dist/` |
| `npm run build:site` | 게임 박스용 빌드 → `../my-game-site/games/survival/` 에 자동 복사 |
| `npm run release` | itch.io용 빌드 + ZIP → `release/survival-v<버전>.zip` (업로드 방법은 [itch/README.md](itch/README.md)) |

## 게임 박스 연결

- 게임 박스(`my-game-site`)의 `games.js`에 등록되어 있다.
- 게임을 고친 뒤 `npm run build:site`를 실행하면 게임 박스 안의 게임이 최신으로 바뀐다.
- 게임 박스용 빌드에만 메뉴 화면에 "← 게임 목록으로" 버튼이 나온다. itch.io용 빌드에는 나오지 않는다.

## 버전

`package.json`의 `version`이 게임 화면 오른쪽 아래에 표시된다. 단계를 마칠 때마다 올리고 `CHANGELOG.md`에 기록한다.
