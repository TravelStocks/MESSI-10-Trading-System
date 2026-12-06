const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/\r\n/g,'\n');
test('weekly execution essence preserves the six modules and distinguishes entry from exit',()=>{
 const match=html.match(/<!-- weekly-execution-essence:start -->[\s\S]*?<!-- weekly-execution-essence:end -->\n/);assert.ok(match);
 const fragment=match[0];
 for(const text of ['weekly-execution-essence','弃子争先','龙头一字的时候低吸核心，龙头开板的时候只能做龙头回封','核心','减仓','承接','四屏','六屏','题材','持续性','T+1'])assert.ok(fragment.includes(text),text);
 assert.match(fragment,/被动修复/);assert.match(fragment,/不追高/);assert.match(fragment,/回封/);
 for(const slug of ['kelai-mainline-2026-11','leader-initiative-2026-12'])assert.ok(fragment.includes(slug));
 const baseline=cp.execFileSync('git',['-c','safe.directory='+root,'show','b7b716cc693d77e653977c66df30bc1936da4189:index.html'],{encoding:'utf8',cwd:root}).replace(/\r\n/g,'\n');
 assert.equal(html.replace(match[0],''),baseline,'existing handbook remains unchanged');
});
