import ui from './ui.js';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root = fileURLToPath(new URL('.', import.meta.url));
const dist = join(root, 'dist');
// Content-addressed query strings keep Pages/CDN/browser caches in sync with this HTML.
const htmlPath = join(root, 'index.html');
let html = readFileSync(htmlPath, 'utf8');
const menus = JSON.parse(readFileSync(join(root, 'navigation.json'), 'utf8'));
let menuIndex = 0;
html = html.replace(/(<div class="nav-panel"[^>]*>)[\s\S]*?(<\/div>)/g, (_, start, end) => start + menus[menuIndex].map(ui.navbarItem).join('') + ui.navbarExtra(menuIndex++) + end);
if (menuIndex !== menus.length) throw new Error('Navigation panels and source groups differ');
html = html.replace(/(src|href)="([^"?]+\.(?:css|js))(?:\?v=[^"]*)?"/g, (match, attribute, file) => {
  if (file.startsWith('http')) return match;
  const hash = createHash('sha256').update(readFileSync(join(root, file))).digest('hex').slice(0,12);
  return `${attribute}="${file}?v=${hash}"`;
});
writeFileSync(htmlPath, html);

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const file of ['index.html', 'styles.css', 'tokens.css', 'components.css', 'app.js', 'ui.js', 'motion.js', 'search.js', 'content.js']) cpSync(join(root, file), join(dist, file));
for (const dir of ['media', 'fonts', 'sequence', 'icons', 'tokens', 'favicon']) cpSync(join(root, 'assets', dir), join(dist, 'assets', dir), { recursive: true });
console.log('Static files copied to dist/');
