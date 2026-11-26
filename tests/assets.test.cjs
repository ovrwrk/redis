const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'content.js'), 'utf8'), context);
const data = context.window.REDIS_DATA;
function references(value, result = []) {
  if (typeof value === 'string' && value.startsWith('assets/')) result.push(value);
  else if (Array.isArray(value)) value.forEach(item => references(item, result));
  else if (value && typeof value === 'object') Object.values(value).forEach(item => references(item, result));
  return result;
}
test('every source illustration, logo and avatar exists locally and is nonempty', () => {
  const assets = [...new Set(references(data))];
  assert.ok(assets.length >= 70, 'source imagery was not silently dropped');
  assets.forEach(ref => assert.ok(fs.statSync(path.join(root, ref)).size > 0, ref));
});
test('HTML and CSS do not request remotely hosted assets', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  const htmlAssets = [...html.matchAll(/src="([^"]+)"/g), ...html.matchAll(/<link[^>]*href="([^"]+)"/g)].map(match => match[1]);
  const cssAssets = [...css.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)].map(match => match[1]);
  for (const ref of [...htmlAssets, ...cssAssets]) {
    if (ref.startsWith('#') || /^(https:|mailto:|tel:)/.test(ref)) continue;
    assert.ok(fs.statSync(path.join(root, decodeURI(ref.split('?')[0]))).size > 0, ref);
  }
  assert.ok(!/(?:src|rel="stylesheet"[^>]*href)="https?:/.test(html));
  assert.ok(!css.includes('fonts.googleapis.com'));
  assert.ok(!html.includes('figma.com/api/mcp/asset/'));
});
test('original sequences contain all expected alpha PNG frames at consistent dimensions', () => {
  const series = [['hero',17,1268,1241],['widget/idle',16,170,170],['widget/look',24,170,170],['widget/hover',9,460,291]];
  for (const [dir,count,width,height] of series) {
    const folder = path.join(root,'assets/sequence',dir);
    const frames = fs.readdirSync(folder).filter(name => name.endsWith('.png'));
    assert.equal(frames.length,count,dir);
    for (const frame of frames) {
      const png = fs.readFileSync(path.join(folder,frame));
      assert.equal(png.subarray(1,4).toString(),'PNG',frame);
      assert.equal(png.readUInt32BE(16),width,frame);
      assert.equal(png.readUInt32BE(20),height,frame);
      assert.equal(png[25],6,frame+' must retain RGBA');
    }
  }
});
test('source pricing values and all four plans are retained', () => {
  assert.deepEqual(Array.from(data.pricing,plan => plan.yearly),[0,1490,4850,8990]);
  assert.deepEqual(Array.from(data.pricing,plan => plan.monthly),[0,1860,6070,11240]);
  assert.equal(data.pricing.length,4);
  assert.equal(data.pricing[2].popular,true);
});
test('local font files are valid TrueType fonts', () => {
  for (const font of ['onest-400','onest-500','onest-600','onest-700','play-400','play-700']) {
    const bytes = fs.readFileSync(path.join(root,'assets/fonts',font+'.ttf'));
    assert.equal(bytes.readUInt32BE(0),0x00010000,font);
    assert.ok(bytes.length > 10000,font);
  }
});
