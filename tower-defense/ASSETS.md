# fish! 그림 목록과 힉스필드 프롬프트 (4단계 그림 준비)

- 작성일: 2026-11-22 (v0.3.1 기준, 2026-11-28 용왕 그림 삭제)
- 지금 게임의 그림은 모두 코드로 그린 **임시 그림**이다. 아래 목록대로 힉스필드(Higgsfield)로 그림을 만들어 넣으면 하나씩 바뀐다.
- 한꺼번에 다 만들 필요 없다. **넣은 그림만 바뀌고, 나머지는 임시 그림 그대로** 동작한다.
- 그림만 바뀐다. 사거리, 공격력, 충돌 같은 숫자는 바뀌지 않는다.

---

## 1. 넣는 방법

1. 힉스필드에서 그림을 만든다. 프롬프트는 **3장의 공통 스타일 + 4장의 각 그림 프롬프트**를 이어 붙인다.
2. **배경을 투명하게** 만든다. 힉스필드에서 투명 배경이 안 나오면 배경 제거 도구(예: remove.bg)를 쓴다.
   - 맵 배경과 시작 화면 그림은 배경을 지우지 **않는다**.
3. 파일 이름을 표의 **파일 이름**으로 바꾼다. (예: `tower-squirt.png`) PNG, WEBP, JPG 모두 된다.
4. `tower-defense/src/images/` 폴더에 넣는다.
5. `npm run dev`로 켜 둔 상태면 브라우저가 새로고침되며 바로 바뀐다.

### 그림 한눈에 보기 (미리보기 페이지)
`npm run dev`를 켠 뒤 **http://localhost:5192/assets-preview.html** 을 열면 게임의 그림 27개가 묶음별로 보인다.
- 지금 임시 그림이 어떻게 생겼는지 확인하거나, 힉스필드에 **참고 이미지**로 넣을 때 쓴다 (화면 캡처)
- 직접 넣은 그림은 **초록 테두리**와 "직접 넣은 그림" 표시가 붙는다
- 개발용이라 게임 빌드(게임 박스·itch.io)에는 들어가지 않는다

### 게임이 자동으로 해 주는 것
- **크기**: 아무 크기여도 된다 (1024×1024 그대로 OK). 투명한 여백을 잘라내고, 표의 **게임 속 크기** 안에 비율을 지켜 줄여 넣는다.
- **방향**: 물고기와 적은 게임이 목표나 가는 방향 쪽으로 돌린다. 그래서 그림은 **모두 오른쪽을 보게** 만든다.
- **3단계 업그레이드**: 같은 그림을 조금 크게 보여 주고 금색 테두리를 두른다. 따로 그림을 만들 필요 없다.
- **밤**: 게임이 배경을 어둡게 만든다. 밤 그림을 따로 만들 필요 없다.
- **상태 색**: 느려지면 파랗게, 감전되면 노랗게, 방해받으면 회색으로 게임이 물들인다.

### 꼭 지킬 것
- **완전히 위에서 내려다본 모습**으로 만든다. (GDD 8장: 시점은 완전히 위에서)
  - 사람은 헤엄치는 모습을 위에서 본 것처럼: 머리가 오른쪽, 다리(오리발)가 왼쪽
- **오른쪽을 보는 모습**으로 만든다.
- 그림 안에 **글자를 넣지 않는다.**
- **바닥 그림자를 넣지 않는다.** (배경을 지울 때 지저분해짐)
- 게임 속 크기가 아주 작다 (물고기 48×48). **선이 굵고 모양이 단순해야** 작게 줄여도 알아볼 수 있다. 세밀한 그림은 뭉개진다.
- **한 그림에 하나만** 가운데에 둔다.

---

## 2. 우선순위

| 순서 | 묶음 | 이유 |
|---|---|---|
| ① | 물고기 9종 | 내가 직접 놓고 계속 보는 그림. 게임의 인상을 정함 |
| ② | 적 4종 + 보스 | 화면에서 가장 많이 움직임 |
| ③ | 맵 배경 | 화면 전체 분위기. **맵 배치도**를 참고 이미지로 넣어야 함 (5장) |
| ④ | 시작 화면 그림 | 처음 보는 화면 |
| ⑤ | UI 아이콘·투사체 | 작아서 마지막에 |
| 선택 | 꾸밈 (해초·불가사리·말미잘) | **맵 배경을 만들면 필요 없다** (배경 그림 안에 그려 넣기 때문) |

