const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const home = 'https://travelstocks.github.io/MESSI-10-Trading-System/';
const library = '../MESSI-10-Trading-Library/';
const resources = html.match(/<section\b[^>]*\sid="resources"[^>]*>[\s\S]*?<\/section>/)?.[0] || '';

function links(source, destination) {
  const normalize = href => {
    const url = new URL(href, home);
    return url.origin + url.pathname.replace(/\/index\.html$/, '/') + url.hash;
  };
  return [...source.matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)]
    .filter(([, href]) => normalize(href) === normalize(destination));
}

function archiveLink(block, target, label) {
  const destination = library + target;
  assert.equal(links(html, destination).length, 1, destination);
  const entries = links(block, destination);
  assert.equal(entries.length, 1, destination);
  const [anchor] = entries[0];
  assert.match(anchor, label);
  assert.match(anchor, /target="_blank"/);
  assert.match(anchor, /rel="noopener"/);
  assert.ok(fs.existsSync(path.resolve(root, destination.split('#')[0])), destination);
}

test('the original texts section offers one entry per reading destination', () => {
  const entry = resources.match(/<div\b[^>]*\sid="trading-book-entry"[^>]*>[\s\S]*?<\/div>\s*<\/div>/)?.[0];
  assert.ok(entry, 'trading-book-entry in resources');
  assert.match(entry, /交易体系指导思想理念/);
  assert.match(entry, /十二层三十六条/);
  assert.match(entry, /20章/);
  archiveLink(entry, 'book/index.html#guiding-principles', /读指导思想/);
  archiveLink(entry, 'book/complete.html', /读完整电子书/);
});

test('both menus lead to each chapter once, including risk and the original texts', () => {
  const chapters = ['life-strategy-entry', 'leader-study', 'leader-essence', 'worldview', 'preorder-check', 'resources'];
  for (const className of ['toc-nav', 'mobile-toc-nav']) {
    const nav = html.match(new RegExp(`<nav class="${className}"[^>]*>([\\s\\S]*?)<\\/nav>`))[1];
    for (const id of chapters) {
      const matches = links(nav, '#' + id);
      assert.equal(matches.length, 1, className + ': ' + id);
      assert.equal(html.split(' id="' + id + '"').length - 1, 1, id);
      if (id === 'resources') assert.match(matches[0][0], /复盘与原文/);
    }
    assert.doesNotMatch(nav, /<a\b[^>]*href="[^"]*MESSI-10-Trading-Library\//);
  }
  assert.ok(fs.existsSync(path.join(root, 'assets/css/trading-book-entry.css')));
  assert.match(html, /href="\.\/assets\/css\/trading-book-entry.css"/);
});

test('the full handbook is a distinct dated archive, not a parallel execution policy', () => {
  const entry = resources.match(/<div\b[^>]*\sid="full-handbook-entry"[^>]*>[\s\S]*?<\/a>\s*<\/div>/)?.[0];
  assert.ok(entry, 'full-handbook-entry in resources');
  archiveLink(entry, 'handbook/index.html', /打开完整交易手册/);
  assert.match(entry, /完整框架、战法细则、买卖点、仓位风控与周期案例/);
  assert.match(entry, /2026-11-28 完整历史手册归档 · 仅作演变核对与历史留存，旧模式与旧仓位口径不并行有效。现行执行以本页为准。/);
  assert.equal(links(html, library + 'handbook/index.html#resources').length, 1, '战法目录');
  assert.ok(fs.existsSync(path.join(root, 'assets/css/full-handbook-entry.css')));
});
