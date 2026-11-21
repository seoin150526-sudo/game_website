// itch.io용 ZIP 만들기: dist/ 안의 파일을 release/survival-v<버전>.zip 으로 묶는다.
// 실행: npm run release  (빌드 → ZIP 순서로 한 번에)
// itch.io는 ZIP의 맨 위에 index.html이 있어야 브라우저에서 실행된다.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { version } = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const outDir = path.join(root, 'release');
const zip = path.join(outDir, `survival-v${version}.zip`);

if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/index.html 이 없어요. 빌드가 먼저 끝나야 해요. (npm run release)');
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
rmSync(zip, { force: true });

// Windows 10 이상과 macOS에 들어 있는 tar로 ZIP을 만든다. (-a: 확장자(.zip)를 보고 ZIP 형식으로)
// "." 대신 파일 이름을 하나씩 넘겨서 ZIP 안의 경로가 ./index.html 이 아니라 index.html 이 되게 한다.
// Windows에서는 Git Bash 등의 다른 tar가 먼저 잡힐 수 있어서 Windows 기본 tar를 직접 쓴다.
const tar =
  process.platform === 'win32' ? path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
const entries = readdirSync(dist);
execFileSync(tar, ['-a', '-c', '-f', zip, ...entries], { cwd: dist, stdio: 'inherit' });

const kb = Math.round(statSync(zip).size / 1024);
console.log(`itch.io용 ZIP을 만들었어요: release/survival-v${version}.zip (${kb} KB)`);
