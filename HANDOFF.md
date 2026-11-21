# 작업 이어하기 (HANDOFF)

다른 컴퓨터로 옮겨서 지금까지의 작업을 그대로 이어가기 위한 안내서.

- 작성일: 2026-11-15 (2026-11-21 갱신)
- 마지막 상태: Survival **v1.0.0** (Prototype · MVP · Alpha · Polish 완료, Release 준비물 완료 → **itch.io 업로드와 브라우저 테스트는 사용자가 직접**: `survival/itch/README.md`)
- 이 문서와 함께 볼 문서: [survival/GDD.md](survival/GDD.md) (확정 기획서), [survival/CHANGELOG.md](survival/CHANGELOG.md) (버전별 변경), [survival/POLISH.md](survival/POLISH.md) (다음 할 일)

---

## 1. 이 폴더가 무엇인가

```
서인/                         ← git 저장소 1개 (이 폴더 전체)
├ HANDOFF.md                 ← 이 문서
├ .gitignore                 ← git 제외 목록 (node_modules, 빌드 임시 폴더, Vercel 인증 정보)
├ .claude/launch.json        ← Claude 앱의 개발 서버 설정 (상대경로라 어느 컴퓨터에서도 동작)
├ 기획 메모 (.txt, .md)       ← 처음 기획할 때 쓴 프롬프트·메모
│
├ my-game-site/              ★ 게임 박스 웹사이트 (Vercel에 배포되는 폴더)
│  ├ index.html, style.css, script.js
│  ├ games.js                ← 게임 목록 (새 게임은 여기에 한 줄 추가)
│  ├ assets/                 ← 카드 그림 (favicon, 게임별 svg)
│  └ games/
│     ├ rock-paper-scissors/ ← 가위바위보 (빌드 없음, 이 폴더가 최신본)
│     └ survival/            ← Survival 빌드 결과 (자동 생성, 직접 고치지 않기)
│
├ survival/                  ★ Survival 원본 코드 (Phaser 3 + Vite)
│  ├ src/                    ← 게임 코드
│  ├ scripts/copy-to-site.mjs← 빌드 결과를 my-game-site/games/survival 로 복사
│  ├ src/images/            ← 직접 만든 이미지 넣는 곳 (ASSETS.md 참고)
│  ├ itch/                  ← itch.io 출시 준비물 (커버·스크린샷·페이지 문구·업로드 방법 README)
│  ├ GDD.md, CHANGELOG.md, POLISH.md, ASSETS.md, README.md
│  └ package.json            ← 버전 번호, 명령어
│
└ rock-paper-scissors/       ← 가위바위보 옛 원본
                               ⚠️ my-game-site/games/rock-paper-scissors 가 더 최신
                               ("게임 목록으로" 버튼이 있음). 정리 예정
```

### 구조 원칙
- **게임마다 원본 폴더**가 있고, 거기서 만든 결과를 **`my-game-site/games/`에 넣는다.**
- Vercel에는 **`my-game-site` 폴더만** 배포한다. (원본 코드·기획서는 공개되지 않음)
- 각 게임은 독립적으로 실행 가능해야 한다. (itch.io에도 따로 올릴 예정)

---

## 2. 지금 컴퓨터에서 할 일 (git에 올리기)

> ✅ **2번 전체 완료 (2026-11-15)**: `survival/.git` 정리, `서인` 폴더 저장소 생성(`main` 브랜치), 첫 커밋, GitHub push.
> GitHub 저장소: **https://github.com/seoin150526-sudo/game_website** (계정 `seoin150526-sudo`)

> ⚠️ **먼저 꼭 할 것: `survival/.git` 폴더 정리** (완료됨, 기록용)
> `survival` 폴더 안에 따로 만든 git 저장소(커밋 1개)가 있다. 이대로 `서인` 폴더에서 git을 시작하면,
> git이 `survival`을 "다른 저장소"로 취급해서 **survival 코드가 하나도 올라가지 않는다.**
> 그 커밋에 있던 내용은 모두 지금 파일로 남아 있으므로, `survival/.git` 폴더만 지우면 된다.