---

## 3. 공통 스타일 (모든 프롬프트 앞에 붙이기)

모든 그림의 느낌이 같아야 하므로, 아래 문장을 **매번 앞에 붙이고** 뒤에 각 그림의 프롬프트를 이어 쓴다.

### 캐릭터·물고기·아이콘용

```
16-bit pixel art game sprite, top-down view seen from directly above, cute chibi proportions, bold dark outline, simple readable shapes, limited color palette, deep sea mood with navy blue tones, serious and tense atmosphere, single object centered, facing right, full body visible, transparent background, no text, no shadow
```

### 배경용 (맵 배경, 시작 화면)

```
16-bit pixel art game background, deep sea underwater world, dark navy and deep blue water, faint light rays from above, serious and tense atmosphere, limited color palette, no characters, no text, no UI
```

- 기획서의 스타일: 픽셀아트, 2등신, 위에서 내려다본 시점, 진지하고 긴장감 있는 바닷속 (GDD 1·8·10장)
- 픽셀이 너무 잘게 나오면 `large pixels, low resolution`을 더한다.
- 같은 모델·같은 설정으로 만들면 스타일이 잘 맞는다. **마음에 드는 그림이 하나 나오면, 그 그림을 참고 이미지로 넣고** `same art style as the reference image`를 더해서 나머지를 만들면 좋다.
- 비율: 캐릭터·물고기·아이콘은 **1:1**, 나룻배·잠수함은 **16:9**처럼 가로로 긴 비율, 배경은 5장 참고.

---

## 4. 그림 목록

### ① 물고기 (GDD 5장)

| 파일 이름 | 게임 속 크기 | 무엇 | 프롬프트 (공통 스타일 뒤에) |
|---|---|---|---|
| `tower-squirt.png` | 48×48 | 물총고기 | `archerfish, white body with bold black vertical stripes, small pointed mouth ready to shoot water` |
| `tower-puffer.png` | 48×48 | 복어 (까치복어) | `round black pufferfish with white spots, small fins, big eyes, slightly puffed body` |
| `tower-eel.png` | 56×56 | 전기뱀장어 | `long yellow electric eel, wavy S-shaped body, small blue electric sparks around it` |
| `tower-marlin.png` | 56×56 | 청새치 | `blue marlin, sleek blue body with lighter belly, long sharp spear-like bill pointing right, tall dorsal fin` |
| `tower-clam.png` | 48×48 | 조개 | `pink scallop shell seen from above, ridged fan-shaped shell, slightly open` ※ 조개는 돌지 않으므로 방향은 상관없음 |
| `tower-seahorse.png` | 48×48 | 해마 | `red seahorse, curled tail, long snout pointing right, small fin on back` |
| `tower-seadragon.png` | 56×56 | 해룡 (해마의 진화) | `leafy sea dragon, orange-red body with many leaf-like yellow and green fins, long snout pointing right, elegant` ※ 해마 그림을 참고 이미지로 넣으면 진화 느낌이 잘 산다 |
| `tower-flyingfish.png` | 56×56 | 날치 (낮 전용) | `flying fish, blue body, very large transparent wing-like pectoral fins spread wide` |
| `tower-anglerfish.png` | 56×56 | 초롱아귀 (밤 전용) | `black deep sea anglerfish, big mouth with sharp white teeth, glowing yellow lure on a stalk above its head` |

### ② 적·보스 (GDD 6장)

| 파일 이름 | 게임 속 크기 | 무엇 | 프롬프트 (공통 스타일 뒤에) |
|---|---|---|---|
| `enemy-diver.png` | 40×40 | 스쿠버다이버 | `scuba diver swimming, seen from above, yellow wetsuit, grey air tank on back, black flippers on the left, head with diving mask on the right` |
| `enemy-angler.png` | 44×44 | 낚싯대 어부 | `fisherman swimming underwater, seen from above, brown jacket, straw hat, holding a fishing rod pointing right` |
| `enemy-harpoon.png` | 44×44 | 작살 어부 | `fisherman swimming underwater, seen from above, dark grey clothes, holding a harpoon with black shaft and white metal tip pointing right` |
| `enemy-boat.png` | 72×44 | 나룻배 | `small brown wooden rowboat seen from directly above, bow pointing right, wooden planks and two seats` |
| `enemy-sub.png` | 112×52 | 보스 잠수함 | `large black military submarine seen from directly above, bow pointing right, conning tower in the middle, propeller on the left, red warning light, menacing` |

