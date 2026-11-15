import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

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
});
