# 이미지 에셋 목록과 AI 프롬프트 (Polish P5)

- 작성일: 2026-11-21 (v0.3.25 기준)
- 지금 게임의 그림은 모두 코드로 그린 **임시 그림**이다. 아래 목록대로 AI로 이미지를 만들어 넣으면 하나씩 바뀐다.
- 한꺼번에 다 만들 필요 없다. **넣은 것만 바뀌고, 나머지는 임시 그림 그대로** 동작한다.

---

## 1. 넣는 방법

1. AI로 이미지를 만든다. (아래 3장의 공통 스타일 + 각 그림의 프롬프트)
2. **배경을 투명하게** 만든다. (AI 도구의 "배경 제거" 기능이나 remove.bg 같은 사이트)
3. 파일 이름을 표의 **파일 이름**으로 바꾼다. (예: `slime.png`) PNG 또는 WEBP
4. `survival/src/images/` 폴더에 넣는다.
5. `npm run dev`로 켜 둔 상태면 브라우저가 새로고침되며 바로 바뀐다.

### 그림 한눈에 보기 (미리보기 페이지)
`npm run dev`를 켠 뒤 **http://localhost:5190/assets-preview.html** 을 열면 게임의 그림 51개가 묶음별로 크게 보인다.
- 지금 그림(코드 임시 그림)이 어떻게 생겼는지 확인하거나, AI에 **참고 이미지**로 넣을 때 쓴다 (화면 캡처)
- 이미지를 넣으면 초록 테두리와 "직접 넣은 이미지" 표시가 붙어서, 무엇이 바뀌었는지 바로 보인다
- 개발용이라 빌드(게임 박스·itch.io)에는 들어가지 않는다

### 자동으로 해 주는 것
- **크기**: 아무 크기여도 된다 (1024×1024 그대로 OK). 투명한 여백을 잘라내고, 표의 **게임 속 크기** 안에 비율을 지켜 줄여 넣는다.
- **위치**: 서 있는 것(캐릭터·몬스터·나무 등)은 **발이 아래쪽 끝에 닿게**, 나머지는 가운데에 놓는다.
- **충돌 판정은 바뀌지 않는다.** 그림만 바뀐다.
- **움직임 그림**: 슬라임의 납작·길쭉, 보스 숨쉬기는 기본 그림 하나로 자동으로 만든다.
- **걸음 그림**이 없으면 기본 그림을 그대로 쓴다 (움직임만 없어짐).
- **최종 강화 색 그림**(보라 파이어볼·보라 슬래셔·붉은 수리검·파란 번개 아이콘)이 없으면 기본 그림을 그 색으로 물들여서 쓴다.

### 꼭 지킬 것
- **오른쪽을 보는 모습**으로 만든다. (왼쪽으로 갈 때는 게임이 좌우를 뒤집는다)
- 그림 안에 **글자를 넣지 않는다.**
- 바닥 그림자는 넣지 않는다. (배경 제거할 때 지저분해짐)
- 게임 속 크기가 아주 작다 (루미엔 32×32). **선이 굵고 모양이 단순해야** 작게 줄여도 알아볼 수 있다. 세밀한 그림은 뭉개진다.

---

## 2. 우선순위

| 순서 | 묶음 | 이유 |
|---|---|---|
| ① | 루미엔, 몬스터 4종, 보스 | 화면에서 가장 많이 보이고 게임의 인상을 정함 |
| ② | 무기·투사체, 보석 | 계속 화면에 날아다님 |
| ③ | 카드·HUD 아이콘 | 레벨업 때 크게 보임 |
| ④ | 맵 (바닥, 나무, 바위 등) | 배경. 스타일을 맞추는 마지막 단계 |
| ⑤ | 선택: 걸음 그림, 최종 강화 색 그림 | 없어도 자동으로 대신함 |

---

## 3. 공통 스타일 (모든 프롬프트 앞에 붙이기)

모든 그림의 느낌이 같아야 하므로, 아래 문장을 **매번 앞에 붙이고** 뒤에 각 그림의 프롬프트를 이어 쓴다.

```
16-bit pixel art game sprite, cute dark fantasy, chibi proportions, bold dark outline, simple shapes, limited color palette, purple and navy night mood with blue and purple magic glow, 3/4 top-down view, single object centered, facing right, full body visible, transparent background, no text, no ground shadow
```

