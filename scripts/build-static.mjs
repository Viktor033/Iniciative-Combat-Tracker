import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const rootDir = process.cwd();
const distDir = resolve(rootDir, 'dist');
const indexHtml = resolve(rootDir, 'index.html');
const assetsDir = resolve(rootDir, 'assets');

if (!existsSync(indexHtml)) {
  console.error('Error: index.html not found in project root.');
  process.exit(1);
}

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

cpSync(indexHtml, resolve(distDir, 'index.html'));

if (existsSync(assetsDir)) {
  cpSync(assetsDir, resolve(distDir, 'assets'), { recursive: true });
}

console.log('Static Netlify bundle prepared in dist/');
