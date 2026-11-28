(function () {
  "use strict";

  function initScrollSpy() {
    var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".toc-nav a, .mobile-toc-nav a"));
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

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          var visible = entries.filter(function (entry) {
            return entry.isIntersecting;
          });
          if (visible.length) {
            visible.sort(function (a, b) {
              return a.boundingClientRect.top - b.boundingClientRect.top;
            });
            setActive(visible[0].target.id);
          }
        },
        { rootMargin: "-76px 0px -64% 0px", threshold: 0.01 }
      );
      sections.forEach(function (section) {
        observer.observe(section);
      });
    } else {
      window.addEventListener("scroll", function () {
        var pos = window.scrollY + 100;
        var current = sections[0].id;
        sections.forEach(function (section) {
          if (section.offsetTop <= pos) current = section.id;
        });
        setActive(current);
      }, { passive: true });
    }

    document.querySelectorAll(".mobile-toc-nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (mobileToc) mobileToc.removeAttribute("open");
      });
    });

    setActive(sections[0].id);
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
    initScrollSpy();
    initLightbox();
  });
})();
