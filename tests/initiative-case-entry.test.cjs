const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
test('leader initiative comparison sits next to the Kelai standard case',()=>{
  const k=html.indexOf('id="kelai-standard-case"'),i=html.indexOf('id="initiative-standard-case"');
  assert.ok(k>0&&i>k&&i-k<2500);
  const block=html.match(/<aside[^>]*id="initiative-standard-case"[\s\S]*?<\/aside>/)[0];
  assert.ok(block.length<1800,'Full evidence belongs on the case page; keep the handbook summary concise');
  for(const text of ['非龙头核心','新增买入优先龙头','800','7笔','不编造换股盈利'])assert.ok(block.includes(text),text);
  assert.equal((html.match(/href="https:\/\/travelstocks.github.io\/MESSI-10-Trading-Library\/handbook\/cases\/leader-initiative-2026-12\/"/g)||[]).length,3);
  assert.match(html,/assets\/css\/worldview-expanded.css/);
});
