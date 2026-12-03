import { cp, mkdir } from 'node:fs/promises';
import { build } from 'vite';

await mkdir('dist', { recursive: true });
await Promise.all(['index.html', 'css', 'js', 'assets', 'robots.txt', 'sitemap.xml', '404.html', 'vercel.json'].map(async path => {
  try { await cp(path, 'dist/' + path, { recursive: true }); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}));
await build({
  configFile: false,
  publicDir: false,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: 'dist/js',
    emptyOutDir: false,
    lib: { entry: 'src/lanyard/portfolio.tsx', formats: ['es'], fileName: () => 'id-webgl.js' }
  }
});
