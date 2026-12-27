const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');

const root = join(__dirname, '..');
const guideDir = join(root, 'theme-rhythm-guide');
const guideHtml = readFileSync(join(guideDir, 'index.html'), 'utf8');
const guideCss = readFileSync(join(guideDir, 'style.css'), 'utf8');
const guideJs = readFileSync(join(guideDir, 'script.js'), 'utf8');
const mainHtml = readFileSync(join(root, 'index.html'), 'utf8');

test('theme-rhythm-guide core files and all 9 images exist', () => {
  for (const rel of [
    'theme-rhythm-guide/index.html',
    'theme-rhythm-guide/style.css',
    'theme-rhythm-guide/script.js',
    'theme-rhythm-guide/images/01-five-stage-four-role-matrix.png',
    'theme-rhythm-guide/images/02-core-switch-split-vs-divergence.png',
    'theme-rhythm-guide/images/03-divergence-three-survival-rules.png',
    'theme-rhythm-guide/images/04-leader-three-post-divergence-scripts.png',
    'theme-rhythm-guide/images/05-1207-two-risk-signals.png',
    'theme-rhythm-guide/images/06-1207-leader-underwater-lock.png',
    'assets/images/leader-followers-catchup.png',
    'assets/images/crowd-leader-trend-notion.png',
    'assets/images/cycle-stage-strategies.png',
  ]) {
    assert.ok(existsSync(join(root, rel)), `Missing required asset: ${rel}`);
  }
  assert.ok(guideCss.includes('.lightbox'), 'style.css missing lightbox styles');
  assert.ok(guideCss.includes('.v-timeline'), 'style.css missing vertical timeline styles');
  assert.ok(guideJs.includes('diagnoser') || guideJs.includes('diag'), 'script.js missing interactive diagnoser');
  assert.ok(guideJs.includes('applyTierSelection'), 'script.js missing SVG/timeline tier linkage');
  assert.equal((guideHtml.match(/data-tier-card="/g) || []).length, 5, 'Expected 5 tier timeline cards');
  assert.ok(guideHtml.includes('id="tierHideOthers"') && guideHtml.includes('data-tier-group="12d"'));
});

test('theme-rhythm-guide has unique IDs, valid internal/cross-page anchors, and 3 inline SVGs', () => {
  const ids = [...guideHtml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate id detected in theme-rhythm-guide/index.html');
  assert.ok((guideHtml.match(/<svg\b/g) || []).length >= 3, 'Expected at least 3 inline SVGs');

  for (const [, href] of guideHtml.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.includes(href), `Broken internal anchor #${href}`);
  }
  for (const [, src] of guideHtml.matchAll(/<img[^>]+src="([^"]+)"/g)) {
    if (src.startsWith('data:')) continue;
    assert.ok(existsSync(join(guideDir, src)), `Missing image target: ${src}`);
  }
  for (const [, mainAnchor] of guideHtml.matchAll(/href="\.\.\/index\.html#([^"]+)"/g)) {
    assert.ok(mainHtml.includes(`id="${mainAnchor}"`), `Broken cross-page anchor ../index.html#${mainAnchor}`);
  }
});

test('theme-rhythm-guide covers all three sources including December handbook updates', () => {
  const requiredTerms = [
    '中军', '五天及以下', '七天及以上', '大龙头开不开板',
    '强分歧', '中分歧', '弱分歧', '强修复', '中修复', '弱修复',
    '一减三做', '三条保命铁律', '尾盘抢筹', '离别钩', '分时承接趋势线',
    '对流题材', '吸血题材', '双冰', '双高潮', '14:30', '14:40', '全放量',
    '主升看领涨', '总龙退出',
    '龙头一字的时候低吸核心', '核心低吸', '弃子争先', '四屏起步', '当周累计亏损达到 5%',
    '闽发铝业', '传智教育', '立新能源', '百花医药', '大业股份', '襄阳轴承',
    '常山北明', '华胜天成', '拓维信息', '润和软件', '证通电子', '华映科技',
    '格尔软件', '神州信息', '金健米业', '万向德农', '亚盛集团',
    '三房巷', '赤天化', '璐化科技', '风范股份', '津药药业', '九阳股份',
    '航天发展', '合富中国', '华电辽能', '闽东电力', '圣阳股份', '龙版传媒', '华天酒店',
  ];
  for (const term of requiredTerms) {
    assert.ok(guideHtml.includes(term), `Missing essential content term: ${term}`);
  }
});

test('main handbook index.html mounts >=4 links to theme-rhythm-guide within length budget and unique IDs', () => {
  const occurrences = mainHtml.match(/\.\/theme-rhythm-guide\/index\.html/g) || [];
  assert.ok(occurrences.length >= 4, `Expected >=4 entry links in index.html, found ${occurrences.length}`);
  const length = mainHtml.replace(/\r\n/g, '\n').length;
  assert.ok(length < 50500, `index.html length ${length} exceeds 50500 limit`);
  const ids = [...mainHtml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate id detected in index.html');
});
