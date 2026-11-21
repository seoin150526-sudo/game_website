// 그림 미리보기 페이지 (assets-preview.html, 개발용)
// 게임과 똑같이 임시 그림을 만들고(직접 넣은 이미지가 있으면 그걸로), 한 화면에 모아 보여 준다.
import Phaser from 'phaser';
import { createPlaceholderTextures, TEX } from '../gfx/placeholders.js';
import { createTextureFromImage, preloadImageAssets, replacedTextureKeys } from '../gfx/imageAssets.js';

// ASSETS.md와 같은 묶음
const GROUPS = [
  ['① 캐릭터·몬스터·보스', ['playerBody', 'playerStaff', 'slime', 'bat', 'lizard', 'knight', 'knightBroken', 'boss']],
  ['② 무기·투사체·보석', ['fireball', 'sword', 'wave', 'shuriken', 'energyBall', 'bossWave', 'gem']],
  ['③ 카드·HUD 아이콘', ['iconHeart', 'iconBoots', 'iconPotion', 'iconPower', 'iconHourglass', 'iconFlame', 'iconFireball', 'iconSlasher', 'iconGuardian', 'iconThunder']],
  ['④ 맵', ['ground', 'tree', 'rock', 'tombstone', 'ruin', 'mushroom', 'grass', 'dirt', 'fog']],
  ['⑤ 선택 (움직임·최종 강화 색)', ['batDown', 'lizardStep', 'knightStep', 'knightBrokenStep', 'slimeSquash', 'slimeStretch', 'bossBreathe', 'fireballPurple', 'iconFireballPurple', 'swordPurple', 'wavePurple', 'iconSlasherPurple', 'shurikenRed', 'iconGuardianRed', 'iconThunderBlue']],
  ['이미지로 바꾸지 않는 것', ['player', 'spark']],
];

class PreviewScene extends Phaser.Scene {
  preload() {
    preloadImageAssets(this);
  }

  create() {
    createPlaceholderTextures(this, createTextureFromImage);
    const replaced = new Set(replacedTextureKeys(this));
    const own = new Set(Object.values(TEX).filter((key) => this.textures.exists(`raw:${key}`)));
    const pictures = {};
    Object.entries(TEX).forEach(([name, key]) => {
      const source = this.textures.get(key).getSourceImage();
      const canvas = document.createElement('canvas');
      canvas.width = source.width;
      canvas.height = source.height;
      canvas.getContext('2d').drawImage(source, 0, 0);
      pictures[name] = { key, url: canvas.toDataURL(), w: source.width, h: source.height };
    });
    render(pictures, replaced, own);
    setTimeout(() => this.game.destroy(true), 0); // 그림을 다 옮겼으니 숨은 게임은 끈다
  }
}

function render(pictures, replaced, own) {
  const groups = document.getElementById('groups');
  const zoom = document.getElementById('zoom');
  const bg = document.getElementById('bg');

  const draw = () => {
    groups.innerHTML = '';
    GROUPS.forEach(([title, names]) => {
      const h2 = document.createElement('h2');
      h2.textContent = title;
      const grid = document.createElement('div');
      grid.className = 'grid';
      names.forEach((name) => {
        const p = pictures[name];
        if (!p) return;
        const card = document.createElement('div');
        card.className = `card${replaced.has(p.key) ? ' replaced' : ''}`;
        const pic = document.createElement('div');
        pic.className = `pic ${bg.value}`;
        const img = document.createElement('img');
        img.src = p.url;
        // 큰 그림(바닥·보스·안개)은 칸에 들어가게 덜 키운다
        const scale = Math.min(Number(zoom.value), 120 / p.w, 120 / p.h);
        img.width = Math.round(p.w * scale);
        img.height = Math.round(p.h * scale);
        pic.append(img);
        const label = document.createElement('div');
        label.className = 'name';
        label.textContent = `${p.key}.png`;
        const meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = `${p.w}×${p.h}`;
        const tag = document.createElement('span');
        if (own.has(p.key)) {
          tag.className = 'tag image';
          tag.textContent = '직접 넣은 이미지';
        } else if (replaced.has(p.key)) {
          tag.className = 'tag auto';
          tag.textContent = '이미지로 자동 생성';
        } else {
          tag.className = 'tag code';
          tag.textContent = '코드 임시 그림';
        }
        card.append(pic, label, meta, tag);
        grid.append(card);
      });
      groups.append(h2, grid);
    });
    document.getElementById('count').textContent =
      `전체 ${Object.keys(pictures).length}개 · 직접 넣은 이미지 ${own.size}개`;
  };

  zoom.addEventListener('change', draw);
  bg.addEventListener('change', draw);
  draw();
}

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'phaser',
  width: 1,
  height: 1,
  pixelArt: true,
  banner: false,
  scene: [PreviewScene],
});
