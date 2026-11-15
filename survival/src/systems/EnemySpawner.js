import { ENEMIES, SPAWN, TIMELINE } from '../config.js';
import Enemy from '../objects/Enemy.js';

// 화면 밖에서 몬스터를 만들어 내보낸다.
// 게임 시간에 따라 생성 속도와 나오는 몬스터 종류가 바뀐다. (config.js의 SPAWN 표)
export default class EnemySpawner {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    // 최대 150마리까지 담는 몬스터 묶음. 사라진 몬스터는 재사용한다. (+1칸은 보스 자리)
    this.group = scene.physics.add.group({ classType: Enemy, maxSize: SPAWN.maxEnemies + 1 });
    this.sinceLastSpawn = 0; // 마지막 생성 후 흐른 시간 (ms)
    this.enabled = true; // false면 자동 생성을 멈춘다 (테스트용)
  }

  // 지금 시각(초)에 해당하는 생성 속도. 6:00(보스 등장) 이후에는 null → 생성 중단
  getStage(seconds) {
    if (seconds >= TIMELINE.bossTime) return null;
    let stage = SPAWN.schedule[0];
    SPAWN.schedule.forEach((s) => {
      if (seconds >= s.from) stage = s;
    });
    return stage;
  }

  // 지금 시각에 나올 수 있는 종류 중에서 비중에 따라 하나를 고른다.
  pickType(seconds) {
    const available = SPAWN.types.filter((t) => seconds >= t.from);
    const total = available.reduce((sum, t) => sum + t.weight, 0);
    let roll = Math.random() * total;
    for (const t of available) {
      roll -= t.weight;
      if (roll < 0) return t.key;
    }
    return available[available.length - 1].key;
  }

  // delta: 지난 프레임부터 흐른 시간(ms), seconds: 게임 시작 후 흐른 시간(초)
  // 게임이 멈추면 불리지 않으므로 생성도 멈춘다.
  update(delta, seconds) {
    const stage = this.getStage(seconds);
    if (stage && this.enabled) {
      this.sinceLastSpawn += delta;
      // 생성 간격이 줄어드는 순간(2:00) 한꺼번에 몰려 나오지 않게 남은 시간을 간격 안으로 맞춘다.
      this.sinceLastSpawn = Math.min(this.sinceLastSpawn, stage.interval * 2);
      while (this.sinceLastSpawn >= stage.interval) {
        this.sinceLastSpawn -= stage.interval;
        for (let i = 0; i < stage.count; i += 1) this.spawn(this.pickType(seconds));
      }
    }
    this.recycleFarEnemies();
  }

  spawn(typeKey) {
    if (this.group.countActive(true) >= SPAWN.maxEnemies) return null;
    const point = this.findSpawnPoint(ENEMIES[typeKey].radius);
    if (!point) return null;
    const enemy = this.group.get(point.x, point.y);
    if (!enemy) return null;
    return enemy.spawn(typeKey, point.x, point.y, this.player);
  }

  // 화면 바로 바깥 테두리 위의 무작위 지점. 나무·바위와 겹치는 자리는 피한다.
  findSpawnPoint(radius) {
    const cam = this.scene.cameras.main;
    const m = SPAWN.offscreenMargin;
    const left = cam.scrollX - m;
    const top = cam.scrollY - m;
    const w = cam.width + m * 2;
    const h = cam.height + m * 2;

    for (let tries = 0; tries < 8; tries += 1) {
      // 사각형 둘레를 한 줄로 펼쳐 놓고 그 위의 한 점을 고른다. (네 변에 고르게 나옴)
      let d = Math.random() * (w + h) * 2;
      let x;
      let y;
      if (d < w) [x, y] = [left + d, top];
      else if ((d -= w) < h) [x, y] = [left + w, top + d];
      else if ((d -= h) < w) [x, y] = [left + w - d, top + h];
      else [x, y] = [left, top + h - (d - w)];

      const blocked = this.scene.physics.overlapCirc(x, y, radius + 4, false, true).length > 0;
      if (!blocked) return { x, y };
    }
    return null;
  }

  // 플레이어가 멀리 도망가서 너무 멀어진 몬스터는 화면 밖 가까운 곳으로 다시 옮긴다.
  recycleFarEnemies() {
    const { x: px, y: py } = this.player;
    this.group.getChildren().forEach((enemy) => {
      if (!enemy.active || enemy.isBoss) return; // 보스는 옮기지 않는다
      if (Math.hypot(enemy.x - px, enemy.y - py) < SPAWN.recycleDistance) return;
      const point = this.findSpawnPoint(enemy.stats.radius);
      if (point) enemy.body.reset(point.x, point.y);
    });
  }

  getActiveCount() {
    return this.group.countActive(true);
  }
}
