const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const routes = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/legacy-routes.json'), 'utf8'));
const migration = JSON.parse(fs.readFileSync(path.join(root, 'docs/library-migration.json'), 'utf8'));
const home = 'https://travelstocks.github.io/MESSI-10-Trading-System/';
function destination(href) {
  const url = new URL(href, home);
  return url.origin + decodeURI(url.pathname).replace(/\/index\.html$/, '/') + url.hash;
}

test('homepage keeps the requested pyramid order with six distinct modules', () => {
  const ids = ['life-strategy-entry','leader-study','leader-essence','worldview','preorder-check','resources'];
  const offsets = ids.map(id=>html.indexOf(`id="${id}"`));
  assert.ok(offsets.every((offset,i)=>offset>=0 && (!i || offset>offsets[i-1])));
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.ok(html.replace(/\r\n/g, '\n').length < 50500, 'Keep six core modules, two concise cases, requested weekly training items and execution summary, not a full archive');
  assert.doesNotMatch(html,/life-strategy-inline:start/);
});

test('old learning keys and all 15 checklist values remain compatible', () => {
  const values=['philosophy','market','themes','tape','leader','relay','entries','methods','intuition','flow','operators','sizing','self','linkage','risk'];
  for(const value of values) assert.match(html,new RegExp(`value="${value}"`));
  assert.match(fs.readFileSync(path.join(root,'assets/js/leader-study.js'),'utf8'),/messi10:leader-faith:study:v1/);
  assert.match(html,/data-preorder-check/);
  assert.match(html,/type="reset"/);
});

test('current risk language and rule boundaries survive shortening', () => {
  assert.match(html,/当周累计亏损达到 5%/);
  assert.match(html,/盘前明确定义/);
  assert.match(html,/1–2\s*成/);
  assert.match(html,/更严|严格规则优先/);
  assert.match(html,/累计入金上限/);
  assert.match(html,/非期限任务或收益保证/);
  assert.match(html,/不做跨题材切换/);
  assert.match(html,/不做被动跟风/);
  assert.doesNotMatch(html,/非主模式合计20%|周(?:内|单位净值|净值)?高点回撤|周初净值计入当周高点/);
});

