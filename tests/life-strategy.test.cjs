const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const home = read('index.html');
const page = read('life-strategy/index.html');

test('strategy entry comes first and both home navigation variants reach it', () => {
  assert.match(home, /<main class="content" id="main-content">\s*<section id="life-strategy-entry"/);
  assert.equal((home.match(/class="toc-link" href="#life-strategy-entry"/g)||[]).length, 2);
  for (const id of ['roadmap', 'risk', 'admission']) {
    assert.ok(home.includes(`./life-strategy/index.html#${id}`));
    assert.ok(page.includes(`id="${id}"`));
  }
});

test('current home risk uses weekly NAV high water and the bounded thaw exception', () => {
  assert.doesNotMatch(home, /不是周内高点回撤|周亏按周初权益|以周初账户权益为基准|本周剩余时间停止新开仓/);
  const start = home.indexOf('class="preorder-gate"');
  const gate = home.slice(start, home.indexOf('</div>', start));
  for (const text of ['当周净值高点', '5%', '盘前明确定义', '冰点转暖强信号', '一至两成', '更严规则优先']) assert.ok(gate.includes(text), text);
  assert.ok(home.includes('切换新开仓预算0'));
});

test('strategy has the complete risk and evidence layers, not just a summary', () => {
  for (const text of ['10万元', '5+5', '零杠杆', '500万元', '250万', '12周', '连乘积', '15%', '8%', '10%', '单笔交易', '自然月度', '扣除交易费用', '剔除出入金', '跨月连续追踪', '可成交', '模式外', '盈利最多', '满一个月', '创出新高', '非收益保证']) assert.ok(page.replace(/\s/g, '').includes(text), text);
  assert.equal((page.match(/class="gate-item" data-id=/g)||[]).length, 7);
  assert.equal((page.match(/class="gate-note-input"/g)||[]).length, 7);
  assert.ok(page.includes('./source.html'));
  const source = read('life-strategy/source.html');
  for (const text of ['2025.12', '2029.12', '557.94', '367.1', '73.44', '70.81', '1.0200']) assert.ok(source.includes(text), text);
});

test('all topic-page local anchors and image paths resolve', () => {
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, id] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id);
  for (const [, src] of page.matchAll(/<img[^>]*src="([^"]+)"/g)) assert.ok(fs.existsSync(path.resolve(root, 'life-strategy', src)), src);
});
