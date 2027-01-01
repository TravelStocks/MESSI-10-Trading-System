const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const worldview = html.match(/<section\b[^>]*\sid="worldview"[^>]*>[\s\S]*?<\/section>/)?.[0] || '';
const text = worldview.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');

test('the decision path and the expanded chapters use the same reading order', () => {
  const ids = ['wv-time', 'wv-place', 'wv-people', 'wv-trade'];
  const labels = ['天时', '地利', '人和', '交易'];
  const path = worldview.match(/<nav\b[^>]*class="decision-path"[^>]*>[\s\S]*?<\/nav>/)[0];
  const links = [...path.matchAll(/<a\b[^>]*\shref="#([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.equal(links.length, 13);
  const chapterLinks = links.filter(m => ids.includes(m[1]));
  const chapters = [...worldview.matchAll(/<article\b[^>]*\sid="(wv-[a-z]+)"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.deepEqual(chapterLinks.map(m => m[1]), ids);
  assert.deepEqual(chapterLinks.map(m => m[2].split('<small>')[0]), ['天时','地利','人和','模式']);
  assert.deepEqual(chapters.map(m => m[1]), ids);
  chapters.forEach((m, i) => assert.ok(m[2].includes('<h3>' + labels[i])));
  const [time, place, people, trade] = chapters.map(m => m[2]);
  for (const [body, count] of [[time, 6], [place, 4], [people, 3]]) {
    assert.equal((body.match(/<li><strong>0\d /g) || []).length, count);
  }
  for (const term of ['题材强度与题材预期', '题材持续性、节奏与阶段', '辨识度个股', '题材之间的竞争对流',
    '市场情绪锚定核心', 'rhythm-inline']) assert.ok(place.includes(term), term);
  const home = 'https://travelstocks.github.io/MESSI-10-Trading-System/';
  const topics = [...place.matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>([^<]*)<\/a>/g)].filter(([,href]) => {
    const url = new URL(href, home);
    return url.origin + url.pathname.replace(/\/index\.html$/, '/') === home + 'theme-rhythm-guide/';
  });
  assert.equal(topics.length, 1);
  assert.match(topics[0][2], /题材节奏专题/);
  assert.ok(people.includes('wv-signal-title'));
  assert.match(trade.replace(/<[^>]+>/g,''), /08 模式：[\s\S]*09 失效条件：[\s\S]*10 最大风险：[\s\S]*11 仓位：[\s\S]*12–13 执行：/);
  assert.deepEqual([...trade.matchAll(/<a\b[^>]*\shref="#([^"]+)"/g)].map(m=>m[1]),
    ['mode-map','compare-invalid','compare-risk','compare-position','compare-entry','compare-exit','mode-comparison','preorder-check']);
  assert.match(trade, /未买撤计划，已持有按预案处理可卖仓位。/);
  assert.match(trade, /止损价不保证成交。/);
  assert.match(trade, /新开、加仓、清仓后重开都要重新核算。/);
  assert.ok(trade.includes('href="#mode-comparison"') && trade.includes('href="#preorder-check"'));
});

test('weather restores all six checks without collapsed content', () => {
  for (const expected of [
    '监管压力与连板高度限制', '赚钱效应最重要，兼看亏钱效应',
    '情绪周期次重要，兼看短线炒作情绪', '市场主导风格',
    '政策导向', '周期轮动',
    '先定风险预算，再谈题材与标的。',
    '大盘指数处于什么波段？上升、下降，还是震荡企稳？',
    '尊重实际晋级和高标负反馈，不能因单票选对就忽略高度压力。',
    '先识别市场正在奖励哪种交易，再统计晋级、溢价、炸板和大面来源。',
    '涨停家数多但亏钱效应重，依然不能重仓。',
    '情绪阶段不能替代实际赚钱效应。',
    '中高位负反馈严重且没有溢价时，暂停该模式，只使用已经掌握的匹配方法。',
    '不拿龙头身份对抗下跌波段',
    '不把政策预期直接等同于开仓理由。',
    '缺少持续主线时主动降频轻仓，不盲目追高接棒。',
  ]) assert.ok(text.includes(expected), expected);
  assert.doesNotMatch(worldview, /<details\b|\shidden(?:\s|=|>)/);
  assert.match(worldview, /class="[^"]*(?:red-emphasis|index-wave-check)[^"]*"/);
});

test('people restores identity, volume, expectations and all seven dimensions', () => {
  for (const expected of [
    '龙头七维、唯一性与卡位', '核心量能节奏与共振', '预期差与超预期',
    '第一性', '身位最靠前', '领涨性', '带动板块', '主动性', '主动走强',
    '抗跌性', '分歧抗压', '价值性', '逻辑支撑', '市场性', '资金公认',
    '唯一性', '最高标抱团唯一出口',
    '唯一性涵盖题材内、题材间与市场核心',
    '比较低卡高、同身位互卡及护卡，竞争未结束不能自封龙头。',
    '结合竞价、开盘十分钟、换手、封单和分歧承接',
    '确认强度来自真实资金，而非脆弱一致。',
    '把实际表现与市场原有预期比较。',
    '弱转强、连续超预期和分歧后主动回封', '不自动加仓',
  ]) assert.ok(text.includes(expected), expected);
});

test('signal and logic definitions and all four combinations are directly readable', () => {
  for (const expected of [
    '信息来源、发布时间、受益路径与持续条件',
    '不把故事或预期当成资金已经认可',
    '题材持续性与回流、梯队反馈、核心主动性及量价承接',
    '一次拉升或一笔大单不足以单独确认',
    '有逻辑 + 有信号', '有逻辑 + 没信号', '没逻辑 + 有信号', '没逻辑 + 没信号',
    '核对题材阶段与个股地位是否符合模式，再查失效条件和最大风险，不自动放行。',
    '不能靠逻辑硬扛下跌、追加摊成本，或拖延已触发的止损。',
    '不成为计划外买入理由', '不因跌得多、价格低或觉得应该反弹而寻找进场理由。',
  ]) assert.ok(text.includes(expected), expected);
  assert.doesNotMatch(worldview, /80%\s*\/\s*12%|非主模式合计20%|周初权益|月亏15%停开仓/);
});