test('one decision path maps the thirteen ordered steps to distinct live targets', () => {
  const paths=[...html.matchAll(/<nav\b[^>]*\bclass="decision-path"[^>]*>([\s\S]*?)<\/nav>/g)];
  assert.equal(paths.length,1);
  assert.equal((html.match(/\sclass="[^"]*\bdecision-path\b[^"]*"/g)||[]).length,1);
  assert.equal((html.match(/data-label="交易决策十三步"/g)||[]).length,2);
  assert.match(html,/<h2 id="worldview-title">交易决策十三步<\/h2>/);
  const labels='天时 地利 人和 题材 阶段 个股 地位 模式 失效条件 最大风险 仓位 买点 卖点'.split(' ');
  const ids=['wv-time','wv-place','wv-people','theme-grade','mainline-rhythm','wv-signal-title','peer-pk',
    'wv-trade','compare-invalid','compare-risk','compare-position','compare-entry','compare-exit'];
  const steps=[...paths[0][1].matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  assert.equal(steps.length,13);
  assert.equal((html.match(/\sdata-steps=/g)||[]).length,13);
  assert.ok(html.match(/<section\b[^>]*id="worldview"[^>]*>[\s\S]*?<\/section>/)?.[0].includes(paths[0][0]));
  assert.doesNotMatch(html.replace(/<[^>]*>/g,''), /天时\s*→\s*地利\s*→\s*人和\s*→\s*题材/);
  const script='../MESSI-10-Trading-Library/handbook/assets/js/mode-map.js';
  const sources=[...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)];
  assert.equal(sources.filter(([,src])=>destination(src)===destination(script)).length,1);
  const dynamic=fs.readFileSync(path.resolve(root,script),'utf8');
  for(const [i,[,attrs,body]] of steps.entries()) {
    assert.equal(attrs.match(/\bdata-steps="([^"]+)"/)?.[1],String(i+1).padStart(2,'0'));
    assert.equal(body.replace(/<small\b[^>]*>[\s\S]*?<\/small>/g,'').replace(/<[^>]+>/g,'').trim(),labels[i]);
    assert.equal(destination(attrs.match(/\bhref="([^"]+)"/)?.[1]),destination('#'+ids[i]),labels[i]);
    if(i===8 || i===9) assert.ok(body.includes('<strong>'+labels[i]+'</strong>'));
    const targets=['theme-grade','peer-pk'].includes(ids[i]) ? html+'\n'+dynamic : html;
    assert.equal(targets.split(' id="'+ids[i]+'"').length-1,1,ids[i]);
  }
  assert.match(html,/<header\b[^>]*class="manual-header"[^>]*>(?:(?!<\/header>)[\s\S])*?href="#worldview"[^>]*>[^]*?决策十三步/);
  assert.match(html,/题材与阶段[\s\S]*个股与地位/);
  for(const rhythm of ['强 → 弱 → 强','强 → 强 → 弱 → 强','强 → 弱 → 弱 → 强','一直不弱']) assert.ok(html.includes(rhythm));
});

test('one comparison table exposes three modes across seven addressable dimensions', () => {
  const table=html.match(/<table class="mode-comparison"[\s\S]*?<\/table>/)?.[0];
  assert.ok(table);
  assert.match(html,/id="mode-comparison"/);
  assert.match(table,/aria-describedby="mode-comparison-note"/);
  const head=table.match(/<thead>[\s\S]*?<\/thead>/)[0];
  assert.equal((head.match(/scope="col"/g)||[]).length,4);
  for(const mode of ['题材第一波主升二阶段连板龙','龙头二波','抱团龙','补涨三板龙']) assert.ok(head.includes(mode));
  const rows=[...table.matchAll(/<tr\b[^>]*\sdata-dimension="([^"]+)"[^>]*>([\s\S]*?)<\/tr>/g)];
  assert.deepEqual(rows.map(r=>r[1]),['weather','stage','invalid','risk','position','entry','exit']);
  for(const [row,key] of rows) assert.match(row,new RegExp('^<tr\\b[^>]*\\sid="compare-'+key+'"'));
  assert.deepEqual(rows.map(r=>r[2].match(/scope="row">([^<]+)/)[1]),['适用天时','题材阶段','失效条件','最大风险','仓位','买点','卖点']);
  for(const row of rows) assert.equal((row[2].match(/<td data-label=/g)||[]).length,3);
  assert.doesNotMatch(html,/<dl class="mode-list">/);
  const foot=table.match(/<tfoot>[\s\S]*?<\/tfoot>/)[0];
  const cells=[...foot.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)];
  assert.equal(cells.length,3);
  const handbook='../MESSI-10-Trading-Library/handbook/';
  const topics=[
    [handbook+'#leader-essence',handbook+'#division-divergence-entry',handbook+'#era-leader-rhythm','#kelai-standard-case','#initiative-standard-case'],
    [handbook+'#strategy-5',handbook+'#strategy-9-model','#core-dip-buying',handbook+'资料库 - 抱团趋势龙周期复盘/'],
    [handbook+'#strategy-7',handbook+'#case-agriculture-2026']
  ];
  for(const [i,cell] of cells.entries()) {
    const links=[...cell[1].matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map(m=>destination(m[1]));
    assert.deepEqual(links.sort(),topics[i].map(destination).sort(), 'mode column '+(i+1));
    for(const target of topics[i].filter(t=>t.startsWith('#'))) assert.ok(html.includes('id="'+target.slice(1)+'"'),target);
  }
});

test('global mode emphasis is 50/30/15/5 and is separate from account allocation', () => {
  const allocation=html.match(/<div class="mode-allocation"[\s\S]*?<\/dl>[\s\S]*?<\/div>/)?.[0];
  assert.ok(allocation);
  const values=[...allocation.matchAll(/class="mode-pct">(\d+)%/g)].map(m=>Number(m[1]));
  assert.deepEqual(values,[50,30,15,5]);
  assert.equal(values.reduce((a,b)=>a+b,0),100);
  assert.match(allocation,/45%/);
  assert.match(allocation,/最熟/);
  assert.match(allocation,/第二熟/);
  assert.match(allocation,/不是实际账户仓位/);
  assert.doesNotMatch(html,/第一波主升二连板龙|8:2|6:3:1|主模式 · 80%/);
  const positions=html.match(/data-dimension="position">([\s\S]*?)<\/tr>/)[1];
  assert.match(positions,/总仓上限可到满仓/);
  assert.match(positions,/七至八成/);
  assert.match(positions,/单只通常低于账户五成/);
});

test('comparison keeps mode-specific triggers without importing historical position limits', () => {
  const table=html.match(/<table class="mode-comparison"[\s\S]*?<\/table>/)[0];
  assert.match(table,/突破上一波最高价 \+ 当日相对昨收涨幅≥5% \+ 当天尾盘确认/);
  assert.match(table,/三项同日成立/);
  assert.match(table,/二波专属/);
  assert.match(table,/至少减该持仓3\/4/);
  assert.match(table,/不套二波三条阈值/);
  assert.match(table,/单只通常低于账户五成，仅强天时可至五成/);
  assert.match(table,/现行摘要未设独立固定比例/);
  assert.match(table,/三板参与，四板板上兑现预案/);
  assert.match(table,/不保证有四板/);
  assert.doesNotMatch(table,/20%|80\/50|可能唯一|确认唯一/);
});

test('the third personal benchmark stays separate from the mandatory risk gate and four questions', () => {
  const benchmark=html.match(/<article[^>]*id="benchmark-shibawan"[\s\S]*?<\/article>/)?.[0];
  assert.ok(benchmark);
  for(const rule of [
    '做好预期管理，盘中随机应变',
    '保持分仓操作，稳心态控回撤',
    '交易只有买卖，不格局不加仓',
    '题材和时机比个股本身更重要',
    '时刻观察赚钱效应亏钱效应'
  ]) assert.ok(benchmark.includes(rule),rule);
  assert.match(benchmark,/个人法则/);
  assert.match(benchmark,/不自动替代/);
  assert.match(benchmark,/未经独立核验/);
  assert.match(benchmark,/data-full-src="\.\/assets\/images\/chaogu-shibawan-discipline.jpg"/);
  const check=html.match(/<section\b[^>]*\sid="preorder-check"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(check && check.includes(benchmark));
  const form=check.match(/<form\b[^>]*data-preorder-check[^>]*>[\s\S]*?<\/form>/)?.[0];
  assert.ok(form && !form.includes(benchmark));
  const gate=check.match(/<div\b[^>]*id="week-gate"[^>]*>[\s\S]*?<\/div>/)?.[0];
  assert.ok(gate && check.indexOf(gate)<check.indexOf(form));
  assert.match(gate,/当周累计亏损达到 5%，暂停常规试错与计划外新开仓/);
  assert.match(gate,/周一开盘前的单位净值为固定基准[\s\S]*冰点转暖强信号[\s\S]*≤\s*1–2\s*成[\s\S]*严格规则优先/);
  assert.match(check,/id="four-questions"/);
  assert.deepEqual([...form.matchAll(/<input\b[^>]*type="checkbox"[^>]*name="([^"]+)"/g)].map(m=>m[1]),
    ['regulatory','catchup','competition','reseal']);
  assert.match(form,/本次核对 0 \/ 4/);
  assert.match(check,/本次勾选不跨次保存。四问不能代替失效条件与整户风险核算。/);
  assert.match(check,/01 \/ 乌江望月[\s\S]*02 \/ 暴涨基金董事长[\s\S]*03 \/ 炒股亏十八万/);
  assert.equal((benchmark.match(/<li\b/g)||[]).length,5);
  const image=fs.readFileSync(path.join(root,'assets/images/chaogu-shibawan-discipline.jpg'));
  assert.equal(require('node:crypto').createHash('sha256').update(image).digest('hex'),'6a96ba9fcc209c94367dda79abb8daF4f37073d25146c9b2d214e150e16d91ea'.toLowerCase());
});

test('all old document routes preserve query and fragment at the independent site', () => {
  assert.equal(migration.source_commit,'57a1b4160add9f776dd790328ca000ef61e7fac7');
  assert.ok(migration.pages.length>=23);
  for(const page of migration.pages) {
    const redirect=fs.readFileSync(path.join(root,page.path),'utf8');
    assert.ok(redirect.includes(page.url));
    assert.match(redirect,/location.search\+location.hash/);
    assert.ok(page.source_sha256.length===64);
  }
  for(const id of ['strategy-5','strategy-7','strategy-9-model','recurring-errors','opening-record','life-strategy-admission']) assert.ok(routes[id]);
  assert.ok(Object.keys(routes).length>100);
  assert.match(html,/assets\/js\/legacy-routes.js/);
});

test('the shortened page does not load obsolete injected rule copies', () => {
  assert.doesNotMatch(html,/<script[^>]+(?:october-lessons|trading-lists|life-strategy\/app)/);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,url] of html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)) {
    assert.ok(fs.existsSync(path.resolve(root, url.split('?')[0])), url);
  }
});

