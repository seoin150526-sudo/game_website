# itch.io 출시 준비물 (Release)

- 작성일: 2026-11-21 (Survival **v1.0.0**)
- itch.io 업로드는 계정이 필요해서 **직접** 한다. 이 폴더에 올릴 것과 붙여 넣을 문구가 다 있다.

---

## 1. 올릴 파일

| 파일 | 어디에 | 비고 |
|---|---|---|
| `survival/release/survival-v1.0.0.zip` | Uploads | 게임 본체 (353 KB). `npm run release`로 다시 만들 수 있음. git에는 안 올라감 |
| `cover.png` (630×500) | Cover image | 게임 목록에 보이는 대표 그림 |
| `screenshot-1-title.png` ~ `screenshot-6-victory.png` (1280×720) | Screenshots | 6장. 순서대로 올리기 |

### 다시 만들기
- **ZIP**: `survival` 폴더에서 아래 명령 → `release/survival-v<버전>.zip`

  ```bash
  npm run release
  ```

- **스크린샷·커버**: `npm run dev`로 켠 게임에서 브라우저 콘솔(F12)에 아래를 입력하면 이 폴더에 다시 저장된다. AI 이미지를 넣은 뒤 다시 찍으면 된다. (Claude에게 "스크린샷 다시 찍어줘"라고 해도 됨)

  ```js
  await __release.all()
  ```

  - 장면별로 따로 찍기: `__release.title()`, `early()`, `swarm()`, `cover()`(swarm 다음에), `levelUp()`(swarm 다음에), `boss()`, `victory()`(boss 다음에)
  - 촬영 중에는 게임이 코드로 진행된다 (루미엔 무적, 몬스터 자동 생성). 개발 서버 브라우저의 최고 점수가 바뀔 수 있다 (출시본과 상관없음)

---

## 2. itch.io 업로드 순서

1. https://itch.io 로그인 → 오른쪽 위 계정 메뉴 → **Upload new project**
2. 아래 표대로 채운다.

| 항목 | 값 |
|---|---|
| Title | `Survival` |
| Project URL | 예: `survival-lumien` (영어·숫자·`-`) |
| Short description or tagline | 아래 3장의 "한 줄 소개" |
| Classification | Games |
| Kind of project | **HTML** |
| Release status | Released |
| Pricing | No payments (무료) |
| Uploads | `survival-v1.0.0.zip` 올리고 **"This file will be played in the browser"** 체크 |
| Embed options → Viewport dimensions | **960 × 540** (노트북 화면에도 맞음. 게임이 크기에 맞춰 늘어남) |
| Embed options → Frame options | **Fullscreen button** 체크, Mobile friendly 체크 안 함 (키보드 필요), Automatically start on page load 체크 안 함 |
| Details → Description | 아래 3장의 "소개 글" 붙여 넣기 |
| Genre | Action |
| Tags | `survival`, `roguelite`, `pixel-art`, `magic`, `top-down`, `singleplayer`, `auto-shooter` |
| Cover image | `cover.png` |
| Screenshots | `screenshot-1` ~ `screenshot-6` |
| Visibility & access | 처음엔 **Draft**로 저장 → 페이지에서 직접 플레이해 본 뒤 **Public** |

3. **Save & view page** → 페이지에서 게임을 실행해 4장 체크리스트를 확인한다.

---

## 3. 페이지 문구 (복사해서 붙여 넣기)

### 한 줄 소개
```
마지막 마법사 루미엔이 되어 끝없이 몰려오는 몬스터 속에서 6분 동안 살아남아라!
```

### 소개 글 (Description)
```
🔮 Survival — 마지막 마법사 루미엔의 생존기

어둠에 잠긴 숲, 사방에서 몬스터 떼가 몰려옵니다.
마지막 마법사 루미엔이 되어 6분 동안 살아남고, 마지막에 나타나는 종말의 군주를 쓰러뜨리세요!

■ 이렇게 놀아요
- 공격은 자동! 움직이며 몬스터를 피하고, 떨어진 파란 보석을 모으세요.
- 레벨이 오를 때마다 카드 3장 중 하나를 골라 강해집니다.
- 무기 4종(푸른 파이어볼 · 루나 슬래셔 · 수호자 · 썬더볼트)을 모아 Lv5 최종 강화까지!
- 공격력 증가 · 쿨타임 감소 카드로 나만의 조합을 만드세요.
- 60초마다 나타나는 마법진 안에서 5초 버티면 보너스 강화. 단, 안에서는 받는 피해 2배!
- 6:00, 종말의 군주 등장. 경고를 보고 돌진과 검기를 피하세요.

■ 조작
- WASD : 이동
- 스페이스바 : 화염 폭풍 (주변 몬스터를 불태우고 밀어냄, 15초마다)
- ESC : 일시정지
- 마우스 / 1·2·3 키 : 강화 카드 선택

■ 알아 두기
- PC 브라우저(키보드)용 게임입니다. 소리는 없습니다.
- 최고 점수는 브라우저에 저장됩니다.
- 게임 화면을 한 번 클릭해야 키보드가 먹어요.

──────────

🔮 Survival — The Last Wizard

Hordes of monsters pour out of the dark forest.
Play as Lumien, the last wizard: survive for 6 minutes and defeat the Lord of Doom!

- Auto-attack: just move, dodge, and collect blue gems.
- Level up and pick 1 of 3 cards. Collect 4 weapons and max them out.
- Stand in the magic circle for 5 seconds for a bonus upgrade (but you take double damage inside!).

Controls: WASD move · SPACE fire storm · ESC pause · Mouse / 1-2-3 pick a card
PC browser with keyboard. No sound.

──────────
v1.0.0 · Made with Phaser 3 (MIT License)
```

---

## 4. 출시 전 체크리스트

| 확인 | 어디서 | 상태 |
|---|---|---|
| ZIP을 풀면 맨 위에 `index.html` | 내 컴퓨터 | ✅ (2026-11-21 Claude 확인) |
| ZIP으로 푼 게임 실행: 시작 화면 v1.0.0, 게임 시작, ESC 일시정지, 빠진 파일 없음 | 내 컴퓨터 (Chromium) | ✅ (2026-11-21 Claude 확인) |
| 개발용 정보·테스트 키가 꺼져 있음, "게임 목록으로" 버튼 없음 | 내 컴퓨터 | ✅ (2026-11-21 Claude 확인) |
| **Chrome**에서 한 판 끝까지 (시작 → 레벨업 → 보스 또는 사망 → Retry) | itch.io 페이지 | ⬜ 직접 |
| **Edge**에서 한 판 | itch.io 페이지 | ⬜ 직접 |
| **Firefox**에서 한 판 | itch.io 페이지 | ⬜ 직접 |
| 전체 화면 버튼(itch.io 오른쪽 아래)으로 커졌다 돌아오기 | itch.io 페이지 | ⬜ 직접 |
| 게임 화면을 클릭한 뒤 WASD·스페이스·ESC가 먹는지 | itch.io 페이지 | ⬜ 직접 |
| 커버·스크린샷이 페이지에 잘 보이는지 | itch.io 페이지 | ⬜ 직접 |

문제가 있으면 증상(어느 브라우저, 무엇을 했을 때)을 Claude에게 알려 주면 고친 뒤 `npm run release`로 ZIP을 다시 만든다. itch.io에서는 Uploads의 기존 파일을 지우고 새 ZIP을 올리면 된다.
