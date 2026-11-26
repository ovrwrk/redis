const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=x=>fs.readFileSync(path.join(root,x),'utf8');
const html=read('index.html'),css=read('components.css'),app=read('app.js');
test('billing and both carousels use the same toolbar and standard buttons',()=>{
 assert.equal((html.match(/class="control-group"/g)||[]).length,3);
 assert.ok(!html.includes('class="billing-switch"'));assert.ok(!html.includes('class="carousel-controls"'));
 for(const m of html.matchAll(/<div class="control-group"[^>]*>([\s\S]*?)<\/div>/g)){
  for(const b of m[1].matchAll(/<button class="([^"]+)"/g))assert.ok(b[1].split(' ').includes('button'));
 }
 assert.ok(app.includes("classList.toggle('button-dark', yearly)"));
});
test('source navigation items include correct text, responsive slots and actual local image files',()=>{
 const menus=JSON.parse(read('navigation.json'));const ui=require('../ui.js');let count=0;
 for(const group of menus)for(const item of group){count++;assert.ok(item.description);assert.ok(fs.statSync(path.join(root,item.image)).size>0);const markup=ui.navbarItem(item);assert.ok(markup.includes('navbar-item-image'));assert.ok(markup.includes('navbar-item-description'));assert.ok(html.includes(markup));}
 assert.equal(count,21);assert.ok(css.includes('.navbar-item-image { order:-1; width:32px; height:32px; }'));
 assert.ok(css.includes('.navbar-item-description { display:none; }'));
 assert.ok(!html.includes('class="social desktop-only"'));
 for(const m of html.matchAll(/aria-describedby="(header-tip-[^"]+)"/g))assert.ok(html.includes('role="tooltip" id="'+m[1]+'"'));
});
test('feature, case and price composition reuse the requested variants and spacing',()=>{
 assert.ok(app.includes('class="button button-white feature-more"'));
 assert.ok(app.includes('RedisUI.badge(item.template, "secondary")'));
 assert.ok(app.includes('RedisUI.badge(tag, "secondary")'));
 assert.ok(css.includes('.feature-visual>.tags { position:relative; inset:auto;'));
 assert.ok(css.includes('.price-footer { margin-top:var(--base-spacer-0-25); }'));
 assert.ok(css.includes('.price-included { margin-top:var(--base-spacer-1); }'));
 assert.ok(html.includes('route-usual-head'));
 assert.ok(css.includes('.route-steps { margin:0; gap:var(--base-stroke-2); }'));
 assert.ok(!/\.button:hover[^{}]*\{[^}]*translateY/.test(css));
});
test('sections use token-backed overlap, bottom corners and reverse paint order',()=>{
 assert.ok(css.includes('main>section+section { margin-top:var(--breakpoint-section-overlap-section); }'));
 assert.ok(css.includes('border-radius:0 0 var(--breakpoint-section-radius-section) var(--breakpoint-section-radius-section)'));
 assert.ok(css.includes('main>.feature-section { z-index:9; }'));
 assert.ok(css.includes('main>.blog-section { z-index:2; }'));
});
