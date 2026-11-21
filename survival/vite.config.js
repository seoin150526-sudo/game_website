import { defineConfig } from 'vite';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const root = path.dirname(fileURLToPath(import.meta.url));

// 개발 서버 전용: 브라우저에서 찍은 스크린샷·커버(PNG)를 survival/itch/ 폴더에 저장한다.
// src/tools/releaseCapture.js가 POST /__save-capture?name=<이름> 으로 보낸다. 빌드에는 들어가지 않는다.
function saveCapturePlugin() {
  return {
    name: 'save-capture',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__save-capture', (req, res) => {
        const name = new URL(req.url, 'http://localhost').searchParams.get('name') ?? '';
        if (req.method !== 'POST' || !/^[a-z0-9-]{1,40}$/.test(name)) {
          res.statusCode = 400;
          res.end('bad request');
          return;
        }
        const chunks = [];
        req.on('data', (chunk) => chunks.push(chunk));
        req.on('end', () => {
          const dir = path.join(root, 'itch');
          mkdirSync(dir, { recursive: true });
          const file = path.join(dir, `${name}.png`);
          writeFileSync(file, Buffer.concat(chunks));
          res.end(`saved ${path.relative(root, file)}`);
        });
      });
    },
  };
}

export default defineConfig({
  // 모든 리소스를 상대경로로 연결해서 itch.io와 게임 박스 어디에 올려도 동작하게 한다.
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  server: {
    port: 5190,
    strictPort: true,
  },
  build: {
    // Phaser 한 덩어리가 커서 나오는 경고 기준만 올린다.
    chunkSizeWarningLimit: 2000,
  },
  plugins: [saveCapturePlugin()],
});
