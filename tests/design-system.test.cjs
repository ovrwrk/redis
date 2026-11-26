const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html'),css=read('tokens.css')+'\n'+read('styles.css')+'\n'+read('components.css');
const source=JSON.parse(read('assets/tokens/Redis_variables.json'));
const manifest=JSON.parse(read('assets/tokens/manifest.json'));
test('all exported tokens and each collection mode are present, with valid aliases',()=>{
 const vars=source.collections.flatMap(c=>c.groups.flatMap(g=>g.variables));
 assert.equal(vars.length,238);assert.equal(manifest.length,vars.length);
 assert.equal(new Set(manifest.map(x=>x.css)).size,238);
 for(const item of manifest)assert.ok(css.includes(item.css+':'),item.name);
 const definitions=new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(m=>m[1]));
 for(const m of css.matchAll(/var\((--[\w-]+)/g))assert.ok(definitions.has(m[1])||['--scheme-image','--cta-image'].includes(m[1]),m[1]);
 for(const c of source.collections)for(const mode of c.modes)for(const g of c.groups)for(const v of g.variables){
  const val=v.valuesByMode[mode.modeId];if(val.isAlias){const alias=manifest.find(x=>x.name===val.aliasName);assert.ok(alias);assert.ok(read('tokens.css').includes('var('+alias.css+')'));}
 }
 for(const selector of ['data-color-mode="dark"','data-ui-size="sm"','data-ui-size="lg"','data-radius="pill"'])assert.ok(css.includes(selector));
 assert.ok(css.includes('(width <= 576px)'));assert.ok(css.includes('(width <= 768px)'));
});
test('sprite includes every supplied SVG and every use resolves without duplicate IDs',()=>{
 const sprite=read('assets/icons/sprite.svg');const ids=[...sprite.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 assert.equal((sprite.match(/<symbol\b/g)||[]).length,44);
 for(const m of (html+read('app.js')).matchAll(/href="#(icon-[a-z-]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
 for(const m of sprite.matchAll(/url\(#([^\)]+)\)/g))assert.ok(ids.includes(m[1]),m[1]);
 assert.ok(sprite.includes('currentColor'));assert.ok(sprite.includes('linearGradient'));
 assert.ok(!/◉|♡|◷/.test(read('app.js')));
});
test('header has page routes and accessible dropdowns without search or hamburger',()=>{
 const header=html.match(/<header[\s\S]*?<\/header>/)[0];
 assert.equal((header.match(/class="nav-dropdown"/g)||[]).length,4);
 assert.ok(!/<a[^>]*href="#|search-open|menu-toggle|menu-icon/.test(header));
 assert.ok(header.includes('href="pricing.html"'));
 assert.equal((header.match(/class="button button-dark login"/g)||[]).length,1);
 assert.ok(!header.includes('nav-chevron'));
 assert.ok(read('components.css').includes('background:var(--color-black-3)'));
 assert.ok(read('components.css').includes('blur(calc(var(--core-bg-blur)/2))'));
 const routes=JSON.parse(read('routes.json'));
 for(const m of html.matchAll(/<a[^>]*href="([^"]+\.html)"/g))assert.ok([...routes.implemented,...routes.planned].includes(m[1]));
});
test('hover rules are restricted to desktop fine pointers and source active colors are retained',()=>{
 const states=read('components.css');const boundary=states.indexOf('@media (hover:hover) and (pointer:fine) and (min-width:769px)');
 assert.ok(boundary>0);assert.ok(!states.slice(0,boundary).includes(':hover'));
 assert.ok(states.includes('translateY(calc(-1 * var(--base-spacer-0-5)))'));
 assert.ok(states.includes('.post-card:hover .post-title { color:var(--color-text-blue)'));
 assert.ok(states.includes('.button-dark:active'));assert.ok(states.includes('--color-primary-active-bg'));
 assert.ok(states.includes('--color-check-checked-bg'));
});

test('shared controls replace page-specific FAQ toggles and price labels',()=>{
 const ui=require('../ui.js');
 assert.ok(ui.badge('<популярный>','blue','pill').includes('&lt;популярный&gt;'));
 assert.ok(ui.disclosureButton(3,true).includes('aria-controls="faq-answer-3"'));
 assert.ok(ui.disclosureButton(3,true).includes('button-icon-only'));
 assert.ok(!read('app.js').includes('popular-label'));
 assert.ok(!read('app.js').includes('faq-toggle'));
 assert.ok(html.includes('id="hero-create"'));assert.ok(html.includes('#icon-launch'));
 assert.ok(read('components.css').includes('background:var(--control-gradient); opacity:0; transition:opacity .2s'));
});
