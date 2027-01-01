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
const focus = ['risk-sizing-1225', 'invalidation-1225', 'reentry-1225', 'mode-purity-1225', 'mode-stats-1225', 'trend-support-1225', 'retreat-veto-1225', 'weak-market-flat-1225', 'catch-up-23-1225'];
const values = [...study.matchAll(/<input\b[^>]*type="checkbox"[^>]*value="([^"]+)"/g)].map(match => match[1]);
const key = 'messi10:leader-faith:study:v1';
const home = 'https://travelstocks.github.io/MESSI-10-Trading-System/';
function targets(source) {
  return [...source.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map(([, href]) => {
    const url = new URL(href, home);
    return url.origin + url.pathname.replace(/\/index\.html$/, '/') + url.hash;
  });
}

test('growth is reachable once per menu and from long-term study, without adding a task', () => {
  const growth = html.match(/<section\b[^>]*\sid="learning-progress"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(growth && !study.includes(growth));
  assert.doesNotMatch(growth, /type="checkbox"/);
  for (const menu of ['toc-nav', 'mobile-toc-nav']) {
    const nav = html.match(new RegExp('<nav class="' + menu + '"[^>]*>[\\s\\S]*?</nav>'))[0];
    assert.equal(targets(nav).filter(url => url === home + '#learning-progress').length, 1, menu);
  }
  const longGroup = study.match(/<h3\b[^>]*id="leader-study-long-term"[\s\S]*?<\/ol>/)[0];
  assert.equal(targets(longGroup).filter(url => url === home + '#learning-progress').length, 1);
  assert.equal(targets(html).filter(url => url === home + '#learning-progress').length, 3);
  for (const asset of ['js/growth.js','css/growth.css']) {
    const expected = new URL('../MESSI-10-Trading-Library/handbook/assets/' + asset, home);
    const assets = [...html.matchAll(/<(?:link|script)\b[^>]*\s(?:src|href)="([^"]+)"/g)];
    assert.equal(assets.filter(([,src]) => new URL(src, home).href.split('?')[0] === expected.href).length, 1, asset);
  }
});

test('all five groups retain their own tasks, dates, links and numbering', () => {
  assert.deepEqual(values, [...original, ...added, ...weekly1204, ...focus, ...longTerm]);
  assert.match(study, /已完成 0 \/ 39/);
  assert.match(study, /15\s*项基础/);
  const groups = [
    ['study-basics', '《龙头信仰》15项基础', original],
    ['leader-study-week-1127', '往期训练 · 2026/11/23–11/27', added],
    ['leader-study-week-1204', '往期训练 · 2026/11/30–12/04', weekly1204],
    ['weekly-focus', '重点训练 · 2026/12/21–12/27', focus],
    ['leader-study-long-term', '长期学习任务', longTerm]
  ];
  const nav = study.match(/<nav\b[^>]*class="study-index"[^>]*>[\s\S]*?<\/nav>/)[0];
  assert.deepEqual(targets(nav).sort(), groups.map(([id]) => home + '#' + id).sort());
  const lists = [...study.matchAll(/<h3\b[^>]*\sid="([^"]+)"[^>]*>([^<]+)<\/h3>([\s\S]*?)<ol\b([^>]*)>([\s\S]*?)<\/ol>/g)];
  assert.equal(lists.length, 5);
  const counts = lists.map(([,id,title,,attrs,body], i) => {
    const tasks = [...body.matchAll(/<input\b[^>]*type="checkbox"[^>]*value="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual([id,title,tasks], groups[i]);
    assert.equal(/\bfocus-list\b/.test(attrs), id === 'weekly-focus');
    return tasks.length;
  });
  assert.deepEqual(counts, [15,4,9,9,2]);
  assert.equal(counts[1] + counts[2], 13);
  assert.equal(study.split('重点训练 · 2026/12/21–12/27').length - 1, 1);
  assert.match(lists[3][3], /<output\b[^>]*class="focus-count"[^>]*>本组 0 \/ 9<\/output>/);
  assert.match(lists[3][4], /aria-labelledby="weekly-focus"/);
  const list = lists[3][5];
  assert.equal((list.match(/<small>/g) || []).length, 9);
  assert.match(list, /class="study-item-wide".*mode-stats-1225/);
  assert.deepEqual([...list.matchAll(/<b>(P\d)<\/b><span>([^<]+)<small>/g)].map(m => m.slice(1)), [
    ['P0','风险决定仓位'], ['P0','失效条件前置'], ['P1','退出与重新介入'],
    ['P1','提高模式纯度'], ['P2','建立统计优势'],
    ['P1','抱团趋势龙、龙头二波：分仓不单押'],
    ['P0','退潮预警：一项停重仓，两项停手'],
    ['P0','弱天时守住空仓'],
    ['P1','补涨龙只做二进三']
  ]);
  assert.match(study, /胜率、盈亏比、期望值、最大回撤和违规成本/);
  assert.match(study, /start="16"/);
  assert.match(study, /start="20"/);
  assert.match(study, /start="29"/);
  const review = 'https://travelstocks.github.io/weekly-monthly-quarterly-yearly-trading-review/';
  assert.deepEqual(targets(lists[1][3]), [review + '2026-11-23_2026-11-27/#style-plan']);
  assert.deepEqual(targets(lists[2][3]), [review + '2026-11-30_2026-12-04/#core-lessons']);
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
  assert.equal(new Set(values).size, 39);
  assert.deepEqual([...study.matchAll(/class="study-no">(\d+)</g)].map(match => Number(match[1])), Array.from({length: 30}, (_, i) => i + 1));
  for (const phrase of ['长期学习任务', '时间允许时', '10–20篇', '中金证券', '国泰君安', '中信证券', '招商证券', '定期复盘自己的交割单', '哪里做对、哪里做错', '挖地三尺', '不只看盈亏']) assert.ok(study.includes(phrase), phrase);
  assert.doesNotMatch(html, /(?:19|21|25|27|30)项学习清单/);
  assert.equal((html.match(/data-label="39项学习清单"/g) || []).length, 2);
});

function mount(raw, unavailable = false) {
  const boxes = values.map(value => ({value, checked: false}));
  const output = {textContent: ''}, weekly = {textContent: ''};
  let onStorage, onChange, stored = raw, writes = 0;
  const section = {
    querySelectorAll: selector => selector.startsWith('.focus-list') ? boxes.filter(box => focus.includes(box.value)) : boxes,
    querySelector: selector => selector === '.focus-count' ? weekly : output,
    addEventListener: (event, callback) => { assert.equal(event, 'change'); onChange = callback; }
  };
  vm.runInNewContext(script, {
    document: {getElementById: id => id === 'leader-study' ? section : null},
    window: {addEventListener: (event, handler) => { assert.equal(event, 'storage'); onStorage = handler; }},
    localStorage: {
      getItem: name => { assert.equal(name, key); if (unavailable) throw new Error('storage unavailable'); return stored; },
      setItem: (name, value) => { assert.equal(name, key); if (unavailable) throw new Error('storage unavailable'); stored = value; writes++; }
    }
  });
  return {boxes, output, weekly, sync(data) { stored = data; onStorage({key}); }, change: () => onChange(), saved: () => stored, writes: () => writes};
}

test('the focus group starts empty for a returning reader and is included in the total after reload', () => {
  const page = mount(JSON.stringify([...original, ...added, ...weekly1204, ...longTerm]));
  assert.equal(page.output.textContent, '已完成 30 / 39');
  assert.equal(page.weekly.textContent, '本组 0 / 9');
  assert.equal(page.writes(), 0);
  page.boxes.find(box => box.value === focus[0]).checked = true;
  page.change();
  const restored = mount(page.saved());
  assert.equal(restored.weekly.textContent, '本组 1 / 9');
  assert.equal(restored.output.textContent, '已完成 31 / 39');
  restored.boxes.find(box => box.value === focus[0]).checked = false;
  restored.change();
  assert.equal(restored.weekly.textContent, '本组 0 / 9');
  assert.equal(restored.output.textContent, '已完成 30 / 39');
});

test('old completed items survive new exercises and a reload', () => {
  const page = mount(JSON.stringify(['philosophy', 'tape', 'risk']));
  assert.equal(page.output.textContent, '已完成 3 / 39');
  assert.equal(page.writes(), 0);
  assert.ok(page.boxes.filter(box => added.includes(box.value)).every(box => !box.checked));
  page.boxes.find(box => box.value === added[0]).checked = true;
  page.change();
  assert.equal(page.output.textContent, '已完成 4 / 39');
  assert.deepEqual(JSON.parse(page.saved()), ['philosophy','tape','risk',added[0]]);
  assert.equal(mount(page.saved()).output.textContent, '已完成 4 / 39');
  page.boxes.find(box => box.value === 'tape').checked = false;
  page.change();
  assert.deepEqual(JSON.parse(page.saved()), ['philosophy','risk',added[0]]);
});

test('new 11/30-12/04 tasks persist without resetting the previous 21 completed items', () => {
  const page = mount(JSON.stringify([...original, ...added, ...longTerm]));
  assert.equal(page.output.textContent, '已完成 21 / 39');
  assert.ok(page.boxes.filter(box => weekly1204.includes(box.value)).every(box => !box.checked));
  assert.ok(page.boxes.filter(box => longTerm.includes(box.value)).every(box => box.checked));
  for (const box of page.boxes) box.checked = true;
  page.change();
  assert.deepEqual(JSON.parse(page.saved()), values);
  assert.equal(mount(page.saved()).output.textContent, '已完成 39 / 39');
  assert.equal(mount(page.saved()).weekly.textContent, '本组 9 / 9');
  page.boxes.find(box => box.value === weekly1204[0]).checked = false;
  page.change();
  assert.equal(mount(page.saved()).output.textContent, '已完成 38 / 39');
});

test('malformed or unavailable storage does not prevent the 39-item checklist working', () => {
  for (const raw of ['broken json', '{}', null]) assert.equal(mount(raw).output.textContent, '已完成 0 / 39');
  const page = mount(null, true);
  page.boxes.find(box => box.value === focus.at(-1)).checked = true;
  assert.doesNotThrow(() => page.change());
  assert.equal(page.output.textContent, '已完成 1 / 39');
});

test('weekly focus links to the detailed exercises and receives progress from the handbook', () => {
  const detail = 'https://travelstocks.github.io/MESSI-10-Trading-Library/handbook/#leader-study-week-1225';
  const group = study.match(/<h3\b[^>]*id="weekly-focus"[\s\S]*?<\/ol>/)[0];
  assert.deepEqual(targets(group), [detail]);
  assert.equal(targets(html).filter(url => url === detail).length, 1);
  const page = mount(null);
  page.sync(JSON.stringify([focus[1], 'risk', 'external-task']));
  assert.equal(page.weekly.textContent, '本组 1 / 9');
  assert.equal(page.output.textContent, '已完成 2 / 39');
  assert.equal(page.writes(), 0);
  page.boxes.find(box => box.value === focus[0]).checked = true;
  page.change();
  assert.deepEqual(JSON.parse(page.saved()), ['risk', focus[0], focus[1], 'external-task']);
});

test('the original five stay checked while the four new exercises start unchecked', () => {
  const page = mount(JSON.stringify(focus.slice(0, 5)));
  assert.equal(page.weekly.textContent, '本组 5 / 9');
  for (const id of focus.slice(5)) {
    const box = page.boxes.find(item => item.value === id);
    assert.equal(box.checked, false);
    box.checked = true;
  }
  page.change();
  assert.equal(mount(page.saved()).weekly.textContent, '本组 9 / 9');
  for (const text of ['不单押', '真掉队', '有承接', '约 10%', '两只不同核心', '直接停手', '地利再强，我也不开新仓', '补涨龙只做二进三', '三进四']) {
    assert.ok(study.includes(text), text);
  }
});