1. `survival/.git` 폴더 삭제 (숨김 폴더)
2. `서인` 폴더에서 저장소 만들기

   ```bash
   git init
   ```

   ```bash
   git add -A
   ```

   ```bash
   git status
   ```

   `git status` 결과에 아래가 **없는지** 확인한다.
   - `node_modules`
   - `my-game-site/.env.local`
   - `my-game-site/.vercel`

   이것들이 보이면 커밋하지 말고 멈춘다. (Vercel 인증 정보가 올라가면 안 됨)

   ```bash
   git commit -m "게임 박스 + Survival v0.3.17 전체"
   ```

3. GitHub에서 **비공개(Private) 빈 저장소**를 만든다. (README·.gitignore 추가 체크하지 않기, 이름은 영어 예: `game-box`)
4. GitHub가 알려주는 주소로 연결하고 올리기

   ```bash
   git branch -M main
   ```

   ```bash
   git remote add origin https://github.com/seoin150526-sudo/game_website.git
   ```

   ```bash
   git push -u origin main
   ```

> Claude에게 "HANDOFF.md 2번을 진행해줘"라고 하면 1~2번을 대신 해 준다. (삭제 전에 확인을 묻는다)

---

## 3. 새 컴퓨터에서 처음 한 번 할 일

### 3-1. 설치할 프로그램
| 프로그램 | 이전 컴퓨터 버전 | 용도 |
|---|---|---|
| Node.js | v24.21.0 (v20 이상이면 됨) | Survival 실행·빌드 |
| Git | 2.55 | 코드 받기·올리기 |
| Python | 3.13 (선택) | 게임 박스를 내 컴퓨터에서 열어 볼 때 |
| Claude 앱 (Code 탭) | — | 이어서 개발 |

### 3-2. 코드 받기

```bash
git clone https://github.com/seoin150526-sudo/game_website.git 서인
```

### 3-3. Survival 도구 설치 (`node_modules`는 git에 없으므로 필수)

```bash
cd 서인/survival
```

```bash
npm install
```

### 3-4. 잘 되는지 확인
- Survival 개발 서버: `survival` 폴더에서 `npm run dev` → http://localhost:5190
- 게임 박스: `서인` 폴더에서 `python -m http.server 5189 --directory my-game-site` → http://localhost:5189
- Claude 앱에서는 `서인` 폴더를 열면 `.claude/launch.json`의 `survival-dev`, `game-box`, `rps-battle`로 바로 켤 수 있다.

---

## 4. 배포 (Vercel)

- 사이트 주소: **https://game-box-beta.vercel.app**
- Vercel 프로젝트 이름: `game-box`
- **지금 배포된 버전은 v0.2.8** (무기 1개 시절). 최신 v1.0.0은 아직 배포하지 않았다.
- 게임 박스 폴더(`my-game-site/games/survival`)의 빌드는 **v1.0.0** (2026-11-21 `npm run build:site`). 배포만 하면 된다.
- git에 올리거나 clone하는 것만으로는 사이트가 바뀌지 않는다.

### 새 컴퓨터에서 배포하는 방법 (둘 중 하나)

**A. GitHub 연동 자동 배포 (추천, 여러 컴퓨터에서 편함)**
1. vercel.com → `game-box` 프로젝트 → Settings → Git → GitHub 저장소 연결
2. Settings → Build & Deployment → **Root Directory를 `my-game-site`**로 지정, Build Command는 비워 둔다 (정적 사이트)
3. 이후로는 **커밋 → `git push`만 하면 자동 배포**

**B. 직접 배포**
`.vercel`(연결 정보)은 git에 없으므로, 새 컴퓨터에서는 먼저 연결해야 한다.

```bash
cd 서인/my-game-site
```

```bash
npx vercel link
```

로그인 후 **기존 프로젝트 `game-box`를 선택**한다. (새 프로젝트를 만들면 다른 주소의 사이트가 생긴다)

```bash
npx vercel --prod
```

---

## 5. 개발 작업 흐름 (지금까지 지켜 온 규칙)

