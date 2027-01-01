const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const home = 'https://travelstocks.github.io/MESSI-10-Trading-System/';
const book = '../MESSI-10-Trading-Library/handbook/';
function target(ref, base = home) {
  const url = new URL(ref, base);
  return url.origin + decodeURI(url.pathname.replace(/\/$/, '/index.html') + url.hash);
}
const read = url => fs.readFileSync(path.join(__dirname, '../..', decodeURI(new URL(url).pathname)), 'utf8');
const html = read(home + 'index.html');
const links = source => [...source.matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)];

test('五个工具各有一个任务入口，基础版跳转后仍与扩展版分开', () => {
  const desk = html.match(/<nav\b[^>]*class="desk-guide"[^>]*>[\s\S]*?<\/nav>/)?.[0];
  const resources = html.match(/<section\b[^>]*id="resources"[^>]*>[\s\S]*?<\/section>/)?.[0];
  const basic = '../Dragon-Performance-model-dashboard/';
  const tools = [
    [desk, /竞价/, '../jingjia-system/#daily-entry'],
    [desk, /基础版.*9股/, basic],
    [resources, /扩展版.*13股/, book + '工具 - 龙头连扳开盘分时及下杀模型验证/'],
    [resources, /推演盘/, book + '工具 - 连板周期推演盘/'],
    [resources, /框架模型/, book + 'framework-model/']
  ];
  const pages = new Set();
  for (const [area, role, ref] of tools) {
    const url = target(ref);
    const page = read(url);
    const redirect = page.match(/location\.replace\(\s*["']([^"']+)["']/)?.[1];
    const end = redirect ? target(redirect, url) : url;
    if (ref === basic) assert.equal(end, target(basic + '连板假设验证看板.html'));
    const hits = links(html).filter(([, href]) => [url, end].includes(target(href)));
    assert.equal(hits.length, 1, ref);
    assert.ok(area?.includes(hits[0][0]), ref);
    assert.match(hits[0][0].replace(/<[^>]+>/g, ''), role);
    const [file, id] = end.split('#');
    const content = read(file);
    if (id) assert.equal(content.split(' id="' + id + '"').length, 2, id);
    pages.add(file);
  }
  assert.equal(pages.size, tools.length);
});

test('四列对照按模式绑定仓位、买卖条件及分支证据', () => {
  const table = html.match(/<table class="mode-comparison"[\s\S]*?<\/table>/)[0];
  const cells = row => [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)].map(m => m[1]);
  const head = cells(table.match(/<thead>[\s\S]*?<\/thead>/)[0]);
  const rows = [
    [head, /对照项/, /主升/, /龙头二波.*抱团龙.*高抛低吸/, /补涨三板龙/],
    ['position', /仓位/, /总仓上限可到满仓.*七至八成/, /抱团分仓：[^<]*<\/strong>单只通常低于账户五成.*二波：<\/strong>[^<]*未设独立固定比例.*高抛低吸：<\/strong>未设独立侧重与仓位/, /三板机会预先预算/],
    ['entry', /买点/, /分歧切核心.*回封途中主动点火/, /平台突破.*断板反包.*总龙二波：<\/strong>突破上一波最高价.*尾盘确认.*高抛低吸：<\/strong>分歧回踩/, /二进三板上确认.*最高连板唯一/],
    ['exit', /卖点/, /断板转弱/, /二波专属：<\/strong>[^<]*至少减该持仓3\/4.*抱团：<\/strong>[^<]*不套二波三条阈值.*高抛低吸：<\/strong>回流冲高转弱/, /四板板上兑现预案/]
  ];
  for (const [key, ...roles] of rows) {
    const cols = key === head ? head : cells(table.split('data-dimension="' + key + '"')[1].split('</tr>')[0]);
    assert.equal(cols.length, 4);
    roles.forEach((pattern, i) => assert.match(cols[i].replace(/\s+/g, ' '), pattern));
  }
  const evidence = links(cells(table.match(/<tfoot>[\s\S]*?<\/tfoot>/)[0])[2]);
  const branches = [['wave', book + '#strategy-5'], ['group', book + '#strategy-9-model'],
    ['dip', '#core-dip-buying'], ['group', book + '资料库 - 抱团趋势龙周期复盘/']];
  for (const [branch, ref] of branches) {
    const matches = evidence.filter(([, href]) => target(href) === target(ref));
    assert.deepEqual(matches.map(([tag]) => tag.match(/\sdata-branch="([^"]+)"/)?.[1]), [branch], ref);
  }
});

function run(ref, document, localStorage) {
  const scripts = [...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"[^>]*>/g)].filter(([, src]) => target(src) === target(ref));
  assert.equal(scripts.length, 1, ref);
  assert.match(scripts[0][0], /\sdefer(?=[\s=>])/);
  assert.doesNotMatch(scripts[0][0], /\sasync(?=[\s=>])/);
  vm.runInNewContext(read(target(scripts[0][1])), { document, localStorage, window: { addEventListener() {} } });
}
test('模式脚本延后挂载，两个动态落点各生成一次', () => {
  let rendered = html;
  const node = { append() {}, prepend() {}, setAttribute() {}, querySelector: s => s === 'h3' ? {} : null,
    insertAdjacentHTML: (_, body) => { rendered += body; }, createTBody: () => node, insertRow: () => node, insertCell: () => ({ append() {} }) };
  run(book + 'assets/js/mode-map.js', { createElement: () => node,
    getElementById: id => id === 'mode-map' && html.includes('id="mode-map"') ? node : null,
    querySelector: s => s.startsWith('#wv-people > .wv-list') && /id="wv-people"(?:(?!<\/article>)[\s\S])*class="wv-list"/.test(html) ? node : null });
  for (const id of ['theme-grade', 'peer-pk']) assert.equal(rendered.split(' id="' + id + '"').length, 2, id);
});

test('首页学习脚本挂载后勾选，重新初始化能恢复', () => {
  const saved = new Map();
  function load() {
    const box = { value: 'philosophy', checked: false };
    const section = { querySelectorAll: () => [box], querySelector: () => ({}), addEventListener: (key, fn) => { box[key] = fn; } };
    run('./assets/js/leader-study.js', { getElementById: id => html.includes('id="' + id + '"') ? section : null },
      { getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value) });
    return box;
  }
  const box = load();
  box.checked = true;
  box.change();
  assert.equal(load().checked, true);
});
