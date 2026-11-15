import { MAP, DEPTH } from '../config.js';
import { TEX } from '../gfx/placeholders.js';
import { createRandom, hashCoords } from '../utils/random.js';

// 끝없는 맵을 512px 구역 단위로 만들고 지운다.
// 같은 판에서는 같은 구역에 다시 가도 나무·바위가 같은 자리에 있다. (구역 좌표로 난수 씨앗을 만들기 때문)
// 새 판을 시작하면 씨앗이 바뀌어 맵 배치도 달라진다.
export default class MapManager {
  constructor(scene, seed) {
    this.scene = scene;
    this.seed = seed;
    // 통과할 수 없는 장애물의 충돌 영역 모음 (플레이어·몬스터 충돌에 사용)
    this.obstacles = scene.physics.add.staticGroup();
    this.chunks = new Map(); // "x,y" → 그 구역에 만든 오브젝트 목록
    this.lastRangeKey = '';
  }

  // 카메라가 보는 범위 주변의 구역을 준비한다. 매 프레임 불러도 구역이 바뀔 때만 일한다.
  update(camera) {
    const size = MAP.chunkSize;
    const m = MAP.loadMargin;
    const minX = Math.floor(camera.scrollX / size) - m;
    const minY = Math.floor(camera.scrollY / size) - m;
    const maxX = Math.floor((camera.scrollX + camera.width) / size) + m;
    const maxY = Math.floor((camera.scrollY + camera.height) / size) + m;

    const rangeKey = `${minX},${minY},${maxX},${maxY}`;
    if (rangeKey === this.lastRangeKey) return;
    this.lastRangeKey = rangeKey;

    for (let cy = minY; cy <= maxY; cy += 1) {
      for (let cx = minX; cx <= maxX; cx += 1) {
        const key = `${cx},${cy}`;
        if (!this.chunks.has(key)) this.chunks.set(key, this.buildChunk(cx, cy));
      }
    }

    this.chunks.forEach((objects, key) => {
      const [cx, cy] = key.split(',').map(Number);
      if (cx < minX || cx > maxX || cy < minY || cy > maxY) {
        objects.forEach((obj) => obj.destroy());
        this.chunks.delete(key);
      }
    });
  }

  buildChunk(cx, cy) {
    const rand = createRandom(hashCoords(cx, cy, this.seed));
    const count = (range) => range.min + Math.floor(rand() * (range.max - range.min + 1));
    const objects = [];
    const placed = []; // 이 구역에 놓인 장애물 위치 (서로 너무 붙지 않게)

    const left = cx * MAP.chunkSize;
    const top = cy * MAP.chunkSize;
    const pad = MAP.edgePadding;
    const randomPoint = () => ({
      x: left + pad + rand() * (MAP.chunkSize - pad * 2),
      y: top + pad + rand() * (MAP.chunkSize - pad * 2),
    });

    // 장애물이 놓일 빈자리를 찾는다. 몇 번 시도해도 없으면 건너뛴다.
    const findObstacleSpot = () => {
      for (let tries = 0; tries < 12; tries += 1) {
        const p = randomPoint();
        if (Math.hypot(p.x, p.y) < MAP.safeRadius) continue;
        if (placed.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < MAP.obstacleGap)) continue;
        placed.push(p);
        return p;
      }
      return null;
    };

    // 바닥에 깔리는 장식 (항상 캐릭터 아래)
    for (let i = count(MAP.dirt); i > 0; i -= 1) {
      const p = randomPoint();
      objects.push(this.addFlat(TEX.dirt, p, DEPTH.floor + 1, rand() < 0.5));
    }
    for (let i = count(MAP.grass); i > 0; i -= 1) {
      objects.push(this.addFlat(TEX.grass, randomPoint(), DEPTH.floorDecor, rand() < 0.5));
    }
    for (let i = count(MAP.mushrooms); i > 0; i -= 1) {
      objects.push(this.addFlat(TEX.mushroom, randomPoint(), DEPTH.floorDecor + 1, false));
    }

    // 서 있는 장식 (통과 가능, 앞뒤 순서만 적용)
    if (rand() < MAP.tombstoneChance) {
      const p = randomPoint();
      objects.push(this.addStanding(TEX.tombstone, p, 20 / 22, rand() < 0.5));
    }
    if (rand() < MAP.ruinChance) {
      const p = randomPoint();
      objects.push(this.addStanding(TEX.ruin, p, 23 / 26, rand() < 0.5));
    }

    // 장애물 (통과 불가)
    for (let i = count(MAP.trees); i > 0; i -= 1) {
      const p = findObstacleSpot();
      if (!p) continue;
      objects.push(this.addStanding(TEX.tree, p, 60 / 64, rand() < 0.5));
      objects.push(this.addBlocker(p.x, p.y - 4, MAP.trees.radius));
    }
    for (let i = count(MAP.rocks); i > 0; i -= 1) {
      const p = findObstacleSpot();
      if (!p) continue;
      objects.push(this.addStanding(TEX.rock, p, 28 / 32, rand() < 0.5));
      objects.push(this.addBlocker(p.x, p.y - 8, MAP.rocks.radius));
    }

    return objects;
  }

  addFlat(texture, p, depth, flip) {
    return this.scene.add.image(p.x, p.y, texture).setDepth(depth).setFlipX(flip);
  }

  // 아래쪽(바닥에 닿는 지점)을 기준으로 세우고, 그 y좌표로 앞뒤 순서를 정한다.
  addStanding(texture, p, originY, flip) {
    return this.scene.add.image(p.x, p.y, texture).setOrigin(0.5, originY).setDepth(p.y).setFlipX(flip);
  }

  // 보이지 않는 원형 충돌 영역
  addBlocker(x, y, radius) {
    const zone = this.scene.add.zone(x, y, radius * 2, radius * 2);
    this.obstacles.add(zone);
    zone.body.setCircle(radius, 0, 0);
    return zone;
  }

  // 지금 만들어져 있는 구역 수와 장애물 수 (개발용 표시)
  getStats() {
    return { chunks: this.chunks.size, obstacles: this.obstacles.getLength() };
  }
}