test('monthly 15 percent is a caution warning, not an automatic entry ban', () => {
  const rule = html.match(/<p data-monthly-risk-rule>[\s\S]*?<\/p>/)?.[0];
  assert.ok(rule);
  for (const text of ['月亏15%', '谨慎警戒', '不自动停止开仓', '不单凭月亏把新增预算归零', '2026-11-29']) assert.ok(rule.includes(text), text);
  assert.doesNotMatch(html, /月\/账户\/退潮15%红牌/);
  assert.match(html, /账户或退潮15%红牌/);
  assert.match(html, /月回撤10%后剩余月份仓位上限折半/);
  assert.match(html, /当周累计亏损达到 5%，暂停常规试错与计划外新开仓/);
});

test('weekly 5 percent uses fixed opening NAV including Monday and historical doc carries correction notice', () => {
  assert.match(html, /扣除交易费用、剔除出入金影响/);
  assert.match(html, /周一开盘前的单位净值为固定基准/);
  assert.match(html, /冰点转暖强信号/);
  assert.match(html, /1–2\s*成/);
  assert.match(html, /严格规则优先/);
  assert.doesNotMatch(html, /周亏停开仓|周亏按周初权益|以周初权益为基准|以周初账户权益为基准|本周停止新开仓|本周剩余时间停止新开仓|周(?:内|单位净值|净值)?高点回撤|周初净值计入当周高点/);
  const doc = fs.readFileSync(path.join(root, 'docs/2026-11-22-signal-logic-notion.md'), 'utf8');
  assert.match(doc, /更正旁注（2026-11-29）/);
  assert.match(doc, /当周累计亏损达到5%/);
  assert.match(doc, /冰点转暖强信号/);
  assert.match(doc, /周一开盘前的单位净值为固定基准/);
  assert.ok(doc.indexOf('更正旁注（2026-11-29）') < doc.indexOf('周亏仍以周初权益为基准'));
  assert.match(doc, /周亏仍以周初权益为基准，达到5%后本周停止新开仓、预算为0/);
});
