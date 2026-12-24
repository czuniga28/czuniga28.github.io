import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { en, es, shared } from './src/content.mjs';
import { page } from './src/page.mjs';

const out = new URL('./docs/', import.meta.url);
const src = new URL('./src/', import.meta.url);
const iou = JSON.parse(readFileSync(new URL('iou.json', src)));

for (const t of [en, es]) {
  mkdirSync(new URL(t.path, out), { recursive: true });
  writeFileSync(new URL(`${t.path}index.html`, out), page(t, shared, iou));
}
cpSync(new URL('assets/', src), new URL('assets/', out), { recursive: true });
for (const f of ['style.css', 'main.js']) cpSync(new URL(f, src), new URL(f, out));
writeFileSync(new URL('.nojekyll', out), '');
console.log('docs/ listo');
