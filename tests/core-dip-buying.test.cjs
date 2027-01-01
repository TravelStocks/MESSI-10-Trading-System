const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

test('mainline two includes core dip buying with an independent entry window, not an extra allocation', () => {
  const branch = html.match(/<div\b[^>]*\sid="core-dip-buying"[^>]*>[\s\S]*?<\/div>/)?.[0];
  assert.ok(branch, 'core-dip-buying');
  assert.ok(branch.includes('主线二之三：核心与龙头的高抛低吸，越后期越只做龙头'));
  for (const phrase of ['回流冲高', '卖出和接回分开判断', '退潮不接回', '只看合格回封']) assert.ok(branch.includes(phrase), phrase);
  for (const phrase of ['主线二之三', '大级别题材', '核心必须低吸', '不追高', '不套龙头板上确认', '择日', '分时', '未设独立侧重与仓位比例', '承接', '风险预算']) assert.ok(branch.includes(phrase), phrase);
  assert.match(branch, /中等天时/);
  assert.match(branch, /不等于板上确认/);
  const detail = 'https://travelstocks.github.io/MESSI-10-Trading-Library/handbook/#core-dip-buying';
  for (const source of [branch, html]) {
    const links = [...source.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map(([, href]) => {
      const url = new URL(href, 'https://travelstocks.github.io/MESSI-10-Trading-System/');
      return url.origin + url.pathname.replace(/\/index\.html$/, '/') + url.hash;
    });
    assert.equal(links.filter(url => url === detail).length, 1, detail);
  }
  assert.doesNotMatch(branch, /只能观察|仅作研究/);
  const comparison = html.match(/<table class="mode-comparison"[\s\S]*?<\/table>/)[0];
  for (const dimension of ['weather', 'stage', 'entry', 'position', 'exit', 'invalid']) {
    const row = comparison.match(new RegExp(`data-dimension="${dimension}"[^>]*>([\\s\\S]*?)<\\/tr>`))[1];
    assert.ok(row.includes('<strong>高抛低吸：</strong>'), dimension);
  }
  assert.match(html, /45%[^<]*二波/);
});
