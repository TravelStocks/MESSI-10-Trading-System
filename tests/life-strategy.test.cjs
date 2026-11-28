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
  assert.ok(home.includes('./life-strategy/index.html#risk'));
  for (const id of ['overview', 'roadmap', 'admission']) {
    assert.ok(home.includes(`href="#life-strategy-${id}"`));
    assert.ok(home.includes(`id="life-strategy-${id}"`));
    assert.ok(page.includes(`id="${id}"`));
  }
});

test('all three full chapters are visible before the leader strategy, with one shared checklist', () => {
  const start = home.indexOf('<!-- life-strategy-inline:start -->');
  const end = home.indexOf('<!-- life-strategy-inline:end -->');
  const inline = home.slice(start, end);
  assert.ok(start > home.indexOf('id="life-strategy-entry"'));
  assert.ok(end < home.indexOf('id="leader-essence"'));
  assert.equal((inline.match(/<section\b/g)||[]).length, 3);
  assert.equal((inline.match(/<details\b/g)||[]).length, 0, 'all requested chapter content is expanded');
  assert.match(inline, /<div class="calc-details">/);
  for (const heading of ['一、战略总纲与设定参数', '二、从27岁到30岁的行动路线、反脆弱底盘与资金节点', '五、从验证仓到10万元的准入标准与七项核验清单']) assert.ok(inline.includes(heading));
  for (const text of ['2.1', '2.2', '2.3', '5.1', '5.2', '5.3', '500万元', '50万元', '300万元', '250万', '抽本', '四项准入指标', '满一个月', '盈利最多', '盘前预案', '待填']) assert.ok(inline.includes(text), text);
  assert.equal((inline.match(/class="gate-item"/g)||[]).length, 7);
  assert.equal((home.match(/id="gate-pass-count"/g)||[]).length, 1);
  assert.equal((home.match(/src="\.\/life-strategy\/app.js/g)||[]).length, 1);
  const js = read('life-strategy/app.js');
  assert.match(js, /addEventListener\("storage"/);
  assert.match(js, /addEventListener\("pageshow"/);
  assert.ok(inline.includes('href="./life-strategy/source.html"'));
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
