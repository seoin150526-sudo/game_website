// 그림 미리보기 페이지 (assets-preview.html, 개발용)
// 게임과 똑같이 그림을 만들고(직접 넣은 그림이 있으면 그걸로), 한 화면에 모아 보여 준다.
import Phaser from 'phaser';
import { createPlaceholders, TEX, SIZES } from '../gfx/placeholders.js';
import { preloadImageAssets, hasImage } from '../gfx/imageAssets.js';

// ASSETS.md와 같은 묶음 (우선순위 순서)
const GROUPS = [
  ['① 물고기', ['squirt', 'puffer', 'eel', 'marlin', 'clam', 'seahorse', 'seadragon', 'flyingfish', 'anglerfish'], false],
  ['② 적·보스', ['diver', 'angler', 'harpoon', 'boat', 'sub'], false],
  ['③ 맵 배경·시작 화면', ['mapBg', 'menuBg'], true],
  ['④ 꾸밈 (맵 배경을 만들면 필요 없음)', ['seaweed', 'starfish', 'anemone', 'rock', 'coral', 'turtle'], false],
  ['⑤ UI 아이콘·투사체', ['coin', 'heart', 'sun', 'moon', 'water', 'ink'], false],
  ['그림으로 바꾸지 않는 것 (효과)', ['spark', 'bubble'], false],
];

class PreviewScene extends Phaser.Scene {
  preload() {
    preloadImageAssets(this);
  }

  create() {
    createPlaceholders(this);
    const pictures = {};
    Object.entries(TEX).forEach(([name, key]) => {
      const [w, h] = SIZES[key] ?? [0, 0];
      if (!this.textures.exists(key)) {
        pictures[name] = { key, url: null, w, h, own: false };
        return;
      }
      const source = this.textures.get(key).getSourceImage();
      const canvas = document.createElement('canvas');
      canvas.width = source.width;
      canvas.height = source.height;
      canvas.getContext('2d').drawImage(source, 0, 0);
      pictures[name] = { key, url: canvas.toDataURL(), w: source.width, h: source.height, own: hasImage(this, key) };
    });
    render(pictures);
    setTimeout(() => this.game.destroy(true), 0); // 그림을 다 옮겼으니 숨은 게임은 끈다
  }
}

function render(pictures) {
  const groups = document.getElementById('groups');
  const zoom = document.getElementById('zoom');
  const bg = document.getElementById('bg');

  const draw = () => {
    groups.innerHTML = '';
    let total = 0;
    let own = 0;
    GROUPS.forEach(([title, names, wide]) => {
      const h2 = document.createElement('h2');
      h2.textContent = title;
      const grid = document.createElement('div');
      grid.className = `grid${wide ? ' wide' : ''}`;
      names.forEach((name) => {
        const p = pictures[name];
        if (!p) return;
        total += 1;
        if (p.own) own += 1;
        const card = document.createElement('div');
        card.className = `card${p.own ? ' replaced' : ''}`;
        const pic = document.createElement('div');
        pic.className = `pic ${bg.value}`;
        if (p.url) {
          const img = document.createElement('img');
          img.src = p.url;
          if (!wide) img.style.width = `${p.w * Number(zoom.value)}px`;
          pic.appendChild(img);
        } else {
          pic.innerHTML = '<div class="empty">아직 없음<br>(지금은 코드로 그린 바다를 씀)</div>';
        }
        const label = document.createElement('div');
        label.className = 'name';
        label.textContent = `${p.key}.png`;
        const meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = `게임 속 크기 ${p.w}×${p.h}`;
        const tag = document.createElement('span');
        tag.className = `tag ${p.own ? 'image' : 'code'}`;
        tag.textContent = p.own ? '직접 넣은 그림' : '임시 그림';
        card.append(pic, label, meta, tag);
        grid.appendChild(card);
      });
      groups.append(h2, grid);
    });
    document.getElementById('count').textContent = `직접 넣은 그림 ${own} / ${total}`;
  };
  zoom.addEventListener('change', draw);
  bg.addEventListener('change', draw);
  draw();
}

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'phaser',
  width: 8,
  height: 8,
  scene: PreviewScene,
});
