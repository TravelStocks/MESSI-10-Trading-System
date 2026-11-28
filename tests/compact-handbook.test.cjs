const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const routes = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/legacy-routes.json'), 'utf8'));
const migration = JSON.parse(fs.readFileSync(path.join(root, 'docs/library-migration.json'), 'utf8'));

test('homepage keeps the requested pyramid order with six distinct modules', () => {
  const ids = ['life-strategy-entry','leader-study','leader-essence','worldview','preorder-check','resources'];
  const offsets = ids.map(id=>html.indexOf(`id="${id}"`));
  assert.ok(offsets.every((offset,i)=>offset>=0 && (!i || offset>offsets[i-1])));
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.ok(html.length < 40000, 'The home should not expand back into a full archive');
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
  assert.match(html,/当周单位净值高点回撤达到 5%/);
  assert.match(html,/盘前明确定义/);
  assert.match(html,/1–2\s*成/);
  assert.match(html,/更严|严格规则优先/);
  assert.match(html,/累计入金上限/);
  assert.match(html,/非期限任务或收益保证/);
  assert.match(html,/不做跨题材切换/);
  assert.match(html,/不做被动跟风/);
  assert.doesNotMatch(html,/非主模式合计20%|不是周内高点回撤/);
});

test('all ten decision steps and four rhythms are represented', () => {
  const chain=html.match(/<ol class="ten-steps"[\s\S]*?<\/ol>/)[0];
  assert.equal((chain.match(/<li>/g)||[]).length,10);
  for(const step of ['天时','地利','题材','阶段','个股','地位','模式','仓位','买点','卖点']) assert.ok(chain.includes(step));
  for(const rhythm of ['强 → 弱 → 强','强 → 强 → 弱 → 强','强 → 弱 → 弱 → 强','一直不弱']) assert.ok(html.includes(rhythm));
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
  for(const [,url] of html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)) assert.ok(fs.existsSync(path.resolve(root,url)),url);
});
