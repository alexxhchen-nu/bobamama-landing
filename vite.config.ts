import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function copyRecursiveSync(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursiveSync(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

function bobamamaStaticAssetsPlugin(): Plugin {
  const staticDirs = ['assets', 'fonts', 'icons'];
  const staticFiles = ['favicon.svg', 'manifest.webmanifest', '404.html', '_headers'];

  return {
    name: 'bobamama-static-assets',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      for (const dir of staticDirs) {
        copyRecursiveSync(path.resolve(__dirname, dir), path.join(distDir, dir));
      }
      for (const file of staticFiles) {
        copyRecursiveSync(path.resolve(__dirname, file), path.join(distDir, file));
      }

      const redirects = [
        '# Cloudflare Pages SPA route rewrites (keeps dist/404.html active for unknown paths)',
        '/app /index.html 200',
        '/app/* /index.html 200',
        '/privacy /index.html 200',
        '/privacy.html /privacy 301',
        '/terms /index.html 200',
        '/terms.html /terms 301',
        '',
      ].join('\n');
      fs.writeFileSync(path.join(distDir, '_redirects'), redirects, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), bobamamaStaticAssetsPlugin()],
  publicDir: false,
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'build',
    emptyOutDir: true,
  },
});
