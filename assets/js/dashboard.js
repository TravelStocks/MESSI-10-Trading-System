(function () {
  "use strict";

  function initScrollSpy() {
    var navLinks = Array.from(document.querySelectorAll('.toc-nav a[href^="#"], .mobile-toc-nav a[href^="#"]'));
    var ids = new Set(navLinks.map(function (link) { return link.hash.slice(1); }));
    var sections = Array.from(document.querySelectorAll("main section[id]")).filter(function (section) {
      return ids.has(section.id);
    });
    var mobileToc = document.getElementById("mobile-toc");
    var mobileCurrent = document.getElementById("mobile-toc-current");

    if (!sections.length || !navLinks.length) return;

    function setActive(id) {
      var activeText = "";
      navLinks.forEach(function (link) {
        var matched = link.getAttribute("href") === "#" + id;
        if (matched) {
          link.setAttribute("aria-current", "location");
          if (!activeText) {
            activeText = link.getAttribute("data-label") || link.textContent.trim();
          }
        } else {
          link.removeAttribute("aria-current");
        }
      });
      if (mobileCurrent && activeText) {
        mobileCurrent.textContent = "当前：" + activeText;
      }
    }

    var activeId;
    function updateSection() {
      var marker = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 2;
      var current = "main-content";
      // Keep the previous chapter in gaps. A subsection only owns its own text.
      sections.forEach(function (section) {
        if (!section.getClientRects().length) return;
        var rect = section.getBoundingClientRect();
        if (rect.top <= marker && (section.classList.contains("section-block") || rect.bottom > marker)) {
          current = section.id;
        }
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
        current = sections[sections.length - 1].id;
      }
      if (activeId !== current) {
        setActive(current);
        activeId = current;
      }
    }
    window.addEventListener("scroll", updateSection, { passive: true });
    window.addEventListener("resize", updateSection);
    window.addEventListener("load", updateSection);
    document.addEventListener("toggle", updateSection, true);
    if (mobileToc) {
      mobileToc.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && mobileToc.open) {
          mobileToc.open = false;
          mobileToc.querySelector("summary").focus();
        }
      });
    }

    document.querySelectorAll(".mobile-toc-nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (mobileToc) mobileToc.removeAttribute("open");
      });
    });

    updateSection();
  }

  function initStudyIndex() {
    var total = document.querySelector("#leader-study .study-progress");
    if (!total) return;

    var groups = [];
    document.querySelectorAll(".study-index a").forEach(function (link) {
      var heading = document.getElementById(link.hash.slice(1));
      var list = heading && heading.closest(".study-subhead").nextElementSibling;
      if (!list || !list.matches(".study-grid")) return;
      var count = document.createElement("small");
      link.appendChild(count);
      groups.push({ link, count, heading, list, boxes: Array.from(list.querySelectorAll('input[type="checkbox"]')) });
    });

    function renderGroups() {
      groups.forEach(function (group) {
        var done = group.boxes.filter(function (box) { return box.checked; }).length;
        group.count.textContent = done + " / " + group.boxes.length;
        group.link.classList.toggle("is-complete", done === group.boxes.length);
      });
    }

    // leader-study.js refreshes the total for both local changes and storage events.
    new MutationObserver(renderGroups).observe(total, { childList: true, characterData: true, subtree: true });
    renderGroups();
    function selectGroup(target) {
      const selected = groups.find(group => group.heading === target);
      if (!selected) return;
      groups.forEach(group => {
        const hide = group !== selected;
        group.heading.closest(".study-subhead").classList.toggle("study-inactive", hide);
        group.list.classList.toggle("study-inactive", hide);
        if (hide) group.link.removeAttribute("aria-current");
        else group.link.setAttribute("aria-current", "true");
      });
    }
    selectGroup(document.getElementById("weekly-focus"));
    return selectGroup;
  }

  function initReading(selectGroup) {
    // The shared handbook inserts these two topics alongside the relevant rules.
    function foldTopic(id, title, after) {
      const topic = document.getElementById(id);
      if (!topic) return;
      const fold = document.createElement("details");
      fold.className = "task-fold";
      const summary = document.createElement("summary");
      summary.textContent = title;
      (after || topic).after(fold);
      fold.append(summary, topic);
    }
    foldTopic("first-ma10", "超跌修复 · 高辨识度龙头首触十日线",
      document.getElementById("core-dip-buying")?.closest("details"));
    foldTopic("peer-pk", "同身位竞争 · 龙版传媒与襄阳轴承");
    foldTopic("theme-strength", "五只龙头对照 · 二板至六板");
    foldTopic("minfa-rhythm", "闽发铝业 · 小主线交割对照");

    const guide = document.getElementById("cycle-guide");
    if (new URLSearchParams(location.search).get("cycle") === "minfa" && guide) {
      guide.closest("details").open = true;
    }

    function reveal() {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      const target = document.getElementById(id);
      if (!target) return;
      selectGroup?.(target);
      for (let node = target; node; node = node.parentElement) {
        if (node.matches("details")) node.open = true;
      }
      const destination = target.matches(".study-subhead h3")
        ? document.querySelector(".study-index") : target;
      destination.scrollIntoView({block: "start", behavior: "instant"});
    }
    window.addEventListener("hashchange", reveal);
    document.addEventListener("click", event => {
      const link = event.target.closest('a[href^="#"]');
      if (link && link.hash && link.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        requestAnimationFrame(reveal);
      }
    });
    reveal();

    let closed = [];
    window.addEventListener("beforeprint", () => {
      closed = Array.from(document.querySelectorAll("main details:not([open])"));
      closed.forEach(item => { item.open = true; });
    });
    window.addEventListener("afterprint", () => {
      closed.forEach(item => { item.open = false; });
      closed = [];
    });
  }

  function initLightbox() {
    var dialog = document.getElementById("image-lightbox");
    var imgEl = document.getElementById("lightbox-img");
    var titleEl = document.getElementById("lightbox-title");
    var captionEl = document.getElementById("lightbox-caption");
    var rawLinkEl = document.getElementById("lightbox-raw-link");
    var closeBtn = document.getElementById("lightbox-close");
    var triggers = document.querySelectorAll(".thumb-trigger[data-full-src]");

    if (!dialog || !imgEl || !triggers.length) return;

    function openLightbox(btn) {
      var src = btn.getAttribute("data-full-src");
      var title = btn.getAttribute("data-title") || "原图预览";
      var caption = btn.getAttribute("data-caption") || "";
      if (typeof dialog.showModal !== "function") {
        window.open(src, "_blank", "noopener");
        return;
      }
      imgEl.src = src;
      imgEl.alt = title;
      if (titleEl) titleEl.textContent = title;
      if (captionEl) captionEl.textContent = caption;
      if (rawLinkEl) rawLinkEl.href = src;
      dialog.showModal();
    }

    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        openLightbox(btn);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        dialog.close();
      });
    }

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var header = document.querySelector('.topbar');
    if (header && 'ResizeObserver' in window) {
      new ResizeObserver(function () {
        document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
      }).observe(header);
    }
    initReading(initStudyIndex());
    initScrollSpy();
    initLightbox();
  });
})();