### 5-1. 기능 하나를 고칠 때마다
1. `survival/src/` 코드 수정 (수치는 대부분 `src/config.js`에 모여 있음)
2. 브라우저에서 실제로 확인 (`npm run dev`)
3. 버전 올리기: `survival` 폴더에서

   ```bash
   npm version patch --no-git-tag-version
   ```

4. `survival/CHANGELOG.md` 맨 위에 변경 내용 기록
5. 기획이 바뀌었으면 `survival/GDD.md`의 해당 항목과 **맨 아래 "결정 기록" 표**에 날짜와 함께 기록
6. 게임 박스에 반영:

   ```bash
   npm run build:site
   ```

   (빌드해서 `my-game-site/games/survival`로 자동 복사)
7. `서인` 폴더에서 커밋 → push

### 5-2. 진행 방식 (기획서 PART 14·15 규칙)
- 한 번에 작은 기능 하나씩 구현하고, 테스트 방법을 알려 준 뒤 **확인을 받고 다음으로** 넘어간다.
- 기획서 내용을 우선하고, 기획에 없던 수치를 정하면 GDD에 "정한 값"으로 남긴다.
- 실제로 확인하지 않은 기능을 "정상 작동"이라고 하지 않는다.
- 설명은 초보자도 이해할 수 있게 한국어로 한다.

### 5-3. 개발용 키 (개발 서버 `npm run dev`에서만 동작, 빌드한 게임에서는 자동으로 꺼짐 — v0.3.27)
| 키 | 기능 |
|---|---|
| K | 지금 시각에 나올 수 있는 몬스터 10마리 추가 |
| T | 게임 시간 +30초 |
| L | 바로 레벨업 |
| M | 마법진 바로 소환 |
| B | 5:59로 이동 (보스전 확인) |

왼쪽 위 개발용 정보와 테스트 키는 `survival/src/config.js`의 `SHOW_DEBUG_INFO`(= 개발 서버일 때만 true)로 정해진다. 개발 중 잠깐 끄고 보려면 `false`로 바꾼다.

---

## 6. 지금까지 진행 상황

| 단계 | 상태 | 버전 |
|---|---|---|
| Prototype (이동, 맵, 몬스터, 기본 공격) | ✅ 완료 | 0.1.x |
| MVP (체력, 경험치, 레벨업, 화면들) | ✅ 완료 | 0.2.x |
| Alpha (무기 4종, 특수 몬스터, 마법진, 보스, 승리) | ✅ 완료 | 0.3.x |
| Polish | ✅ 완료 (P6 사운드는 건너뜀) | 0.3.18~0.3.27 |
| **Release (itch.io)** | 🔨 준비물 완료, 업로드·Chrome·Edge·Firefox 테스트는 직접 | 1.0.0 |

### 기획서에서 바뀐 주요 결정 (자세한 건 GDD.md 맨 아래 "결정 기록")
- 주인공 이름 **루나 → 루미엔** (무기 이름 "루나 슬래셔"는 그대로)
- 루나 슬래셔 범위 30 → 60px, 검기는 보는 방향으로 15° 부채꼴, 0.15초 간격으로 차례 발사
- 수호자 수리검 1.5배 크기, 썬더볼트 감전 6초
- 최대 체력 카드 회복량 40, 슬라임 체력 40, 도마뱀 체력 200 (점 눈, 테두리 없는 둥근 모습)
- 보스: 체력 4500, 에너지볼 4개씩, 특수 공격은 경고 → 돌진(초당 1000px) → 360도 검기 18개
- 그래픽: 사용자가 AI로 이미지를 직접 만들 예정. 지금은 `survival/src/gfx/placeholders.js`의 코드 그림(임시). 만든 이미지는 `survival/src/images/`에 넣으면 자동 교체 (목록·프롬프트: `survival/ASSETS.md`). 그림 전체 보기: 개발 서버에서 `/assets-preview.html`

---

## 7. 다음에 할 일

