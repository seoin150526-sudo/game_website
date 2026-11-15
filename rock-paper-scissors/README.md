# 가위바위보 배틀

가위바위보를 해서 이기면 상대 HP를 깎는 전투 게임.

## 실행
`index.html`을 브라우저로 열면 바로 플레이할 수 있어요. 서버가 필요 없어요.

## 파일 구조
```
rock-paper-scissors/
├ index.html   화면 구조
├ style.css    디자인 (모든 클래스는 rpsb- 로 시작)
├ script.js    게임 규칙과 연출 (전역 변수 없음)
└ assets/
  ├ images/    (지금은 비어 있음: 캐릭터와 배경은 코드로 그린 픽셀 아트)
  └ sounds/    (지금은 비어 있음)
```

## 게임 아카이브에 합칠 때
1. 이 폴더를 통째로 `my-game-site/games/rock-paper-scissors/`에 넣어요.
2. `index.html`의 `data-archive-url=""`에 게임 목록 주소를 적어요.
   예) `data-archive-url="../../index.html"`
   그러면 시작 화면의 **나가기** 버튼이 게임 목록으로 돌아가요.
3. 저장 데이터는 `localStorage`의 `rpsBattle_v1_profile` 키 하나만 써요.

## 규칙 숫자 바꾸기
`script.js` 맨 위의 `RULES`에서 HP, 공격력, 회복량, 확률, 아이템 지급 간격(`itemEvery`, 지금은 2라운드마다) 등을 바꿀 수 있어요.