- 기획서(GDD 11장)의 스타일: 16비트 느낌 픽셀아트, 배경은 보라·남색, 마법은 파랑·보라.
- 픽셀아트가 너무 잘게 나오면 `large pixels, low resolution`을 더한다.
- 같은 AI 도구·같은 설정으로 만들면 스타일이 잘 맞는다. 마음에 드는 그림이 나오면 그 그림을 "참고 이미지"로 넣어 나머지를 만들면 좋다.

---

## 4. 에셋 목록

### ① 캐릭터·몬스터·보스

| 파일 이름 | 게임 속 크기 | 무엇 | 프롬프트 (공통 스타일 뒤에) |
|---|---|---|---|
| `lumien-body.png` | 32×32 | 주인공 루미엔 (**지팡이 없이**) | `young wizard girl, big head, blue hooded robe, short black hair, cheerful face, empty hands, no staff, no weapon` |
| `lumien-staff.png` | 4×26 | 루미엔의 지팡이 (따로 움직임) | `magic wooden staff standing straight up vertically, glowing light blue crystal on top, thin and long, nothing else` |
| `slime.png` | 24×20 | 어둠의 슬라임 | `small round dark slime monster, purple jelly body, two black eyes, glossy highlight` |
| `bat.png` | 30×22 | 어둠의 박쥐 (날개 올림) | `small dark bat monster, black wings spread upward, glowing red eyes, flying` |
| `lizard.png` | 34×28 | 어둠의 도마뱀 | `cute round chubby black lizard monster, small dot eyes, pink blush cheeks, tiny horns, small bat wings, curled tail, short legs, no outline glow` |
| `knight.png` | 30×36 | 저주받은 기사 (방패 있음) | `small cursed knight, black armor, red glowing eye slit, holding red-patterned shield in front and red sword` |
| `knight-broken.png` | 30×36 | 저주받은 기사 (방패 부서진 뒤) | `small cursed knight, black armor, red glowing eye slit, holding only a red sword, no shield, cracked armor` |
| `boss.png` | 96×96 | 종말의 군주 (보스) | `giant evil sorcerer boss, huge white robe with hood, shadowed face with red eyes, holding a dark staff topped with a large red gem, menacing` |

> 루미엔은 **몸과 지팡이를 따로** 만들어야 한다. 게임이 공격할 때 지팡이만 휘두르기 때문이다. 몸 그림은 오른손 쪽이 비어 있으면 자연스럽다.

### ② 무기·투사체·보석

| 파일 이름 | 게임 속 크기 | 무엇 | 프롬프트 (공통 스타일 뒤에) |
|---|---|---|---|
| `fireball.png` | 16×16 | 푸른 파이어볼 | `round blue magic fireball, bright white core, glowing blue flames, orb shape` |
| `slasher-sword.png` | 32×10 | 루나 슬래셔 검 (오른쪽을 향해 눕힌 칼) | `glowing blue magic sword lying horizontally, blade pointing right, golden hilt on the left, slim` |
| `slasher-wave.png` | 24×28 | 루나 슬래셔 검기 | `blue crescent-shaped sword energy slash, curved arc opening to the left, glowing, motion` |
| `shuriken.png` | 30×30 | 수호자 수리검 | `silver four-bladed shuriken, blue gem in the center, light blue glow, seen from above` |
| `energy-ball.png` | 22×22 | 보스 에너지볼 | `dark red and black energy orb, evil magic, crackling red glow` |
| `boss-wave.png` | 24×28 | 보스 검기 | `red crescent-shaped dark energy slash, curved arc opening to the left, glowing crimson` |
| `gem.png` | 28×30 | 경험치 보석 | `small bright blue diamond-shaped crystal gem, vertical rhombus, soft blue glow around it` |

### ③ 카드·HUD 아이콘 (모두 24×24)

| 파일 이름 | 무엇 | 프롬프트 (공통 스타일 뒤에, `game icon,`을 앞에 더하기) |
|---|---|---|
| `icon-heart.png` | 최대 체력 증가 | `red heart` |
| `icon-boots.png` | 이동 속도 증가 | `blue boots with small white wings, speed lines` |
| `icon-potion.png` | 체력 회복 | `green healing potion bottle with cork` |
| `icon-power.png` | 공격력 증가 | `bold red upward arrow, power up, orange glow` |
| `icon-hourglass.png` | 쿨타임 감소 | `hourglass with golden frame and blue sand` |
| `icon-flame.png` | 화염 폭풍 (SPACE 스킬) | `big orange and red flame` |
| `icon-fireball.png` | 파이어볼 무기 | `blue magic fireball orb` |
| `icon-slasher.png` | 루나 슬래셔 무기 | `glowing blue sword pointing diagonally up-right, golden hilt` |
| `icon-guardian.png` | 수호자 무기 | `silver four-bladed shuriken with blue center` |
| `icon-thunder.png` | 썬더볼트 무기 | `yellow lightning bolt` |

