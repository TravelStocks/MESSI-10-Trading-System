const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/\r\n/g,'\n');
const home='https://travelstocks.github.io/MESSI-10-Trading-System/';
const handbook='../MESSI-10-Trading-Library/handbook/';
function target(href) {
  const url=new URL(href,home);
  return url.origin+url.pathname.replace(/\/index\.html$/, '/')+url.hash;
}
function count(source,href) {
  return [...source.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].filter(([,url])=>target(url)===target(href)).length;
}
function checkTask(id, task) {
  const menus=['toc-nav','mobile-toc-nav'].map(name=>html.match(new RegExp('<nav class="'+name+'"[^>]*>[\\s\\S]*?</nav>'))[0]);
  for(const scope of [...menus,task]) assert.equal(count(scope,'#'+id),1,id);
  assert.equal(count(html,'#'+id),3,id);
  assert.equal(html.split(' id="'+id+'"').length-1,1,id);
}
test('weekly execution essence preserves the six modules and distinguishes entry from exit',()=>{
 const match=html.match(/<div\b[^>]*\sid="weekly-execution-essence"[^>]*>[\s\S]*?<\/div>/);assert.ok(match);
 const fragment=match[0];
 for(const text of ['weekly-execution-essence','弃子争先','龙头一字的时候低吸核心，龙头开板的时候只能做龙头回封','核心','减仓','承接','四屏','六屏','题材','持续性','T+1'])assert.ok(fragment.includes(text),text);
 assert.match(fragment,/被动修复/);assert.match(fragment,/不追高/);assert.match(fragment,/回封/);
 assert.equal(count(fragment,handbook+'#weekly-execution-essence'),1);
 assert.equal(count(fragment,'https://travelstocks.github.io/weekly-monthly-quarterly-yearly-trading-review/2026-11-30_2026-12-04/'),1);
 assert.match(fragment,/周累计亏损 5% 规则（含原受限例外）及现行更严风控优先/);
 for(const [id,slug] of [['kelai-standard-case','kelai-mainline-2026-11'],['initiative-standard-case','leader-initiative-2026-12']]) {
   const summary=html.match(new RegExp('<aside\\b[^>]*id="'+id+'"[^>]*>[\\s\\S]*?</aside>'))[0];
   const evidence=handbook+'cases/'+slug+'/';
   assert.equal(count(summary,evidence),1,slug);
   assert.equal(count(html,evidence),1,slug);
   assert.equal(count(fragment,evidence),0,slug);
 }
 const modules=[...html.matchAll(/<section\b[^>]*class="section-block"[^>]*id="([^"]+)"/g)].map(match=>match[1]);
 assert.deepEqual(modules,['life-strategy-entry','leader-study','leader-essence','worldview','preorder-check','resources'],'the six handbook modules retain their order');
});

test('both menus and the trade plan reach the premarket map, distinct from cycle examples', () => {
  checkTask('mode-map', html.match(/<article\b[^>]*id="wv-trade"[^>]*>[\s\S]*?<\/article>/)[0]);
  const map = html.match(/<section\b[^>]*\sid="mode-map"[^>]*>[\s\S]*?<\/section>/)[0];
  assert.match(map,/主线级别与交易模式对照表/);
  assert.match(html, /class="ban-banner"[^>]*>\s*<strong>核心禁令：不做跨题材切换，不做被动跟风。/);
  assert.match(html, /id="cycle-guide"[^>]*>\s*<h3>大中小主线 · 题材节奏与操作指南/);
  const sources=[...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)];
  assert.equal(sources.filter(([,src])=>target(src)===target(handbook+'assets/js/mode-map.js')).length,1);
});

test('mainline rhythm is accessible from both menus and separates reseal, exit and rotation', () => {
  const rhythm = html.match(/<section id="mainline-rhythm"[\s\S]*?<\/section>/)[0];
  checkTask('mainline-rhythm', html.match(/<nav\b[^>]*class="decision-path"[^>]*>[\s\S]*?<\/nav>/)[0]);
  const phases = ['前期','启动＋高潮','前中期','高潮＋分化','中期','分化＋分歧→回流','中后期','分歧→回流＋分歧延续','后期','轮动分歧接回流'];
  assert.equal((rhythm.match(/<li>/g) || []).length, 5);
  const steps = [...rhythm.matchAll(/<li>(.*?)<\/li>/g)].map(m => m[1]);
  assert.match(steps[4], /公认核心跌停或出现深水信号.*清空该线可卖仓位，放弃龙头尾段做 T.*卖清不接回/);
  assert.doesNotMatch(steps.slice(0, 4).join(''), /放弃龙头尾段做 T/);
  assert.deepEqual([...rhythm.matchAll(/<b>([^<]+)<\/b>/g)].map(m => m[1]), phases);
  for (const size of ['wide', 'mobile']) {
    const svg = fs.readFileSync(path.join(root, 'assets/images', 'weekly-1211-' + size + '.svg'), 'utf8');
    const labels = [...svg.matchAll(/<text [^>]+>([^<]+)<\/text>/g)].map(m => m[1]);
    assert.deepEqual(labels.filter(label => phases.includes(label)), phases);
    const exit = labels.findIndex(label => label.startsWith('⑥'));
    assert.deepEqual(labels.slice(exit, exit + 2), ['⑥ 核心跌停或出现深水信号', '清仓，放弃龙头尾段做 T'], size);
    for (const mark of ['龙头一字','龙头爆量断板','标准卖点']) {
      assert.equal(labels.filter(label => label === mark).length, 2, size + ': ' + mark);
    }
    assert.ok(labels.indexOf('标准买点') > 0 && labels.indexOf('标准买点') < labels.findIndex(label => label.startsWith('中主线')));
    assert.ok(labels.indexOf('标准爆量弱转强买点') > labels.findIndex(label => label.startsWith('中主线')));
  }
  assert.equal(count(rhythm,handbook+'#mainline-rhythm'),1);
  assert.equal(count(rhythm,'https://travelstocks.github.io/weekly-monthly-quarterly-yearly-trading-review/2026-12-07_2026-12-11/#theme-cycle'),1);
  for (const text of ['首次放量开板','回封失败不接','爆量断板','不等尾盘','没有二阶段补涨龙','退潮停止接回','龙头抱团为主，题材轮动为辅']) {
    assert.ok(rhythm.includes(text), text);
  }
});
