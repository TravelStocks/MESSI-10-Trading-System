const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = fs.readFileSync(path.join(root, 'assets/js/leader-study.js'), 'utf8');
const study = html.match(/<section[^>]*id="leader-study"[^>]*>[\s\S]*?<\/section>/)?.[0] || '';
const original = ['philosophy','market','themes','tape','leader','relay','entries','methods','intuition','flow','operators','sizing','self','linkage','risk'];
const added = ['tape-chips-practice','scenario-2-3-days','market-big-picture','minimal-conditional-plan'];
const weekly1204 = [
  'mainline-strength-return-verify',
  'abandon-laggard-seize-leader',
  'core-dip-elastic-vs-mainboard',
  'mainline-rhythm-and-entry-exit',
  'four-screen-intraday-sync',
  'cycle-boundary-linkage-plan',
  'past-major-mainlines-rhythm',
  'leader-types-mastery',
  'theme-size-judgment',
];
const longTerm = ['research-report-reading','trade-statement-deep-review'];
const values = [...study.matchAll(/<input\b[^>]*type="checkbox"[^>]*value="([^"]+)"/g)].map(match => match[1]);
const key = 'messi10:leader-faith:study:v1';

test('growth follows the checklist without becoming an extra task', () => {
  assert.equal((html.match(/href="#learning-progress"/g) || []).length, 2);
  const growth = html.indexOf('<section id="learning-progress"');
  assert.ok(growth > html.indexOf('trade-statement-deep-review') && growth < html.indexOf('<section class="section-block" id="leader-essence"'));
  assert.ok(html.includes('../MESSI-10-Trading-Library/handbook/assets/js/growth.js'));
  assert.ok(html.includes('../MESSI-10-Trading-Library/handbook/assets/css/growth.css'));
});

test('study checklist preserves 21 existing items and adds 11/30-12/04 weekly training tasks', () => {
  assert.deepEqual(values, [...original, ...added, ...weekly1204, ...longTerm]);
  assert.match(study, /已完成 0 \/ 30/);
  assert.match(study, /15\s*项基础/);
  assert.match(study, /13\s*项训练/);
  assert.match(study, /本周重点训练 · 11\/30–12\/04/);
  assert.match(study, /start="16"/);
  assert.match(study, /start="20"/);
  assert.match(study, /start="29"/);
  assert.ok(study.includes('https://travelstocks.github.io/weekly-monthly-quarterly-yearly-trading-review/2026-11-23_2026-11-27/#style-plan'));
  assert.ok(study.includes('https://travelstocks.github.io/weekly-monthly-quarterly-yearly-trading-review/2026-11-30_2026-12-04/#core-lessons'));
  for (const phrase of ['盘口与筹码','两至三个交易日','大局观','极简条件预案','主导风格','赚钱效应','失效与预算']) assert.ok(study.includes(phrase), phrase);
  for (const phrase of [
    '主线级别与强回流双重验证','弃子争先','核心低吸模式','弹性核心(20cm)','主板核心',
    '大级别主线的节奏判断以及个股买卖点','一减三做','破分时断线',
    '四屏联动看盘与分段状态记录','周期边界与大盘题材个股联动预案','舍小就大','普通反包','5分钟图',
    '过往中大主线的节奏总结','华电辽能','津药药业','圣阳股份','大唐发电','大业股份','襄阳轴承','东方海洋','常山北明',
    '龙头类型掌握','主升连板龙','断板反包龙','趋势总龙',
    '题材大小判断','小主线','中主线','大主线','二三十个涨停'
  ]) assert.ok(study.includes(phrase), phrase);
  assert.doesNotMatch(study, /《龙头信仰》\s*19/);
  assert.equal(new Set(values).size, 30);
  assert.deepEqual([...study.matchAll(/class="study-no">(\d+)</g)].map(match => Number(match[1])), Array.from({length: 30}, (_, i) => i + 1));
  for (const phrase of ['长期学习任务', '时间允许时', '10–20篇', '中金证券', '国泰君安', '中信证券', '招商证券', '定期复盘自己的交割单', '哪里做对、哪里做错', '挖地三尺', '不只看盈亏']) assert.ok(study.includes(phrase), phrase);
  assert.doesNotMatch(html, /(?:19|21|25|27)项学习清单/);
  assert.equal((html.match(/data-label="30项学习清单"/g) || []).length, 2);
});

function mount(raw, unavailable = false) {
  const boxes = values.map(value => ({value, checked: false}));
  const output = {textContent: ''};
  let onChange, stored = raw, writes = 0;
  const section = {
    querySelectorAll: () => boxes,
    querySelector: () => output,
    addEventListener: (event, callback) => { assert.equal(event, 'change'); onChange = callback; }
  };
  vm.runInNewContext(script, {
    document: {getElementById: id => id === 'leader-study' ? section : null},
    localStorage: {
      getItem: name => { assert.equal(name, key); if (unavailable) throw new Error('storage unavailable'); return stored; },
      setItem: (name, value) => { assert.equal(name, key); if (unavailable) throw new Error('storage unavailable'); stored = value; writes++; }
    }
  });
  return {boxes, output, change: () => onChange(), saved: () => stored, writes: () => writes};
}

test('old completed items survive new exercises and a reload', () => {
  const page = mount(JSON.stringify(['philosophy', 'tape', 'risk']));
  assert.equal(page.output.textContent, '已完成 3 / 30');
  assert.equal(page.writes(), 0);
  assert.ok(page.boxes.filter(box => added.includes(box.value)).every(box => !box.checked));
  page.boxes.find(box => box.value === added[0]).checked = true;
  page.change();
  assert.equal(page.output.textContent, '已完成 4 / 30');
  assert.deepEqual(JSON.parse(page.saved()), ['philosophy','tape','risk',added[0]]);
  assert.equal(mount(page.saved()).output.textContent, '已完成 4 / 30');
  page.boxes.find(box => box.value === 'tape').checked = false;
  page.change();
  assert.deepEqual(JSON.parse(page.saved()), ['philosophy','risk',added[0]]);
});

test('new 11/30-12/04 tasks persist without resetting the previous 21 completed items', () => {
  const page = mount(JSON.stringify([...original, ...added, ...longTerm]));
  assert.equal(page.output.textContent, '已完成 21 / 30');
  assert.ok(page.boxes.filter(box => weekly1204.includes(box.value)).every(box => !box.checked));
  assert.ok(page.boxes.filter(box => longTerm.includes(box.value)).every(box => box.checked));
  for (const box of page.boxes) box.checked = true;
  page.change();
  assert.deepEqual(JSON.parse(page.saved()), values);
  assert.equal(mount(page.saved()).output.textContent, '已完成 30 / 30');
  page.boxes.find(box => box.value === weekly1204[0]).checked = false;
  page.change();
  assert.equal(mount(page.saved()).output.textContent, '已完成 29 / 30');
});

test('malformed or unavailable storage does not prevent the 30-item checklist working', () => {
  for (const raw of ['broken json', '{}', null]) assert.equal(mount(raw).output.textContent, '已完成 0 / 30');
  const page = mount(null, true);
  page.boxes[29].checked = true;
  assert.doesNotThrow(() => page.change());
  assert.equal(page.output.textContent, '已完成 1 / 30');
});

