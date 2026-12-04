import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';
import tailwind from '@tailwindcss/vite';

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

await build({
  configFile: false,
  publicDir: false,
  plugins: [tailwind()],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: 'dist/js',
    emptyOutDir: false,
    rolldownOptions: { external: ['portfolio:section-motion'], output: { paths: { 'portfolio:section-motion': './section-motion.js' } } },
    lib: { entry: 'src/sections.ts', formats: ['es'], fileName: () => 'portfolio-sections.js' }
  }
});

const html = await readFile('dist/index.html', 'utf8');
await writeFile('dist/index.html', html.replace('</head>', '  <script type="module" src="./js/portfolio-sections.js"></script>\n  </head>'));