### ③ 맵 배경·시작 화면

| 파일 이름 | 게임 속 크기 | 무엇 | 프롬프트 (배경용 공통 스타일 뒤에) |
|---|---|---|---|
| `map-background.png` | 1280×576 | 게임 맵 전체 | 5장을 꼭 읽고 만든다 |
| `menu-background.png` | 1280×720 | 시작 화면 그림 | `wide view of the deep sea, a glowing underwater dragon palace with red roofs and gold trim in the distance, silhouettes of fish, divers' lights far away, large empty dark area in the upper center for the game title` ※ 비율 **16:9**. 배경을 지우지 않는다 |

### ④ 꾸밈 (선택)

| 파일 이름 | 게임 속 크기 | 무엇 | 프롬프트 (공통 스타일 뒤에) |
|---|---|---|---|
| `deco-seaweed.png` | 48×48 | 해초 (선택) | `clump of dark green seaweed seen from above` |
| `deco-starfish.png` | 40×40 | 불가사리 (선택) | `orange starfish seen from above` |
| `deco-anemone.png` | 44×44 | 말미잘 (선택) | `pink sea anemone seen from above, round with tentacles` |

> 꾸밈 3개는 **맵 배경 그림이 없을 때만** 쓰인다. 맵 배경을 만들면 그 안에 그려 넣으면 된다.

### ⑤ UI 아이콘·투사체

| 파일 이름 | 게임 속 크기 | 무엇 | 프롬프트 (공통 스타일 뒤에, `game icon,`을 앞에 더하기) |
|---|---|---|---|
| `icon-coin.png` | 16×16 | 돈(G) | `gold coin` |
| `icon-heart.png` | 18×16 | 생명 | `red heart` |
| `icon-sun.png` | 24×24 | 낮 표시 | `yellow sun` |
| `icon-moon.png` | 24×24 | 밤 표시 | `pale crescent moon` |
| `proj-water.png` | 12×12 | 물총고기의 물방울 | `small blue water droplet` |
| `proj-ink.png` | 14×14 | 해마·해룡의 먹물 | `small dark purple ink blob` |

### 그림으로 바꾸지 않는 것
- `fx-spark` (맞을 때 하얀 반짝이), `fx-bubble` (떠오르는 물방울): 효과라서 코드로 그린 것을 그대로 쓴다.
- 버튼, 상점 카드, 정보 줄: 코드로 그린 물방울 버튼을 그대로 쓴다.

---

## 5. 맵 배경 만들기 (가장 중요)

맵 배경은 **게임 속 길과 그림 속 길의 위치가 정확히 맞아야** 한다. 길이 어긋나면 적이 그림 속 길이 아닌 곳으로 다닌다.

### 5-1. 맵 배치도
`tower-defense/art/` 폴더에 배치도 그림이 있다. (길이나 꾸밈 위치를 바꾸면 `npm run layout`으로 다시 만든다)

| 파일 | 쓰는 곳 |
|---|---|
| `art/map-layout.png` | **힉스필드 참고 이미지**로 넣는다. 글자 없이 색만 있다 |
| `art/map-layout-grid.png` | 내가 확인하는 용도. 칸 선과 **물고기를 놓을 수 없는 칸(빨간 칸)**이 보인다 |

배치도의 색 뜻:
- **갈색 띠** = 적이 다니는 흙길
- **빨간 네모 (금색 테두리)** = 용궁 (오른쪽 아래)
- **초록 점** = 해초, **주황 점** = 불가사리, **분홍 점** = 말미잘
- **남색** = 바다 (물고기를 놓는 곳)

### 5-2. 힉스필드에서 만드는 법
1. `art/map-layout.png`를 **참고 이미지(reference)**로 넣는다. 구도를 따라 그리게 하는 기능이 있으면 그걸 쓴다.
2. 비율은 **21:9**처럼 가로로 아주 긴 비율로 한다. (게임 맵은 1280×576 = 20:9. 조금 달라도 게임이 맞춰 늘린다)
3. 프롬프트 (배경용 공통 스타일 뒤에):

```
top-down game map of the sea floor seen from directly above, follow the reference image layout exactly, the brown band is a winding sandy dirt path on the sea floor, the red rectangle at the bottom right is an underwater dragon palace with red roof tiles and gold trim seen from above, green dots are clumps of seaweed, orange dots are starfish, pink dots are sea anemones, the dark blue areas are open sea floor with small rocks and sand, no characters, no fish
```