### 7-1. 먼저 정해야 할 것 (질문 3개, 답을 아직 못 받음)
1. **사운드**: 2026-11-21 결정 — **사운드 없이 출시**
2. **추가 기능**: 피해 숫자(v0.3.22), 보석 자석(v0.3.23), 공격력·쿨타임 카드(v0.3.24) 완료. 남은 후보: 자석 범위·방어력 카드, 회복 물약
3. **이미지 에셋 목록과 AI 프롬프트**: v0.3.25에서 완료 (survival/ASSETS.md)

### 7-2. Polish 순서 (자세한 평가는 survival/POLISH.md)
| 순서 | 작업 |
|---|---|
| P1 ✅ v0.3.18 | 루미엔 애니메이션: 대기 흔들림, 공격 시 지팡이 휘두르기 (걷기 흔들림은 떨려 보여서 v0.3.20에서 제거) |
| P2 ✅ v0.3.21 | 몬스터 애니메이션 + 쓰러지는 연출 |
| P3 ✅ v0.3.22 | 타격감: 명중 불꽃, 피해 숫자 |
| P4 ✅ v0.3.23~24 | 성장: 보석 자석, 패시브 카드(공격력 +50%, 쿨타임 -10%) |
| P5 ✅ v0.3.25 | 이미지 에셋 목록·AI 프롬프트(survival/ASSETS.md) + 이미지 교체 구조 |
| P6 ⏭ 건너뜀 | 사운드 (사운드 없이 출시하기로 결정) |
| P7 ✅ v0.3.26 | 난이도 조정: 보스 에너지볼 4개 → 5개, 이후 직접 플레이로 "난이도 좋음" 확인 (2026-11-21) |
| P8 ✅ v0.3.27 | 출시 준비: 개발용 정보·테스트 키는 빌드에서 자동으로 꺼짐, 성능(150마리 최악 7.9ms)·전체 흐름 점검 |

### 7-3. Release (2026-11-21 준비물 완료, v1.0.0)
- ✅ 버전 1.0.0
- ✅ itch.io용 ZIP: `survival`에서 `npm run release` → `survival/release/survival-v1.0.0.zip` (맨 위에 `index.html`, git에는 안 올라감)
- ✅ 커버(630×500)·스크린샷 6장: `survival/itch/` (개발 서버 콘솔에서 `await __release.all()`로 다시 찍기, AI 이미지 넣은 뒤 다시 찍을 것)
- ✅ 페이지 문구(한국어·영어)·업로드 설정·체크리스트: `survival/itch/README.md`
- ⬜ **직접**: itch.io 업로드, Chrome·Edge·Firefox에서 한 판씩 테스트 (README 4장 체크리스트)

### 7-4. 정리할 것
- 바깥 `rock-paper-scissors/`를 게임 박스 쪽 최신본과 맞추거나 정리
- ~~게임 박스 빌드를 최신으로 다시 만들기~~ (v0.3.27로 완료)
- 공개 사이트(v0.2.8)를 최신으로 다시 배포

---

## 8. 새 컴퓨터의 Claude에게 처음 할 말 (복사해서 사용)

이전 대화 기록은 컴퓨터를 옮기면 따라오지 않는다. 아래처럼 시작하면 이 문서와 기획서를 읽고 이어서 작업한다.

```
서인 폴더의 HANDOFF.md를 먼저 읽고, survival/GDD.md, survival/CHANGELOG.md, survival/POLISH.md도 읽어줘.
나는 Survival 게임을 Polish 단계부터 이어서 만들고 있어.
HANDOFF.md 5-2의 진행 규칙대로 한 번에 하나씩 작업하고 내 확인을 받아줘.
먼저 7-1의 질문 3개를 선택지로 물어봐줘.
```

---

## 9. 주의 사항
- **`my-game-site/.env.local`과 `.vercel/`은 절대 GitHub에 올리지 않는다.** (Vercel 인증 정보, `.gitignore`로 제외되어 있음)
- `my-game-site/games/survival/`은 직접 고치지 않는다. 원본(`survival/`)을 고친 뒤 `npm run build:site`로 덮어쓴다.
- 여러 컴퓨터에서 작업하면 시작 전에 `git pull`, 끝나면 커밋 → `git push`.
- 최고 점수·설정은 각 브라우저에 저장되므로 컴퓨터를 옮기면 0부터 시작한다. (정상)
