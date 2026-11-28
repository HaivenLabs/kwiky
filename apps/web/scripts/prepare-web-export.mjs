import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const htmlPath = path.join(root, 'dist', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const marker = '</head>';
if (!html.includes(marker)) throw new Error('Expo export has no head to extend');
if (html.includes('/product/fabric.css')) throw new Error('Fabric stylesheet already inserted');
fs.writeFileSync(htmlPath, html.replace(marker, '<link rel="stylesheet" href="/product/fabric.css">' + marker));
fs.copyFileSync(path.join(root, 'src', 'fabric.css'), path.join(root, 'dist', 'fabric.css'));
