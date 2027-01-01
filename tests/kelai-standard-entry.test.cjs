const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
test('current handbook promotes the leader standard case without changing risk policy', () => {
  const block = html.match(/<aside\b[^>]*\sid="kelai-standard-case"[^>]*>[\s\S]*?<\/aside>/)?.[0];
  assert.ok(block);
  assert.match(block, /克来机电/);
  assert.match(block, /标准案例/);
  const base = 'https://travelstocks.github.io/MESSI-10-Trading-System/';
  const target = '../MESSI-10-Trading-Library/handbook/cases/kelai-mainline-2026-11/index.html';
  const links = [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)].filter(([,href]) => {
    const url = new URL(href, base);
    return url.origin + url.pathname.replace(/\/$/, '/index.html') === new URL(target, base).href;
  });
  assert.equal(links.length, 1, target);
  assert.ok(block.includes(links[0][0]));
  assert.match(links[0][0], /查看完整标准案例/);
  assert.ok(fs.existsSync(path.resolve(__dirname, '..', target)), target);
  assert.match(html, /当周累计亏损达到 5%/);
  assert.match(html, /不做跨题材切换/);
  assert.match(html, /不做被动跟风/);
});
