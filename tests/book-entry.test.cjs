const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const base = 'https://travelstocks.github.io/MESSI-10-Trading-Library/book/';

test('book entry precedes the strategy and keeps both daily reading destinations', () => {
  const entry = html.match(/<div class="trading-book-entry"[\s\S]*?<!-- 01 人生战略摘要 -->/)?.[0];
  assert.ok(entry);
  assert.ok(html.indexOf('id="trading-book-entry"') < html.indexOf('id="life-strategy-entry"'));
  assert.match(entry, /交易体系指导思想理念/);
  assert.match(entry, /十二层三十六条/);
  assert.match(entry, /20章/);
  for (const suffix of ['index.html#guiding-principles', 'complete.html']) {
    const url = base + suffix;
    assert.ok(entry.includes(url));
    assert.equal(html.split(`href="${url}"`).length - 1, 3, 'Top entry, desktop and mobile navigation must agree');
  }
});

test('external book links do not replace existing chapter or risk anchors', () => {
  for (const className of ['toc-nav', 'mobile-toc-nav']) {
    const nav = html.match(new RegExp(`<nav class="${className}"[^>]*>([\\s\\S]*?)<\\/nav>`))[1];
    assert.ok(nav.indexOf(base) < nav.indexOf('href="#life-strategy-entry"'));
    assert.match(nav, /href="#preorder-check"/);
    const external = [...nav.matchAll(/<a[^>]*href="https:[^>]*>/g)];
    assert.equal(external.length, 3);
    external.forEach(([tag]) => { assert.match(tag, /target="_blank"/); assert.match(tag, /rel="noopener"/); });
  }
  assert.ok(fs.existsSync(path.join(root, 'assets/css/trading-book-entry.css')));
  assert.match(html, /href="\.\/assets\/css\/trading-book-entry.css"/);
});

test('the full handbook has its own prominent entry before the ebook', () => {
  const url = 'https://travelstocks.github.io/MESSI-10-Trading-Library/handbook/index.html';
  const header = html.match(/<header class="manual-header">([\s\S]*?)<\/header>/)?.[1];
  assert.ok(header);
  assert.match(header, /id="full-handbook-entry"/);
  assert.ok(header.includes(`href="${url}"`));
  assert.match(header, /打开完整交易手册/);
  assert.match(header, /完整框架、战法细则、买卖点、仓位风控与周期案例/);
  assert.match(header, /历史条款按版本标记阅读，现行执行以本页为准/);
  assert.ok(html.indexOf('id="full-handbook-entry"') < html.indexOf('id="trading-book-entry"'));
  for (const className of ['toc-nav', 'mobile-toc-nav']) {
    const nav = html.match(new RegExp(`<nav class="${className}"[^>]*>([\\s\\S]*?)<\\/nav>`))[1];
    assert.equal(nav.match(/href="([^"]+)"/)[1], url);
    assert.match(nav, /完整交易手册 · 详细版/);
  }
  const archive = html.match(/<div class="sidebar-archive">([\s\S]*?)<\/div>/)[1];
  assert.ok(!archive.includes(url), 'The handbook is promoted, not duplicated in the sidebar footer');
  assert.ok(fs.existsSync(path.join(root, 'assets/css/full-handbook-entry.css')));
});
