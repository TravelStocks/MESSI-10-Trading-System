const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
test('current handbook promotes the leader standard case without changing risk policy', () => {
  assert.match(html, /id="kelai-standard-case"/);
  assert.match(html, /克来机电/);
  assert.match(html, /标准案例/);
  assert.match(html, /https:\/\/travelstocks\.github\.io\/MESSI-10-Trading-Library\/handbook\/cases\/kelai-mainline-2026-11\//);
  assert.match(html, /当周单位净值高点回撤达到 5%/);
  assert.match(html, /不做跨题材切换/);
  assert.match(html, /不做被动跟风/);
});
