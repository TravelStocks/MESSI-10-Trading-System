const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
test('both case summaries share one comparison column and point to their respective evidence',()=>{
  const column=html.match(/<tfoot\b[^>]*>[\s\S]*?<td\b[^>]*>([\s\S]*?)<\/td>/)[1];
  const execution=html.match(/<section\b[^>]*\sid="leader-essence"[^>]*>[\s\S]*?(?=<section\b[^>]*\sid="worldview")/)[0];
  for(const id of ['kelai-standard-case','initiative-standard-case']) {
    assert.equal(column.split('href="#'+id+'"').length-1,1,id);
    assert.equal(execution.split(' id="'+id+'"').length-1,1,id);
  }
  const block=html.match(/<aside[^>]*id="initiative-standard-case"[\s\S]*?<\/aside>/)[0];
  assert.ok(block.length<1800,'Full evidence belongs on the case page; keep the handbook summary concise');
  for(const text of ['非龙头核心','新增买入优先龙头','800','7笔','不编造换股盈利'])assert.ok(block.includes(text),text);
  const target='../MESSI-10-Trading-Library/handbook/cases/leader-initiative-2026-12/index.html';
  const base='https://travelstocks.github.io/MESSI-10-Trading-System/';
  const links=[...html.matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>[\s\S]*?<\/a>/g)].filter(([,href])=>{
    const url=new URL(href,base);
    return url.origin+url.pathname.replace(/\/$/,'/index.html')===new URL(target,base).href;
  });
  assert.equal(links.length,1,target);
  assert.ok(block.includes(links[0][0]));
  assert.match(links[0][0],/查看完整对照案例/);
  assert.ok(fs.existsSync(path.resolve(__dirname,'..',target)),target);
  assert.match(html,/assets\/css\/worldview-expanded.css/);
});
