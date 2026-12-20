const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/\r\n/g,'\n');
test('weekly execution essence preserves the six modules and distinguishes entry from exit',()=>{
 const match=html.match(/<!-- weekly-execution-essence:start -->[\s\S]*?<!-- weekly-execution-essence:end -->\n/);assert.ok(match);
 const fragment=match[0];
 for(const text of ['weekly-execution-essence','弃子争先','龙头一字的时候低吸核心，龙头开板的时候只能做龙头回封','核心','减仓','承接','四屏','六屏','题材','持续性','T+1'])assert.ok(fragment.includes(text),text);
 assert.match(fragment,/被动修复/);assert.match(fragment,/不追高/);assert.match(fragment,/回封/);
 for(const slug of ['kelai-mainline-2026-11','leader-initiative-2026-12'])assert.ok(fragment.includes(slug));
 const modules=[...html.matchAll(/<section\b[^>]*class="section-block"[^>]*id="([^"]+)"/g)].map(match=>match[1]);
 assert.deepEqual(modules,['life-strategy-entry','leader-study','leader-essence','worldview','preorder-check','resources'],'the six handbook modules retain their order');
});

test('the premarket map precedes the cycle examples and is reachable from both menus', () => {
  const map = html.indexOf('<section id="mode-map">');
  assert.ok(html.indexOf('class="ban-banner"') < map && map < html.indexOf('id="cycle-guide"'));
  assert.equal((html.match(/href="#mode-map"/g) || []).length, 2);
  assert.ok(html.includes('主线级别与交易模式对照表'));
  assert.ok(html.includes('../MESSI-10-Trading-Library/handbook/assets/js/mode-map.js'));
});

test('mainline rhythm is accessible from both menus and separates reseal, exit and rotation', () => {
  const rhythm = html.match(/<section id="mainline-rhythm"[\s\S]*?<\/section>/)[0];
  assert.equal((html.match(/href="#mainline-rhythm"/g) || []).length, 2);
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
  for (const text of ['首次放量开板','回封失败不接','爆量断板','不等尾盘','没有二阶段补涨龙','退潮停止接回','龙头抱团为主，题材轮动为辅','handbook/index.html#mainline-rhythm','2026-12-07_2026-12-11/#theme-cycle']) {
    assert.ok(rhythm.includes(text), text);
  }
});
