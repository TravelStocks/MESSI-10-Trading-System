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
const values = [...study.matchAll(/<input\b[^>]*type="checkbox"[^>]*value="([^"]+)"/g)].map(match => match[1]);
const key = 'messi10:leader-faith:study:v1';

test('study checklist preserves 15 foundation items and adds four separately attributed weekly exercises', () => {
  assert.deepEqual(values, [...original, ...added]);
  assert.match(study, /已完成 0 \/ 19/);
  assert.match(study, /15\s*项基础/);
  assert.match(study, /4\s*项训练/);
  assert.match(study, /本周重点训练/);
  assert.match(study, /start="16"/);
  assert.ok(study.includes('https://travelstocks.github.io/weekly-monthly-quarterly-yearly-trading-review/2026-11-23_2026-11-27/#style-plan'));
  for (const phrase of ['盘口与筹码','两至三个交易日','大局观','极简条件预案','主导风格','赚钱效应','失效与预算']) assert.ok(study.includes(phrase), phrase);
  assert.doesNotMatch(study, /《龙头信仰》\s*19/);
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
  assert.equal(page.output.textContent, '已完成 3 / 19');
  assert.equal(page.writes(), 0);
  assert.ok(page.boxes.filter(box => added.includes(box.value)).every(box => !box.checked));
  page.boxes.find(box => box.value === added[0]).checked = true;
  page.change();
  assert.equal(page.output.textContent, '已完成 4 / 19');
  assert.deepEqual(JSON.parse(page.saved()), ['philosophy','tape','risk',added[0]]);
  assert.equal(mount(page.saved()).output.textContent, '已完成 4 / 19');
  page.boxes.find(box => box.value === 'tape').checked = false;
  page.change();
  assert.deepEqual(JSON.parse(page.saved()), ['philosophy','risk',added[0]]);
});

test('malformed or unavailable storage does not prevent the 19-item checklist working', () => {
  for (const raw of ['broken json', '{}', null]) assert.equal(mount(raw).output.textContent, '已完成 0 / 19');
  const page = mount(null, true);
  page.boxes[18].checked = true;
  assert.doesNotThrow(() => page.change());
  assert.equal(page.output.textContent, '已完成 1 / 19');
});

