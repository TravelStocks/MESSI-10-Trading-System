(function () {
  "use strict";

  var STORAGE_KEY = "messi10_life_strategy_gate_v1";
  var ITEM_IDS = ["01", "02", "03", "04", "05", "06", "07"];
  var STEP2_IDS = ["s2-month", "s2-dd", "s2-high"];

  function isPlainObject(val) {
    return Boolean(val) && typeof val === "object" && !Array.isArray(val);
  }

  function loadState() {
    var fallback = { items: {}, notes: {}, step2: {} };
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!isPlainObject(parsed)) return fallback;
      return {
        items: isPlainObject(parsed.items) ? parsed.items : {},
        notes: isPlainObject(parsed.notes) ? parsed.notes : {},
        step2: isPlainObject(parsed.step2) ? parsed.step2 : {}
      };
    } catch (e) {
      return fallback;
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // 隐私模式或存储受限时静默降级，不阻断页面交互
    }
  }

  function initGateChecklist() {
    var state = loadState();
    var itemNodes = document.querySelectorAll(".gate-item[data-id]");
    if (!itemNodes.length) return;
    var countPassEl = document.getElementById("gate-pass-count");
    var countDeferEl = document.getElementById("gate-defer-count");
    var countPendingEl = document.getElementById("gate-pending-count");
    var topbarCountEl = document.getElementById("topbar-gate-count");
    var progressFillEl = document.getElementById("gate-progress-fill");
    var verdictEl = document.getElementById("gate-verdict");
    var resetBtn = document.getElementById("gate-reset-btn");
    var copyBtn = document.getElementById("gate-copy-btn");
    var toastEl = document.getElementById("gate-copy-toast");

    function render() {
      var passCount = 0;
      var deferCount = 0;
      var pendingCount = 0;
      var coreSixPass = true;

      itemNodes.forEach(function (node) {
        var id = node.getAttribute("data-id");
        var cur = state.items[id] || "pending";
        if (cur === "pass") passCount += 1;
        else if (cur === "defer") deferCount += 1;
        else pendingCount += 1;

        if (id !== "07" && cur !== "pass") {
          coreSixPass = false;
        }

        var buttons = node.querySelectorAll(".state-btn[data-state]");
        buttons.forEach(function (btn) {
          var isMatch = btn.getAttribute("data-state") === cur;
          btn.classList.toggle("is-active", isMatch);
          btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
        });

        var input = node.querySelector(".gate-note-input");
        if (input && input.value !== (state.notes[id] || "")) {
          input.value = state.notes[id] || "";
        }
      });

      if (countPassEl) countPassEl.textContent = passCount + " / 7";
      if (countDeferEl) countDeferEl.textContent = String(deferCount);
      if (countPendingEl) countPendingEl.textContent = String(pendingCount);
      if (topbarCountEl) topbarCountEl.textContent = passCount + "/7";
      if (progressFillEl) {
        progressFillEl.style.width = Math.round((passCount / 7) * 100) + "%";
      }

      if (verdictEl) {
        verdictEl.classList.remove("is-ready", "is-blocked");
        if (deferCount > 0) {
          verdictEl.classList.add("is-blocked");
          verdictEl.textContent = "结论：存在 " + deferCount + " 项需顺延复核，暂不放大资金，继续维持验证仓并记录待补证据（本地勾选不替代真实交割单）。";
        } else if (passCount === 7) {
          verdictEl.classList.add("is-ready");
          verdictEl.textContent = "结论：01–07 本地进度已全部标为达标；页面标记仅作自查备忘，仍须以券商交割单、单位净值与盘前预案原始记录核实后，再决定启动首笔 5 万元。";
        } else if (coreSixPass && (state.items["07"] || "pending") !== "pass") {
          verdictEl.textContent = "结论：01–06 本地进度已标齐，待 07 项确认市场由大退潮转暖并核对真实交割单后，再决定首笔 5 万元入金。";
        } else {
          verdictEl.textContent = "结论：当前处于验证仓待核验阶段（" + passCount + " / 7），需待 01–07 项全部拿出客观实盘证据后再决定是否启动首笔 5 万元。";
        }
      }

      // 第二笔 5 万元复核状态（严禁在首笔 01–07 未全部达标时提示符合入金条件）
      var s2Done = 0;
      STEP2_IDS.forEach(function (sid) {
        var cb = document.getElementById(sid);
        if (cb) {
          cb.checked = Boolean(state.step2[sid]);
          if (cb.checked) s2Done += 1;
        }
      });
      var step2Result = document.getElementById("step2-result");
      if (step2Result) {
        var step2Eligible = (passCount === 7 && s2Done === 3);
        step2Result.classList.toggle("is-ready", step2Eligible);
        if (passCount < 7) {
          step2Result.textContent = "待核验：首笔 5 万元对应的 01–07 项尚未全部标为达标（当前 " + passCount + " / 7），第二笔复核进度（" + s2Done + " / 3）不构成补仓条件；页面勾选仅作备忘，不能替代实盘证据。";
        } else if (step2Eligible) {
          step2Result.textContent = "待复核：首笔 01–07 与第二笔 3 / 3 均已在本地标齐；页面勾选不等于实盘证据，请核对满月真实交割单、最大回撤 ≤ 8% 与剔除入金净值新高后再决定补足余下 5 万元。";
        } else {
          step2Result.textContent = "第二笔复核进度：" + s2Done + " / 3；未齐前保持首笔 5 万元规模，绝不强行补仓（勾选仅作备忘，非实盘证据）。";
        }
      }
    }

    itemNodes.forEach(function (node) {
      var id = node.getAttribute("data-id");
      node.querySelectorAll(".state-btn[data-state]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.items[id] = btn.getAttribute("data-state");
          saveState(state);
          render();
        });
      });

      var input = node.querySelector(".gate-note-input");
      if (input) {
        input.addEventListener("input", function () {
          state.notes[id] = input.value;
          saveState(state);
        });
      }
    });

    STEP2_IDS.forEach(function (sid) {
      var cb = document.getElementById(sid);
      if (cb) {
        cb.addEventListener("change", function () {
          state.step2[sid] = cb.checked;
          saveState(state);
          render();
        });
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (!window.confirm("确认清空本机保存的七项核验状态、备注与第二笔 5 万复核勾选？")) {
          return;
        }
        state = { items: {}, notes: {}, step2: {} };
        saveState(state);
        render();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var labelMap = { pass: "达标", defer: "顺延", pending: "待核验" };
        var lines = ["【30岁人生交易战略 · 验证仓晋级核验摘要】"];
        ITEM_IDS.forEach(function (id) {
          var node = document.querySelector('.gate-item[data-id="' + id + '"]');
          var title = node ? node.getAttribute("data-title") : id;
          var st = labelMap[state.items[id] || "pending"];
          var note = (state.notes[id] || "").trim();
          lines.push(id + " " + title + "：" + st + (note ? "（" + note + "）" : ""));
        });
        var summaryText = lines.join("\n");
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summaryText).then(function () {
            if (toastEl) {
              toastEl.textContent = "已复制核验摘要到剪贴板";
              window.setTimeout(function () {
                toastEl.textContent = "";
              }, 2600);
            }
          }).catch(function () {
            window.prompt("复制以下核验摘要：", summaryText);
          });
        } else {
          window.prompt("复制以下核验摘要：", summaryText);
        }
      });
    }

    window.addEventListener("storage", function (event) {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      state = loadState();
      render();
    });
    window.addEventListener("pageshow", function () {
      state = loadState();
      render();
    });
    render();
  }

  function initScrollSpy() {
    var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".toc-nav a, .mobile-toc-list a"));
    var mobileToc = document.getElementById("mobile-toc");
    var mobileCurrent = document.getElementById("mobile-toc-current");

    if (!sections.length || !navLinks.length) return;

    function setActive(id) {
      var activeLabel = "";
      navLinks.forEach(function (link) {
        var matched = link.getAttribute("href") === "#" + id;
        if (matched) {
          link.setAttribute("aria-current", "location");
          if (!activeLabel) activeLabel = link.textContent.trim();
        } else {
          link.removeAttribute("aria-current");
        }
      });
      if (mobileCurrent && activeLabel) {
        mobileCurrent.textContent = "当前：" + activeLabel;
      }
    }

    // Long chapters can span many screens; track headings, not intersection ratios.
    var queued = false;
    function syncPosition() {
      queued = false;
      var offset = window.innerWidth <= 1024 ? 130 : 90;
      var current = sections[0].id;
      sections.forEach(function (sec) {
        if (sec.getBoundingClientRect().top <= offset) current = sec.id;
      });
      setActive(current);
    }
    function queuePosition() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(syncPosition);
    }
    window.addEventListener("scroll", queuePosition, { passive: true });
    window.addEventListener("resize", queuePosition);
    window.addEventListener("hashchange", queuePosition);

    // 移动端点击目录项后自动折叠目录
    document.querySelectorAll(".mobile-toc-list a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (mobileToc) mobileToc.removeAttribute("open");
      });
    });

    syncPosition();
  }

  function initDualTrackCalculator() {
    var input = document.getElementById("calc-returns-input");
    var btn = document.getElementById("calc-run-btn");
    var errEl = document.getElementById("calc-error");
    var meanEl = document.getElementById("calc-mean-out");
    var compEl = document.getElementById("calc-comp-out");
    var countEl = document.getElementById("calc-count-out");

    if (!input || !btn) return;

    function clearOutput(errMsg) {
      if (countEl) countEl.textContent = "—";
      if (meanEl) meanEl.textContent = "—";
      if (compEl) compEl.textContent = "—";
      if (errEl) {
        if (errMsg) {
          errEl.textContent = errMsg;
          errEl.hidden = false;
        } else {
          errEl.textContent = "";
          errEl.hidden = true;
        }
      }
    }

    function runCalc() {
      var raw = input.value.trim();
      if (!raw) {
        clearOutput("请输入至少 1 个周收益率数字（如 2, 0, -4.5）。");
        return;
      }

      var tokens = raw
        .split(/[,，\s]+/)
        .map(function (s) { return s.trim(); })
        .filter(Boolean);

      var nums = [];
      var invalidTokens = [];
      var belowFloor = [];

      tokens.forEach(function (tok) {
        var cleaned = tok.replace(/%$/, "");
        if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(cleaned)) {
          invalidTokens.push(tok);
          return;
        }
        var num = Number(cleaned);
        if (!Number.isFinite(num)) {
          invalidTokens.push(tok);
          return;
        }
        if (num < -100) {
          belowFloor.push(tok);
          return;
        }
        nums.push(num);
      });

      if (invalidTokens.length > 0) {
        clearOutput("输入包含非法数值（" + invalidTokens.join("、") + "），已中止计算并清空结果，请仅填写合法百分比数字。");
        return;
      }

      if (belowFloor.length > 0) {
        clearOutput("存在小于 -100% 的周收益率（" + belowFloor.join("、") + "），零杠杆账户单周亏损不可低于 -100%，已清空结果。");
        return;
      }

      if (errEl) {
        errEl.textContent = "";
        errEl.hidden = true;
      }

      var sum = 0;
      var prod = 1;
      nums.forEach(function (pct) {
        sum += pct;
        prod *= (1 + pct / 100);
      });
      var mean = sum / nums.length;
      var comp = (prod - 1) * 100;
      if (!Number.isFinite(mean) || !Number.isFinite(comp)) {
        clearOutput("数值超出可计算范围，请核对周收益率。");
        return;
      }

      if (countEl) countEl.textContent = nums.length + " 周";
      if (meanEl) meanEl.textContent = (mean >= 0 ? "+" : "") + mean.toFixed(2) + "%";
      if (compEl) compEl.textContent = (comp >= 0 ? "+" : "") + comp.toFixed(2) + "%";
    }

    btn.addEventListener("click", runCalc);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        runCalc();
      }
    });
    runCalc();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initGateChecklist();
    initScrollSpy();
    initDualTrackCalculator();
  });
})();
