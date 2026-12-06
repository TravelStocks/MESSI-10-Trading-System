const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');

test('mainline two includes core dip buying with an independent entry window, not an extra allocation', () => {
  const branch = html.slice(html.indexOf('id="core-dip-buying"'), html.indexOf('id="kelai-standard-case"'));
  for (const phrase of ['主线二之三', '大级别题材', '核心必须低吸', '不追高', '不套龙头板上确认', '择日', '分时', '未设独立侧重与仓位比例', '承接', '风险预算']) assert.ok(branch.includes(phrase), phrase);
  assert.match(branch, /中等天时/);
  assert.match(branch, /不等于板上确认/);
  assert.match(branch, /handbook\/index.html#core-dip-buying/);
  assert.doesNotMatch(branch, /只能观察|仅作研究/);
  const comparison = html.match(/<table class="mode-comparison"[\s\S]*?<\/table>/)[0];
  for (const dimension of ['weather', 'stage', 'entry', 'position', 'exit', 'invalid']) {
    const row = comparison.match(new RegExp(`data-dimension="${dimension}">([\\s\\S]*?)<\\/tr>`))[1];
    assert.ok(row.includes('核心低吸'), dimension);
  }
  assert.match(html, /45%[^<]*二波/);
});
