/* 题材运行节奏底层规律总专题 · 原生交互脚本（无外部依赖）
 * 1. 阅读进度条 + 目录 ScrollSpy + 回到顶部 + 移动端目录自动收起
 * 2. 第 01 章五级题材体量时间线 & SVG 1 可选曲线联动
 * 3. 高清原图灯箱（覆盖全部 9 张体系与手册原图，支持 ESC / 遮罩 / 按钮关闭）
 * 4. 第 08 章全景实战案例库 Tabs + 键盘导航 + 一键展开全部案例对照
 * 5. 第 09 章盘中节奏实战诊断器（四维实时推演 + 快捷实盘场景代入）
 */
(function () {
  'use strict';

  /* =========================================================
   * 1. 阅读进度条、目录 ScrollSpy 与回到顶部
   * ========================================================= */
  var progressEl = document.getElementById('progress');
  var backTopBtn = document.getElementById('backTop');
  var mobileToc = document.querySelector('.mobile-toc');
  var compact = window.matchMedia('(max-width: 860px)');
  var tocCurrent = mobileToc.querySelector('summary small');
  function setTocLayout() {
    mobileToc.open = !compact.matches;
  }
  setTocLayout();
  compact.addEventListener('change', setTocLayout);
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc-link[href^="#"]'));
  var sectionIds = [];
  tocLinks.forEach(function (link) {
    var id = link.getAttribute('href').slice(1);
    if (id && sectionIds.indexOf(id) === -1) sectionIds.push(id);
  });
  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function updateScrollState() {
    var docEl = document.documentElement;
    var scrollTop = window.pageYOffset || docEl.scrollTop || 0;
    var maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    var pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));

    if (progressEl) {
      progressEl.style.width = pct.toFixed(2) + '%';
    }
    if (backTopBtn) {
      backTopBtn.classList.toggle('is-visible', scrollTop > 360);
    }

    if (!sections.length) return;
    var offset = 150;
    var activeId = sections[0].id;
    for (var i = 0; i < sections.length; i++) {
      var rect = sections[i].getBoundingClientRect();
      if (rect.top <= offset) {
        activeId = sections[i].id;
      } else {
        break;
      }
    }
    if (window.innerHeight + scrollTop >= docEl.scrollHeight - 8) {
      activeId = sections[sections.length - 1].id;
    }
    tocLinks.forEach(function (link) {
      var match = link.getAttribute('href') === '#' + activeId;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'location');
        var label = link.lastChild.textContent;
        if (tocCurrent.textContent !== label) tocCurrent.textContent = label;
      } else link.removeAttribute('aria-current');
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateScrollState();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateScrollState, { passive: true });
  updateScrollState();

  if (backTopBtn) {
    backTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (mobileToc) {
    mobileToc.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (link && compact.matches && mobileToc.open) {
        mobileToc.removeAttribute('open');
      }
    });
  }

  /* =========================================================
   * 1.5 第 01 章五级题材体量时间线 & SVG 1 曲线联动
   * ========================================================= */
  var tierPills = Array.prototype.slice.call(document.querySelectorAll('[data-tier-select]'));
  var tierCards = Array.prototype.slice.call(document.querySelectorAll('[data-tier-card]'));
  var svgLegendItems = Array.prototype.slice.call(document.querySelectorAll('#svg1Chart [data-tier-btn]'));
  var svgSeriesGroups = Array.prototype.slice.call(document.querySelectorAll('#svg1Chart [data-tier-group]'));
  var svgStageLabelGroups = Array.prototype.slice.call(document.querySelectorAll('#svg1Chart [data-stage-labels]'));
  var tierHideCheckbox = document.getElementById('tierHideOthers');
  var svgResetBtn = document.getElementById('svg1ResetBtn');
  var selectedTier = 'all';

  function applyTierSelection() {
    var hideOthers = !!(tierHideCheckbox && tierHideCheckbox.checked);
    var isFiltering = selectedTier !== 'all';

    tierPills.forEach(function (pill) {
      var val = pill.getAttribute('data-tier-select');
      var active = val === selectedTier;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    tierCards.forEach(function (card) {
      var key = card.getAttribute('data-tier-card');
      var match = key === selectedTier;
      card.classList.toggle('is-selected', isFiltering && match);
      card.classList.toggle('is-dimmed', isFiltering && !match && !hideOthers);
      card.classList.toggle('is-hidden', isFiltering && !match && hideOthers);
      card.classList.toggle('is-solo', isFiltering && match && hideOthers);
    });

    svgLegendItems.forEach(function (item) {
      var key = item.getAttribute('data-tier-btn');
      var active = isFiltering && key === selectedTier;
      var dim = isFiltering && selectedTier !== '30d' && key !== selectedTier;
      item.classList.toggle('is-active', active);
      item.classList.toggle('is-dimmed', dim);
      item.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    svgSeriesGroups.forEach(function (group) {
      var key = group.getAttribute('data-tier-group');
      var shouldHighlight = !isFiltering || (selectedTier === '30d' ? key === '12d' : key === selectedTier);
      group.classList.toggle('is-dimmed', isFiltering && !shouldHighlight && !hideOthers);
      group.classList.toggle('is-hidden', isFiltering && !shouldHighlight && hideOthers);
    });

    var targetLabelKey = selectedTier === '30d' ? '12d' : selectedTier;
    svgStageLabelGroups.forEach(function (labelGroup) {
      var lKey = labelGroup.getAttribute('data-stage-labels');
      labelGroup.classList.toggle('is-hidden', lKey !== targetLabelKey);
    });

    if (svgResetBtn) {
      svgResetBtn.hidden = !isFiltering;
    }
  }

  function toggleTier(key) {
    if (key === 'all') {
      selectedTier = 'all';
    } else {
      selectedTier = selectedTier === key ? 'all' : key;
    }
    applyTierSelection();
  }

  tierPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      toggleTier(pill.getAttribute('data-tier-select'));
    });
  });

  svgLegendItems.forEach(function (item) {
    item.addEventListener('click', function () {
      toggleTier(item.getAttribute('data-tier-btn'));
    });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleTier(item.getAttribute('data-tier-btn'));
      }
    });
  });

  tierCards.forEach(function (card) {
    var head = card.querySelector('.tier-card-head');
    if (head) {
      head.addEventListener('click', function () {
        toggleTier(card.getAttribute('data-tier-card'));
      });
    }
  });

  if (tierHideCheckbox) {
    tierHideCheckbox.addEventListener('change', applyTierSelection);
  }
  if (svgResetBtn) {
    svgResetBtn.addEventListener('click', function () {
      toggleTier('all');
    });
  }
  applyTierSelection();

  /* =========================================================
   * 2. 高清原图灯箱（全部 9 张原图）
   * ========================================================= */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxTitle = document.getElementById('lightboxTitle');
  var lightboxDesc = document.getElementById('lightboxDesc');
  var lightboxRaw = document.getElementById('lightboxRaw');
  var lightboxClose = document.getElementById('lightboxClose');
  var lastTrigger = null;

  function openLightbox(trigger) {
    if (!lightbox || !lightboxImg) return;
    var img = trigger.querySelector('img');
    var figure = trigger.closest('.guide-figure');
    var headEl = figure ? figure.querySelector('.fig-head') : null;
    var guideEl = figure ? figure.querySelector('.fig-guide') : null;
    var src = trigger.getAttribute('href') || (img ? img.getAttribute('src') : '');
    if (!src) return;

    lastTrigger = trigger;
    lightboxImg.setAttribute('src', src);
    lightboxImg.setAttribute('alt', img ? (img.getAttribute('alt') || '') : '');
    if (lightboxTitle) {
      lightboxTitle.textContent = headEl ? headEl.textContent.trim() : '原图高清预览';
    }
    if (lightboxDesc) {
      lightboxDesc.textContent = guideEl
        ? guideEl.textContent.trim()
        : (img ? (img.getAttribute('alt') || '') : '');
    }
    if (lightboxRaw) {
      lightboxRaw.setAttribute('href', src);
    }

    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  var zoomLinks = Array.prototype.slice.call(document.querySelectorAll('.guide-figure .figure-zoom'));
  zoomLinks.forEach(function (trigger) {
    trigger.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      openLightbox(trigger);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });

  /* =========================================================
   * 3. 第 08 章「全景实战案例库」Tabs + 展开全部对照
   * ========================================================= */
  var caseLibrary = document.getElementById('caseLibrary');
  var expandBtn = document.getElementById('expandAllCases');
  var caseTabs = caseLibrary
    ? Array.prototype.slice.call(caseLibrary.querySelectorAll('.case-tab[role="tab"]'))
    : [];
  var casePanels = caseLibrary
    ? Array.prototype.slice.call(caseLibrary.querySelectorAll('.case-panel[role="tabpanel"]'))
    : [];
  var activeTabIndex = 0;
  var allExpanded = false;

  function applyTabState() {
    if (!caseLibrary) return;
    caseLibrary.classList.toggle('is-expanded', allExpanded);
    if (expandBtn) {
      expandBtn.setAttribute('aria-pressed', allExpanded ? 'true' : 'false');
      expandBtn.textContent = allExpanded ? '收起为单标签浏览' : '展开全部案例对照';
    }
    caseTabs.forEach(function (tab, idx) {
      var selected = !allExpanded && idx === activeTabIndex;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.setAttribute('tabindex', (allExpanded || idx === activeTabIndex) ? '0' : '-1');
    });
    casePanels.forEach(function (panel, idx) {
      if (allExpanded || idx === activeTabIndex) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
    });
  }

  // 引用案例时先显露对应面板，保留原有标签、键盘切换与展开对照。
  function revealCase() {
    var target = document.getElementById(window.location.hash.slice(1));
    if (!target || !caseLibrary.contains(target)) return;
    var idx = casePanels.indexOf(target.closest('.case-panel'));
    if (idx < 0) idx = caseTabs.indexOf(target);
    if (idx < 0) return;
    activeTabIndex = idx;
    allExpanded = false;
    applyTabState();
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  window.addEventListener('hashchange', revealCase);
  revealCase();

  function selectCase(idx) {
    activeTabIndex = idx;
    allExpanded = false;
    applyTabState();
    var current = document.getElementById(window.location.hash.slice(1));
    if (current && caseLibrary.contains(current) && current !== caseLibrary) {
      history.replaceState(null, '', '#' + casePanels[idx].id);
    }
  }

  caseTabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () {
      selectCase(idx);
    });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % caseTabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + caseTabs.length) % caseTabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = caseTabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        selectCase(next);
        caseTabs[next].focus();
      }
    });
  });

  if (expandBtn) {
    expandBtn.addEventListener('click', function () {
      allExpanded = !allExpanded;
      applyTabState();
    });
  }

  /* =========================================================
   * 4. 第 09 章「盘中节奏实战诊断器」
   * ========================================================= */
  var diagForm = document.getElementById('diagForm');
  var diagPosition = document.getElementById('diagPosition');
  var diagPosTitle = document.getElementById('diagPosTitle');
  var diagPosDesc = document.getElementById('diagPosDesc');
  var diagRoles = document.getElementById('diagRoles');
  var diagRedlines = document.getElementById('diagRedlines');
  var diagFlowNote = document.getElementById('diagFlowNote');
  var diagReset = document.getElementById('diagReset');
  var presetBtns = Array.prototype.slice.call(document.querySelectorAll('[data-preset]'));

  var PRESETS = {
    huawei1207: { weather: 'chaos', stage: 'main_late', leader: 'underwater_lock', reflow: 'weak_or_outflow' },
    mainSplit: { weather: 'strong', stage: 'main_early', leader: 'locked', reflow: 'mid_reflow' },
    chaosTail: { weather: 'chaos', stage: 'main_early', leader: 'reopen_strong', reflow: 'tail_1430' },
    quantumTrap: { weather: 'ebb', stage: 'small', leader: 'locked', reflow: 'weak_or_outflow' }
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getFormState() {
    var data = { weather: 'chaos', stage: 'main_late', leader: 'underwater_lock', reflow: 'weak_or_outflow' };
    if (!diagForm) return data;
    ['weather', 'stage', 'leader', 'reflow'].forEach(function (name) {
      var checked = diagForm.querySelector('input[name="' + name + '"]:checked');
      if (checked) data[name] = checked.value;
    });
    return data;
  }

  function computeDiagnosis(state) {
    var w = state.weather;   // strong | chaos | ebb
    var s = state.stage;     // small | main_early | main_late
    var l = state.leader;    // locked | reopen_strong | underwater_lock | broken
    var r = state.reflow;    // strong_reflow | mid_reflow | weak_or_outflow | tail_1430

    var tone = 'normal';     // normal (green) | caution (amber) | defense (red)
    var posTitle = '';
    var posDesc = '';
    var roles = [];
    var redlines = [];
    var flowNote = '';

    var weatherBudget = '';
    if (w === 'strong') {
      weatherBudget = '【主升强天时预算】天时好快进慢出：模式条件完备时总仓上限可推至 100%（单票 60%–80%）；若处于异动期或中小题材后段需主动降档锁利。电脑盯盘才允许 >40%，手机盯盘强制 ≤40%。';
    } else if (w === 'chaos') {
      weatherBudget = '【混沌震荡期预算】按弱天时预算管理：总仓上限 70%–80%（单票 30%–40%）且取更低上限；分歧水下买核心、冲高断线兑现，绝不追高一致；手机盯盘总仓 ≤40%。';
    } else {
      weatherBudget = '【退潮弱天时死命令】天时不好慢进快出：总仓绝对 ≤2 成（0–20% 防守空仓）！退潮期严禁追高同题材消息发酵，触及坏剧本 Plan D 立刻清仓；退潮第 3 天全市场跌停未收敛至 10 家以内前绝不重仓抄底。';
    }
    redlines.push(weatherBudget);

    /* ---- 情景 1：龙头破位走弱或跌停负反馈（最高优先级防守） ---- */
    if (l === 'broken') {
      tone = 'defense';
      posTitle = '剧本三【防守】触发 · 龙头破位负反馈 / 退潮保命期（Plan D）';
      posDesc = '空间龙头已出现破位走弱或跌停负反馈，上升期吃肉已切换为退潮期保命！无论题材前期体量多大，此刻一律停止进攻幻想，执行无条件防守与破位退出预案，绝不接飞刀、绝不为摊低成本补仓。';
      roles = [
        { name: '空间龙头', badge: '破位清仓 · 禁接飞刀', tagClass: 'tag-red', cardClass: 'is-avoid',
          text: '触发剧本三与坏剧本 Plan D：持仓按既定失效动作无条件清仓止损；未持仓绝不抄底接飞刀（首次调整到位前也不构成战法 7 反抽买点）。' },
        { name: '容量中军', badge: '反抽离场 · 防补跌', tagClass: 'tag-red', cardClass: 'is-avoid',
          text: '龙头倒下后中军极易出现巨额补跌流出，任何盘中弱修复冲高都是离场卖点，严禁死扛。' },
        { name: '弹性先锋（20cm）', badge: '高贝塔重灾区 · 远离', tagClass: 'tag-red', cardClass: 'is-avoid',
          text: '退潮破位阶段 20cm 弹性票亏钱效应最剧烈，坚决空仓回避，不博盘中脉冲。' },
        { name: '高低切与补涨', badge: '泥沙俱下 · 极端退潮不做', tagClass: 'tag-red', cardClass: 'is-avoid',
          text: '遵循新旧切换铁律第 4 条与老带新铁律：总龙退出，补涨也退出；极端退潮期不做补涨，等退潮基本结束再看新周期。' }
      ];
      redlines.push('【零摊本铁律】为摊低成本追加次数必须为 0！价格下跌与不甘心不是加仓理由。');
      if (r === 'tail_1430') {
        redlines.push('【尾盘反核禁令】龙头已破位走弱，严禁机械套用 14:30 尾盘反核，警惕尾盘无量「离别钩」次日继续深水核按钮！');
      } else {
        redlines.push('【弱修复卖点铁律】强分歧/破位后若次日出现弱修复冲高回落，盘中冲高点必是卖出逃命点，绝非追买点。');
      }
      flowNote = '退潮看三天：重点盯全市场跌停家数何时收敛至 10 家以内，以及是否出现连续两天高强度且扛过 D3 分歧 + D4 强回流的新主线，在此之前空仓等待。';
      return { tone: tone, posTitle: posTitle, posDesc: posDesc, roles: roles, redlines: redlines, flowNote: flowNote };
    }

    /* ---- 情景 2：5天及以下中小题材（公理 02：只做龙头不做核心） ---- */
    if (s === 'small') {
      var isQuantumTrap = (l === 'locked' && (r === 'weak_or_outflow' || w === 'ebb'));
      tone = isQuantumTrap ? 'defense' : (w === 'ebb' ? 'defense' : 'caution');

      if (isQuantumTrap) {
        posTitle = '中小题材高危排雷态 · 龙头缩量锁死 + 后排断层（12-07 量子排雷模型）';
        posDesc = '高度吻合 2026-12-07 量子科技（格尔软件）排雷样本：5 天内中小题材 + 龙头缩量一字未换手 + 后排与容量弱修复/掉队！下一板必爆量接受检验且无后排回流保护，若叠加沪市监管或异动空间锁死，必须彻底放弃！';
      } else {
        posTitle = '5 天及以下中小题材 · 严守「体量定角色律：只看龙头、不做核心」';
        posDesc = '中小题材生命周期仅 3–5 天（如 3 天小题材 D3 大分歧即结束；5 天中题材闽发铝业 D5 穿 5 板回流后 D6 爆量断板结束），内部容量与时间不足以支撑跟风核心反复回流，除龙头外一律排除。';
      }

      roles = [
        {
          name: '空间龙头',
          badge: isQuantumTrap ? '双锁死排雷 · 彻底放弃' : (l === 'reopen_strong' ? '仅看分歧换手回封' : '严控高度与异动空间'),
          tagClass: isQuantumTrap ? 'tag-red' : 'tag-amber',
          cardClass: isQuantumTrap ? 'is-avoid' : 'is-watch',
          text: isQuantumTrap
            ? '龙头极缩量一字未换手 + 后排断层无力（若再叠近 5 板监管与仅剩 ~11% 异动空间），开板即高危，彻底放弃零试错！'
            : (l === 'reopen_strong'
              ? '唯一可观察标的：仅在五板及之前完成良性换手承接回封、且次日溢价概率 ≥70% 时轻仓参与；警惕 D5/D6 爆量断板题材直接结束。'
              : (l === 'underwater_lock'
                ? '中小题材无大主线二周期基因，龙头断板横盘容错率极低，次日若不迅速修复极易补跌，持仓逢高兑现为主。'
                : '龙头未开板处于分化阶段，不排后期缩量一字板，防次日直接接大分歧核按钮。'))
        },
        { name: '容量中军', badge: '公理 02 禁区 · 不做', tagClass: 'tag-red', cardClass: 'is-avoid',
          text: '五天及以下中小题材绝不做容量票（如量子线电科网安爆量 10 倍走弱），中军仅作观察板块冷暖的锚，不作为开仓标的。' },
        { name: '弹性先锋（20cm）', badge: '公理 02 禁区 · 不做', tagClass: 'tag-red', cardClass: 'is-avoid',
          text: '中小题材 20cm 缺乏持续回流接力，冲高极易当日大面回落，持仓趁拉升出局，空仓不碰。' },
        { name: '高低切与补涨', badge: '无补涨周期 · 远离', tagClass: 'tag-red', cardClass: 'is-avoid',
          text: '3–5 天题材连主升都紧凑短暂，不存在有效补涨梯队，后排首板/二板跟风一律远离。' }
      ];

      redlines.push('【体量定角色铁律】五天及以下的中题材只能做龙头；七天及以上的大题材才可以考虑做核心——绝不为买不到龙头而退求其次买中小题材跟风！');
      if (w === 'ebb' && r === 'tail_1430') {
        redlines.push('【退潮反核红牌】当前处于退潮弱天时，严禁在 14:30 尾盘反核中小题材！');
      } else {
        redlines.push('【四板前板块效应校验】若龙头走到第 4 板仍未带动板块进入当日强度前三，按风范股份反例直接排除。');
      }
      flowNote = '演进预判：3 天小题材 D3 大分歧后 D4 无回流结束；5 天中题材穿过 5 板高度后 D6 大分歧爆量断板基本结束，快进快出不恋战。';
      return { tone: tone, posTitle: posTitle, posDesc: posDesc, roles: roles, redlines: redlines, flowNote: flowNote };
    }

    /* ---- 情景 3：7天+大主线前期（启动 - 分化 - 首次分歧） ---- */
    if (s === 'main_early') {
      if (w === 'ebb') tone = 'defense';
      else if (l === 'reopen_strong' || r === 'weak_or_outflow') tone = 'caution';
      else tone = 'normal';

      if (l === 'locked') {
        posTitle = '7天+大主线前期 · 唯一开关 =【分化日】（龙头不开板顶高度）';
        posDesc = '大龙头一字或秒板未开板，板块处于标准「分化（弱分歧）」节点：前排继续聚焦加强、后排开始掉队。核心口诀是「前排是买点、后排是卖点，水下核心聚焦低吸」，同时提前提防次日接大分歧。';
        roles = [
          { name: '空间龙头', badge: '不开板继续顶高度', tagClass: '', cardClass: '',
            text: '先手持筹纹丝不动；接力视角 B 仅在分化日可排同题材最强前二或借一字助攻打前排换手板（常规主升仍守不排缩量一字底线）。' },
          { name: '容量中军', badge: '爆量换手 · 重置成本', tagClass: '', cardClass: '',
            text: '观察 500 亿+大中军是否红盘强承接或上板定锚；直接分化日可围绕主板前排核心/容量核心水下回踩成本线低吸。' },
          { name: '弹性先锋（20cm）', badge: '回踩承接 · 聚焦低吸', tagClass: '', cardClass: '',
            text: '细化分流：若板块高潮次日走出「续强」，优先低吸 20cm 弹性前排核心的分歧回踩窗口（如润和 +12%~+13% 承接位）。' },
          { name: '高低切与补涨', badge: '去弱留强 · 后排卖点', tagClass: 'tag-amber', cardClass: 'is-watch',
            text: '次前排与后排跟风开始掉队，拉升果断去弱留强出局，绝不追高跟风补涨，防次日卡位与大分歧。' }
        ];
      } else if (l === 'reopen_strong') {
        posTitle = '7天+大主线前期 · 唯一开关 =【首次分歧日】（龙头开板爆量检验）';
        posDesc = '大龙头自己开板爆量，唯一开关正式切换至「分歧」！一字之差操作天上地下：后排全面拉闸，必须死守分歧日三条保命铁律；进攻端仅保留龙头强承接回封（或非退潮 14:30 核心尾盘先手）一条窄门。';
        roles = [
          { name: '空间龙头', badge: '开板爆量 · 回封确认', tagClass: '', cardClass: '',
            text: '大主线第一次分歧看龙头开板承接：强承接回封时可打回封板（第二次大概率有溢价；全放量节点只打回封板；同身位仍在 PK 则等次日五板确认）。' },
          { name: '容量中军', badge: '冲高减仓 · 锁利润垫', tagClass: 'tag-amber', cardClass: 'is-watch',
            text: '执行保命铁律三：前排与中军趁盘中冲高先减仓把利润垫锁进兜里，等龙头换手完毕重新表态后再定去留。' },
          { name: '弹性先锋（20cm）', badge: '拉升出局 · 绝不追高', tagClass: 'tag-amber', cardClass: 'is-watch',
            text: '分歧日弹性票波动放大，盘中拉升波段结束后（跌破分时承接趋势线）兑现锁利，严禁在分歧日追高 20cm。' },
          { name: '高低切与补涨', badge: '中位回避 · 后排全出', tagClass: 'tag-red', cardClass: 'is-avoid',
            text: '死守铁律一与铁律二：①坚决回避中位股（两头挨打）；②后排拉升全是出局点，跑慢一步就是一碗大面！' }
        ];
      } else {
        /* underwater_lock in main_early */
        posTitle = '7天+大主线分歧延续 · 龙头断板横盘换手检验';
        posDesc = '龙头经历爆量断板后高位横盘承接，板块处于分歧延续待回流验证节点（对照 B 延迟回流类型 04/05 与十月主模型 3）。需重点核验中军是否稳住以及次日能否走出缩量转强或板块强回流。';
        roles = [
          { name: '空间龙头', badge: '有龙头只做龙头', tagClass: '', cardClass: '',
            text: '分歧延续阶段「有龙头只做龙头」，观察水下缩量承接与五日线支撑；若走强→弱→弱→强路径，须核昨日爆量弱转强+次日缩量转强。' },
          { name: '容量中军', badge: '观察定锚承接', tagClass: 'tag-blue', cardClass: 'is-watch',
            text: '盯紧中军是否止跌站回分时均价线；若中军与多层级核心同步深水无修复，警惕内部吹哨信号（如三房巷反例）。' },
          { name: '弹性先锋（20cm）', badge: '暂缓或仅尾盘核心', tagClass: 'tag-amber', cardClass: 'is-watch',
            text: '盘中不做追涨；仅在非退潮且连续分歧满两天时，于 14:30 后审视最前排核心尾盘承接。' },
          { name: '高低切与补涨', badge: '远离中后排', tagClass: 'tag-red', cardClass: 'is-avoid',
            text: '分歧延续期中后排极易补跌，严禁提前猜底做后排跟风。' }
        ];
      }

      /* 叠加维度 04 回流与尾盘修正 */
      if (r === 'strong_reflow') {
        redlines.push('【强回流确认主线】前排反包上板 + 后排跟封 ≥5 家 + 中军红盘表态，非单点脉冲！提高题材级别预期；注意「强修复后面通常接分化」，次日勿追高后排。');
      } else if (r === 'mid_reflow') {
        redlines.push('【中回流聚焦前排】后排上板 3–5 家、极个别后排仍深水，资金仍围绕核心前排强承接运作，仓位严禁分散到次前排。');
      } else if (r === 'weak_or_outflow') {
        redlines.push('【弱修复盘中必卖铁律】核心冲高易回落（或前排板而后排全回落），盘中冲高点一定是经典卖点！等拉升结束跌破分时承接趋势线兑现，仅非退潮尾盘可审视前排核心买点。');
      } else if (r === 'tail_1430') {
        if (w === 'ebb') {
          redlines.push('【退潮期禁用 14:30 尾盘反核！】当前勾选了退潮弱天时，退潮极易走出三冰、四冰连续核按钮，严禁套用混沌期尾盘反核！');
        } else {
          redlines.push('【14:30 反核 vs 14:40 抢筹红线】非退潮连续分歧 ≥2 天可在 14:30 后低吸最前排核心博次日修复；但若 14:40 出现集体放量抢尾盘则停止追买（尾盘抢多少次日预期低开多少），同时绝对避开尾盘无量不带板块的「离别钩」！');
        }
      }

      redlines.push('【量能与窗口纪律】首波主升须在五板及之前完成必要放量；已有 3 个起量/半放量板警惕五六板不给机会；买点窗口绝不跨模式借用。');
      flowNote = '节奏传导链：高潮 → 分化（龙头未开板） → 首次大分歧（龙头开板爆量） → 回流验证（强回流提预期进入二周期 / 弱修复冲高兑现）。同时对比外部是否有连续两天高强度新题材卡位。';
      return { tone: tone, posTitle: posTitle, posDesc: posDesc, roles: roles, redlines: redlines, flowNote: flowNote };
    }

    /* ---- 情景 4：7天+大主线后半程异动期（一减三做 + 老带新/绕异动） ---- */
    tone = (w === 'ebb') ? 'defense' : (r === 'strong_reflow' && w === 'strong' ? 'normal' : 'caution');

    if (r === 'strong_reflow' && (l === 'locked' || l === 'reopen_strong')) {
      posTitle = '大主线后半程超预期强回流 · 12天大主线二周期 / 老带新共振检验';
      posDesc = '对应 12 天大主线（如机器人大业/襄阳 D9–D10）或超大题材二波节点：经历 D8 高位绕异动与分歧后走出「前排反包 + 后排跟封 ≥5 + 中军红盘」的超预期强回流！有强回流即提高题材预期，但高位异动红线依然必须无条件尊重。';
    } else {
      posTitle = '大主线后半程异动期 · 尊重两大风险信号 × 执行「一减三做」';
      posDesc = '题材已运行至七八天以上的后半程异动压制区（逼近 10日100% / 30日200% 红线 + 容量中军巨量换手流出）。核心铁律：「高位加速票绝不追高，老筹码趁冲高分批减仓；做核心不如做龙头安全」。';
    }

    roles = [
      {
        name: '空间龙头',
        badge: l === 'underwater_lock' ? '唯一首选 · 水下缩量低吸' : '严守异动红线 / 二波尾盘确认',
        tagClass: '',
        cardClass: '',
        text: l === 'underwater_lock'
          ? '思路一（如 12-07 常山北明）：爆量断板后高位横盘水下缩量锁筹，只看盘中分歧回踩水下低点缩量承接低吸/做 T，绝不追高，触近异动红线（剩 7%–9%）全清！'
          : '若距异动仅剩个位数空间，严禁追高硬顶；若首波断板回撤 ≤12% 且异动空间允许，仅在尾盘最后 3 分钟确认突破前高且当日 ≥+5% 时按战法 6 总龙二波执行（错过不追）。'
      },
      {
        name: '容量中军',
        badge: r === 'weak_or_outflow' ? '一减 · 趁冲高分批减仓' : '整体降权 · 锚定观察',
        tagClass: r === 'weak_or_outflow' ? 'tag-red' : 'tag-amber',
        cardClass: r === 'weak_or_outflow' ? 'is-avoid' : 'is-watch',
        text: '后半程容量中军普遍贴近异动且易现百亿巨量净流出（如华胜 126.5 亿流出 20 亿+）：手持老筹码趁冲高断线分批减仓，整体降权中军，不新开接力。'
      },
      {
        name: '弹性先锋（20cm）',
        badge: '空间受制 · 隔日轮动表态',
        tagClass: 'tag-amber',
        cardClass: 'is-watch',
        text: '高位空间不足不追高；严守 12-07 核心轮动规律：昨日已强表态的核心今日坚决回避，只看昨日未表态且仍有异动空间与地位核心的水下缩量承接。'
      },
      {
        name: '高低切与补涨',
        badge: '三做思路二/三 · 龙头稳盘前提',
        tagClass: 'tag-blue',
        cardClass: 'is-watch',
        text: '仅在空间总龙稳盘前提下：①选距异动有空间标的看「竞价转强」高低切；②或看低位唯一三板补涨（战法 5 二进三确认、四板兑现）及深市有空间换手加封。总龙退出，补涨立刻退出！'
      }
    ];

    if (r === 'tail_1430') {
      if (w === 'ebb') {
        redlines.push('【退潮禁令】退潮弱天时严禁在后半程做 14:30 尾盘反核，触及 Plan D 破位立即清仓！');
      } else {
        redlines.push('【后半程尾盘博弈约束】14:30 后仅限距异动仍有安全垫的总龙水下锁筹或昨日未表态核心；一旦 14:40 出现共识抢筹立刻放弃，严防高位离别钩（高度越高杀伤越大）。');
      }
    } else {
      redlines.push('【异动与 Plan D 清仓线】每日盘前必更异动剩余空间台账（如剩 7%–9% 触近必跑）；一旦大盘续跌 + 板块不回流 + 龙头破位走弱，无条件执行 Plan D 清仓。');
    }
    redlines.push('【分时卖点铁律】减仓与止盈绝不在分时拉升上升途过早卖出（铭记证通电子 +2% 早卖教训），等拉升结束向下跌破分时承接趋势线再兑现；板块效应结束后的总龙独自穿越坚决不做。');

    flowNote = '后半程推演：若总龙稳住 + 低位补涨成梯队并走出强回流，则按 12 天二周期 / 30 天老带新延伸跟踪；若多层级核心同步深水吹哨或被连续两天高强度新题材卡位吸血，则果断收兵切入防守。';
    return { tone: tone, posTitle: posTitle, posDesc: posDesc, roles: roles, redlines: redlines, flowNote: flowNote };
  }

  function renderDiagnosis() {
    if (!diagForm || !diagPosition || !diagRoles || !diagRedlines) return;
    var result = computeDiagnosis(getFormState());

    diagPosition.classList.remove('is-caution', 'is-defense');
    if (result.tone === 'caution') diagPosition.classList.add('is-caution');
    else if (result.tone === 'defense') diagPosition.classList.add('is-defense');

    if (diagPosTitle) diagPosTitle.textContent = result.posTitle;
    if (diagPosDesc) diagPosDesc.textContent = result.posDesc;

    diagRoles.innerHTML = result.roles.map(function (role) {
      var cls = 'diag-role' + (role.cardClass ? ' ' + role.cardClass : '');
      var tCls = 'tag' + (role.tagClass ? ' ' + role.tagClass : '');
      return (
        '<article class="' + cls + '">' +
          '<h4><span>' + escapeHtml(role.name) + '</span><span class="' + tCls + '">' + escapeHtml(role.badge) + '</span></h4>' +
          '<p>' + escapeHtml(role.text) + '</p>' +
        '</article>'
      );
    }).join('');

    diagRedlines.innerHTML =
      '<h4>【必须严守的红线与仓位纪律】</h4>' +
      '<ul>' +
      result.redlines.map(function (line) {
        return '<li>' + escapeHtml(line) + '</li>';
      }).join('') +
      '</ul>';

    if (diagFlowNote) {
      diagFlowNote.innerHTML = '<b>下一节点传导预判：</b>' + escapeHtml(result.flowNote);
    }
  }

  function applyPreset(presetKey) {
    var preset = PRESETS[presetKey];
    if (!preset || !diagForm) return;
    Object.keys(preset).forEach(function (name) {
      var input = diagForm.querySelector('input[name="' + name + '"][value="' + preset[name] + '"]');
      if (input) input.checked = true;
    });
    renderDiagnosis();
  }

  if (diagForm) {
    diagForm.addEventListener('change', renderDiagnosis);
    renderDiagnosis();
  }
  presetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyPreset(btn.getAttribute('data-preset'));
    });
  });
  if (diagReset) {
    diagReset.addEventListener('click', function () {
      applyPreset('huawei1207');
    });
  }
})();
