/* =========================================================
   게임 박스 - script.js
   메뉴, 게임 카드, 검색, 다크 모드, 나뭇잎을 담당해요.
   게임 정보는 games.js에서 읽어 오니까 이 파일은 고치지 않아도 돼요.
   ========================================================= */
(function () {
  'use strict';

  const NEW_DAYS = 7;   // 올린 지 며칠 동안 NEW 표시를 보여줄지
  const LEAF_COUNT = 14;
  const THEME_KEY = 'gameBox_theme';

  const games = (typeof GAMES === 'undefined' ? [] : GAMES.slice())
    .sort((a, b) => b.date.localeCompare(a.date)); // 최신 게임이 맨 앞

  const gameUrl = (game) => 'games/' + game.folder + '/index.html';

  function isNew(game) {
    const days = (Date.now() - new Date(game.date + 'T00:00:00').getTime()) / 86400000;
    return days >= 0 && days < NEW_DAYS;
  }

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  /* ---------- 네비게이션 바 ---------- */
  const menu = document.getElementById('gb-menu');
  const menuList = document.getElementById('gb-menu-list');
  const toggle = document.getElementById('gb-toggle');

  games.forEach((game) => {
    const item = make('li');
    const link = make('a', 'gb-menu__link', game.title);
    link.href = gameUrl(game);
    item.appendChild(link);
    menuList.appendChild(item);
  });

  function setMenuOpen(open) {
    menu.classList.toggle('gb-is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  }

  toggle.addEventListener('click', () => setMenuOpen(!menu.classList.contains('gb-is-open')));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.gb-header')) setMenuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });

  /* 메뉴가 한 줄을 넘으면 마우스 휠로도 옆으로 밀 수 있어요. */
  menuList.addEventListener('wheel', (event) => {
    if (menuList.scrollWidth <= menuList.clientWidth || event.deltaY === 0) return;
    event.preventDefault();
    menuList.scrollLeft += event.deltaY;
  }, { passive: false });

  /* ---------- 게임 카드 ---------- */
  const cardBox = document.getElementById('gb-cards');

  function buildCard(game) {
    const card = make('article', 'gb-card');

    const frame = make('div', 'gb-card__frame');
    const image = make('img', 'gb-card__image');
    image.src = game.image;
    image.alt = game.title + ' 대표 그림';
    frame.appendChild(image);
    if (isNew(game)) frame.appendChild(make('span', 'gb-card__new', 'NEW'));

    const body = make('div', 'gb-card__body');
    body.appendChild(make('h3', 'gb-card__title', game.title));
    body.appendChild(make('p', 'gb-card__intro', game.intro));

    const play = make('a', 'gb-btn', '플레이');
    play.href = gameUrl(game);
    play.setAttribute('aria-label', game.title + ' 플레이');
    body.appendChild(play);

    card.appendChild(frame);
    card.appendChild(body);
    return card;
  }

  const cards = games.map((game) => {
    const node = buildCard(game);
    cardBox.appendChild(node);
    return { node, text: (game.title + ' ' + game.intro).toLowerCase() };
  });

  /* ---------- 게임 검색 ---------- */
  const search = document.getElementById('gb-search');
  const empty = document.getElementById('gb-empty');

  function applySearch() {
    const word = search.value.trim().toLowerCase();
    let shown = 0;
    cards.forEach((card) => {
      const match = card.text.includes(word);
      card.node.hidden = !match;
      if (match) shown += 1;
    });
    empty.hidden = shown > 0;
  }

  search.addEventListener('input', applySearch);
  applySearch();

  /* ---------- 다크 모드 ---------- */
  const themeButton = document.getElementById('gb-theme');

  function showTheme() {
    const dark = document.documentElement.dataset.theme === 'dark';
    themeButton.textContent = dark ? '밝은 모드' : '다크 모드';
    themeButton.setAttribute('aria-pressed', String(dark));
  }

  themeButton.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    if (dark) document.documentElement.dataset.theme = 'dark';
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch (e) { /* 저장이 막혀 있어도 지금 화면에서는 동작해요. */ }
    showTheme();
  });
  showTheme();

  /* ---------- 움직이는 나뭇잎 ---------- */
  const forest = document.querySelector('.gb-forest');
  const random = (min, max) => min + Math.random() * (max - min);

  for (let i = 0; i < LEAF_COUNT; i += 1) {
    const leaf = make('span', 'gb-leaf' + (i % 3 === 0 ? ' gb-leaf--light' : ''));
    const duration = random(16, 30);
    leaf.style.setProperty('--x', random(0, 100).toFixed(1) + 'vw');
    leaf.style.setProperty('--size', random(12, 24).toFixed(0) + 'px');
    leaf.style.setProperty('--drift', random(-14, 14).toFixed(1) + 'vw');
    leaf.style.setProperty('--spin', random(240, 620).toFixed(0) + 'deg');
    leaf.style.setProperty('--duration', duration.toFixed(1) + 's');
    leaf.style.setProperty('--delay', (-random(0, duration)).toFixed(1) + 's');
    forest.appendChild(leaf);
  }
})();