4. 배경은 지우지 않는다. 파일 이름을 `map-background.png`로 바꿔 `src/images/`에 넣는다.

### 5-3. 길이 맞는지 확인하기
1. `npm run dev`로 게임을 켜고 **시작**을 누른다.
2. 키보드 **G**를 누른다. (개발 서버에서만 됨)
   - **노란 선** = 적이 실제로 다니는 길
   - **빨간 칸** = 물고기를 놓을 수 없는 칸 (길·용궁·꾸밈)
3. 노란 선이 그림 속 흙길 가운데를 지나면 성공. 다시 **G**를 누르면 사라진다.

### 5-4. 조금 어긋났을 때 고치는 법
`src/mapData.js`의 `backgroundAdjust` 숫자를 바꾼다. 저장하면 바로 바뀐다.

```js
backgroundAdjust: { x: 0, y: 0, scaleX: 1, scaleY: 1 },
```

| 증상 | 고치는 값 |
|---|---|
| 그림 속 길이 노란 선보다 **오른쪽**에 있음 | `x`를 음수로 (예: `x: -12`) |
| 그림 속 길이 노란 선보다 **아래**에 있음 | `y`를 음수로 (예: `y: -8`) |
| 그림 속 길 간격이 노란 선보다 **넓음** (가로) | `scaleX`를 1보다 작게 (예: `0.97`) |
| 그림 속 길 간격이 노란 선보다 **넓음** (세로) | `scaleY`를 1보다 작게 |

많이 어긋나면 숫자로 고치기보다 **배치도를 참고 이미지로 다시 넣어 새로 만드는 것**이 낫다.
반대로 그림이 마음에 들어서 **길을 그림에 맞추고 싶으면**, `src/mapData.js`의 `path`(길의 꺾이는 칸)와 `decor`(꾸밈 칸)를 바꾸고 `npm run layout`으로 배치도를 다시 만든다.

---

## 6. 실제로 만든 방법 (2026-11-28, v0.4.0)

힉스필드 **Nano Banana Pro**(1:1, 1K)로 그림 7장을 만들어 전부 바꿨다. 원본은 `art/higgsfield/`에 있다.

| 원본 | 내용 | 들어간 곳 |
|---|---|---|
| `sheet-fish.png` | 물고기 9종을 한 장에 (3×3, 초록 배경) | `tower-*.png` 9개 |
| `sheet-enemies.png` | 다이버·낚싯대 어부·작살 어부·나룻배·잠수함 | `enemy-*.png` 5개 |
| `sheet-icons.png` | 동전·하트·해·달·물방울·먹물 | `icon-*.png`, `proj-*.png` 6개 |
| `sheet-decor.png` | 용궁·해초·불가사리·말미잘·바위·산호·거북이 | `art/higgsfield/parts/`, `deco-*.png` |
| `tex-seabed.png`, `tex-sand.png` | 바다 바닥, 흙길 무늬 (반복용) | 맵 배경 재료 |
| `menu-bg.png` | 시작 화면 그림 | `menu-background.png` (아래쪽 16:9로 자름) |