### ④ 맵

| 파일 이름 | 게임 속 크기 | 무엇 | 프롬프트 (공통 스타일 뒤에) |
|---|---|---|---|
| `ground.png` | 128×128 | 바닥 (반복해서 깔림) | `seamless tileable dark forest ground texture, dark green grass and soil, top-down, subtle, low contrast` ※ 이것만 **배경 제거하지 않는다**, `transparent background`·`single object` 빼기 |
| `tree.png` | 48×64 | 나무 | `dark spooky forest tree, purple-tinted leaves, thick trunk` |
| `rock.png` | 40×32 | 바위 | `grey mossy boulder` |
| `tombstone.png` | 18×22 | 묘비 | `small old grey tombstone, cracked` |
| `ruin.png` | 56×26 | 무너진 돌담 | `low broken stone wall ruin, grey bricks` |
| `mushroom.png` | 10×10 | 버섯 | `tiny glowing purple mushroom` |
| `grass.png` | 14×10 | 풀 | `small tuft of dark green grass` |
| `dirt.png` | 96×40 | 흙바닥 얼룩 | `flat oval patch of brown dirt on the ground, top-down, soft edges` |
| `fog.png` | 128×128 | 시작 화면 안개 | `soft white fog cloud, blurry, wispy` ※ 게임이 보라색으로 물들여 씀. 흰색으로 만들기 |

### ⑤ 선택 (없으면 자동으로 대신함)

| 파일 이름 | 무엇 | 없을 때 |
|---|---|---|
| `bat-down.png` | 박쥐 날개 내린 모습 | `bat.png`를 그대로 씀 (날갯짓 없음) |
| `lizard-step.png` | 도마뱀 다른 발 든 모습 | `lizard.png` 그대로 |
| `knight-step.png`, `knight-broken-step.png` | 기사 다른 발 든 모습 | 기본 기사 그림 그대로 |
| `fireball-purple.png`, `icon-fireball-purple.png` | 파이어볼 최종 강화 (보라) | 기본 그림을 보라색으로 물들임 |
| `slasher-sword-purple.png`, `slasher-wave-purple.png`, `icon-slasher-purple.png` | 루나 슬래셔 최종 강화 (보라) | 보라색으로 물들임 |
| `shuriken-red.png`, `icon-guardian-red.png` | 수호자 최종 강화 (붉은색) | 붉은색으로 물들임 |
| `icon-thunder-blue.png` | 썬더볼트 최종 강화 (파란색) | 파란색으로 물들임 |
| `slime-squash.png`, `slime-stretch.png`, `boss-breathe.png` | 움직임 그림 | 기본 그림으로 자동 생성 (넣을 필요 거의 없음) |

> 걸음 그림을 만들 때는 기본 그림을 AI에 참고 이미지로 넣고 `same character, other leg lifted, walking pose` 처럼 요청하면 같은 모습으로 나온다.

---

## 5. 이미지로 바꾸지 않는 것

아래는 코드로 그리는 효과라서 이미지 파일이 없다. 색과 크기는 `src/config.js`에서 조정한다.

- 썬더볼트 번개 줄기, 화염 폭풍, 마법진, 보스 돌진 경고 표시
- 작은 불꽃·입자 (`spark`): 게임이 여러 색으로 물들여 쓰므로 흰 점 그대로 둔다
- 체력바·경험치바·버튼 등 UI

---

## 6. 잘 안 될 때

| 증상 | 해결 |
|---|---|
| 그림이 안 바뀜 | 파일 이름 철자(소문자, `-` 위치)와 확장자(`.png`/`.webp`) 확인. 폴더가 `survival/src/images/`인지 확인. 브라우저 새로고침 |
| 그림이 너무 작게 보임 | 이미지에 투명하지 않은 배경(흰 바탕 등)이 남아 있어 여백이 안 잘린 것. 배경 제거 다시 |
| 캐릭터가 공중에 떠 보임 | 발 아래에 그림자나 반투명 얼룩이 남아 있음. 지우기 |
| 뭉개져서 알아보기 어려움 | 더 단순하고 굵은 선으로 다시 만들기 (`simple shapes, bold outlines` 강조) |
| 왼쪽을 보고 있음 | 이미지 편집 도구에서 좌우 반전 |
