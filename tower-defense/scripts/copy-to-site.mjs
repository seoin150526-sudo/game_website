// 게임 박스용 빌드(dist-site)를 my-game-site/games/tower-defense 로 복사한다.
// 실행: npm run build:site
import { cpSync, existsSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const from = path.join(root, 'dist-site');
const siteRoot = path.resolve(root, '..', 'my-game-site');
const to = path.join(siteRoot, 'games', 'tower-defense');

if (!existsSync(path.join(siteRoot, 'games.js'))) {
  console.error(`게임 박스 폴더를 찾지 못했어요: ${siteRoot}`);
  process.exit(1);
}
if (!existsSync(path.join(from, 'index.html'))) {
  console.error('dist-site/index.html 이 없어요. 빌드가 먼저 끝나야 해요.');
  process.exit(1);
}

// 이전 버전 파일이 남지 않도록 games/tower-defense 폴더만 비우고 새로 복사한다.
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
console.log(`게임 박스에 복사했어요: ${to}`);