### 한 장에 여러 개 만들기 (스프라이트 시트)
- 한 장에 여러 그림을 같이 만들면 **스타일이 저절로 똑같아진다.**
- 배경은 **아주 진한 초록(#00FF00)**으로 만들게 하고, 아래 스크립트가 초록을 지우고 하나씩 잘라 준다.

```bash
python scripts/cut-sprites.py art/higgsfield/sheet-fish.png tower-squirt tower-puffer tower-eel tower-marlin tower-clam tower-seahorse tower-seadragon tower-flyingfish tower-anglerfish
```

- 이름 순서: 시트에서 **위 줄부터, 왼쪽 → 오른쪽**. 건너뛸 그림은 `-`
- 한 그림만 다시 만들고 싶으면 힉스필드에서 그 그림만 초록 배경으로 만들어 `cut-sprites.py <파일> <이름>`으로 넣으면 된다

### 맵 배경은 조립해서 만든다
힉스필드 페이지에 참고 이미지를 올리는 대신, 바닥·흙길 무늬와 꾸밈 그림을 따로 만들고 **`src/mapData.js`의 길 위치대로 조립**한다. 그래서 길이 항상 정확히 맞는다.

```bash
python scripts/make-map-background.py
```

- 길·꾸밈 위치를 바꾸면 이 명령만 다시 실행하면 된다
- 모래는 분위기에 맞게 0.75배 어둡게, 가장자리는 조금 어둡게(비네트) 처리한다

### 시점: 옆모습으로 바꿈
- 위에서 내려다본 물고기는 알아보기 어려워서, 힉스필드가 그린 **옆모습**을 그대로 썼다. (맵 바닥은 위에서 본 모습)
- 그래서 게임은 물고기·적을 **돌리지 않고, 왼쪽을 볼 때 좌우만 뒤집는다.**
- 옆모습 그림의 게임 속 크기는 `src/gfx/placeholders.js`의 `IMAGE_SIZES`에서 정한다.

---

## 7. 움직임 프레임·방향 자세·공격 효과 (2026-11-28, v0.5.0)

그림 한 장 대신 **프레임 여러 장을 차례로 넘겨** 움직이게 했다. 원본 시트는 `art/higgsfield/anim/`.

### 파일 이름 규칙 (`src/images/`)
| 이름 | 뜻 |
|---|---|
| `<이름>-1.png` ~ `<이름>-4.png` | 헤엄치는 프레임 (다이버는 8장). 1초에 6장(적은 8장) 넘긴다 |
| `<이름>-up-1.png` ~ | 위를 보는/올라가는 자세 프레임 |
| `<이름>-down-1.png` ~ | 아래를 보는/내려가는 자세 프레임 |
| `fx-<효과>-1.png` ~ | 공격 효과 프레임 (한 번 재생하고 사라짐) |

- 프레임이 2장 이상 있으면 자동으로 움직인다. 없으면 한 장짜리 그림을 그대로 쓴다
- **왼쪽**은 오른쪽 그림을 뒤집어 쓴다. 목표·가는 방향이 30도보다 위/아래면 up/down 자세로 바꾼다
- 감전되면 움직임이 멈추고, 느려지면 움직임도 느려지고, 일시정지·2배속에도 맞춘다
- 물고기는 제자리에서 살짝 떠 있고(위아래로 흔들림), 적도 헤엄치며 살짝 흔들린다 (코드)

### 만든 것
| 종류 | 그림 |
|---|---|
| 헤엄 프레임 | 물고기 9종, 적 5종 |
| 위/아래 자세 | 물총고기·복어·전기뱀장어·청새치·해마·해룡·초롱아귀 (조개는 방향 없음, 날치는 뛰어오르는 공격이라 제외) |
| 아래 자세 (적) | 다이버·낚싯대 어부·작살 어부(아래로 헤엄), 나룻배·잠수함(앞모습). 지금 길에는 위로 가는 구간이 없어 위 자세는 없음 |
| 공격 효과 | `fx-splash` 물총·날치 착지, `fx-shockwave` 복어, `fx-lightning` 전기뱀장어, `fx-slash` 청새치, `fx-whirl` 조개, `fx-ink` 해마·해룡, `fx-glow` 초롱아귀 |

### 프레임 시트 만드는 프롬프트 (힉스필드)
```
Pixel art animation sprite sheet: 4 frames of the SAME <캐릭터 설명>, side view facing right,
arranged in a 2x2 grid (frame 1 top-left, frame 2 top-right, frame 3 bottom-left, frame 4 bottom-right),
each frame centered in its own quarter with wide empty space around it, on a flat solid pure green #00FF00 background.
Identical size, colors and design in every frame; <움직임 설명>, and the movement must be clearly visible between frames.
16-bit pixel art, bold dark outline, limited palette, no text, no numbers, no labels, no shadows.
```
- 위/아래 자세: `swimming diagonally UPWARD: the whole body is tilted about 45 degrees so the head points to the upper right ...`
- 한 장에 4프레임을 같이 만들어야 프레임끼리 모양이 똑같다

### 자르기
```bash
python scripts/cut-frames.py art/higgsfield/anim/tower-squirt.png tower-squirt
```
- 4장을 **같은 상자**로 자르고 무게중심을 맞춰서 프레임마다 흔들리지 않는다
- 칸 수가 다르면 뒤에 `가로 세로` (예: 다이버 `2 4`), 잘못 나온 칸은 `SKIP=1` 처럼 뺀다
- 자른 뒤 자동으로 게임 크기로 줄인다 (`scripts/shrink-images.py`, 긴 변 192px, 효과 256px)
- 시트에 칸 테두리가 그려져 나와도 얇은 선은 자동으로 지운다. 테두리가 그림에 붙은 칸은 `SKIP`으로 뺀다

