/* nineweb-skill · app.js
   Общие интерактивные помощники для всех шаблонов. Без зависимостей.
   Что делает:
     • .reveal — плавное появление при скролле (только если можно двигать)
     • .floating-nav[data-elevated] — тень шапки после скролла
     • .nav-toggle[aria-controls] — мобильное меню (Esc, клик по ссылке)
     • .segmented — скользящий бегунок, aria-pressed, событие segmentchange
     • dialog.sheet — открытие [data-sheet-open], закрытие [data-sheet-close],
       клик по фону, Esc, анимация закрытия
     • [data-tabs] — вкладки role=tab / role=tabpanel с клавиатурой
     • [data-copy] / [data-copy-target] — копирование текста в буфер
   Шаблоны могут слушать segmentchange или использовать el.__segmented.set(value). */
(function () {
  'use strict';
  if (window.__ninewebApp || typeof document === 'undefined') return;
  window.__ninewebApp = true;

  var doc = document;
  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  function ready(fn) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* 1. Появление секций */
  function initReveal() {
    var els = doc.querySelectorAll('.reveal');
    if (!els.length || reduceMotion.matches || !('IntersectionObserver' in window)) return;
    doc.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* 2. Тень липкой шапки */
  function initNav() {
    var navs = doc.querySelectorAll('.floating-nav');
    if (!navs.length) return;
    var onScroll = function () {
      var y = window.scrollY || window.pageYOffset || 0;
      navs.forEach(function (nav) { nav.setAttribute('data-elevated', String(y > 8)); });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* 3. Мобильное меню */
  function initMenu() {
    doc.querySelectorAll('.nav-toggle').forEach(function (toggle) {
      var id = toggle.getAttribute('aria-controls');
      var menu = id ? doc.getElementById(id) : null;
      if (!menu) return;
      var setMenu = function (open) {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open
          ? (toggle.getAttribute('data-label-close') || 'Закрыть меню')
          : (toggle.getAttribute('data-label-open') || 'Открыть меню'));
        menu.hidden = !open;
      };
      toggle.addEventListener('click', function () { setMenu(menu.hidden); });
      menu.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) setMenu(false);
      });
      doc.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !menu.hidden) {
          setMenu(false);
          toggle.focus();
        }
      });
    });
  }

  /* 4. Segmented control */
  function initSegmented(root) {
    var items = Array.prototype.slice.call(root.querySelectorAll('.segmented__item'));
    var thumb = root.querySelector('.segmented__thumb');
    if (!items.length) return;

    function activeItem() {
      return items.filter(function (i) { return i.getAttribute('aria-pressed') === 'true'; })[0] || items[0];
    }
    function place(animate) {
      if (!thumb) return;
      var item = activeItem();
      var width = item.offsetWidth + 'px';
      var x = 'translateX(' + item.offsetLeft + 'px)';
      if (!animate) {
        thumb.style.transition = 'none';
        thumb.style.width = width;
        thumb.style.transform = x;
        void thumb.offsetWidth;
        thumb.style.transition = '';
      } else {
        thumb.style.width = width;
        thumb.style.transform = x;
      }
      root.classList.add('is-ready');
    }
    function set(value, opts) {
      opts = opts || {};
      var target = items.filter(function (i) { return i.dataset.value === value; })[0];
      if (!target) return;
      items.forEach(function (i) { i.setAttribute('aria-pressed', String(i === target)); });
      place(true);
      if (!opts.silent) {
        root.dispatchEvent(new CustomEvent('segmentchange', { bubbles: true, detail: { value: value, item: target } }));
      }
    }

    items.forEach(function (item) {
      item.addEventListener('click', function () { set(item.dataset.value); });
    });
    if ('ResizeObserver' in window) new ResizeObserver(function () { place(false); }).observe(root);
    window.addEventListener('resize', function () { place(false); }, { passive: true });
    place(false);
    requestAnimationFrame(function () { place(false); });
    root.__segmented = { set: set, place: place };
  }

  /* 5. Стеклянные шторки <dialog class="sheet"> */
  function initSheets() {
    var sheets = Array.prototype.slice.call(doc.querySelectorAll('dialog.sheet'));
    if (!sheets.length) return;
    var timers = new WeakMap();

    function resolve(trigger) {
      var ref = trigger.getAttribute('data-sheet-open');
      if (ref) {
        var byId = doc.getElementById(ref.replace(/^#/, ''));
        if (byId) return byId;
      }
      return trigger.closest('dialog.sheet') || sheets[0];
    }
    function open(sheet) {
      if (!sheet || sheet.open) return;
      clearTimeout(timers.get(sheet));
      sheet.classList.remove('is-closing');
      sheet.showModal();
      sheet.dispatchEvent(new CustomEvent('sheetopen', { bubbles: true }));
    }
    function close(sheet) {
      if (!sheet || !sheet.open) return;
      sheet.classList.add('is-closing');
      clearTimeout(timers.get(sheet));
      timers.set(sheet, setTimeout(function () {
        if (sheet.open) sheet.close();
      }, reduceMotion.matches ? 0 : 280));
    }

    doc.addEventListener('click', function (e) {
      var opener = e.target.closest && e.target.closest('[data-sheet-open]');
      if (opener) {
        e.preventDefault();
        open(resolve(opener));
        return;
      }
      var closer = e.target.closest && e.target.closest('[data-sheet-close]');
      if (closer) close(closer.closest('dialog.sheet'));
    });

    sheets.forEach(function (sheet) {
      sheet.addEventListener('click', function (e) { if (e.target === sheet) close(sheet); });
      sheet.addEventListener('cancel', function (e) { e.preventDefault(); close(sheet); });
      sheet.addEventListener('close', function () { sheet.classList.remove('is-closing'); });
    });
  }

  /* 6. Вкладки */
  function initTabs() {
    doc.querySelectorAll('[data-tabs]').forEach(function (root) {
      var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
      if (!tabs.length) return;
      function select(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          var panelId = (t.getAttribute('aria-controls') || '').replace(/^#/, '');
          var panel = panelId ? doc.getElementById(panelId) : null;
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      }
      tabs.forEach(function (tab, index) {
        tab.addEventListener('click', function () { select(tab); });
        tab.addEventListener('keydown', function (e) {
          var next = null;
          if (e.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
          if (e.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
          if (e.key === 'Home') next = tabs[0];
          if (e.key === 'End') next = tabs[tabs.length - 1];
          if (next) { e.preventDefault(); select(next, true); }
        });
      });
      select(tabs[0]);
    });
  }

  /* 7. Копирование */
  function initCopy() {
    doc.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-copy], [data-copy-target]');
      if (!btn || !navigator.clipboard || !navigator.clipboard.writeText) return;
      var text = btn.getAttribute('data-copy');
      if (!text) {
        var target = doc.querySelector(btn.getAttribute('data-copy-target'));
        text = target ? target.textContent.trim() : '';
      }
      if (!text) return;
      var original = btn.getAttribute('data-copy-label') || btn.textContent;
      navigator.clipboard.writeText(text).then(function () {
        btn.setAttribute('data-copied', 'true');
        if (!btn.hasAttribute('data-copy-keep')) btn.textContent = btn.getAttribute('data-copy-text') || 'Скопировано';
        setTimeout(function () {
          btn.removeAttribute('data-copied');
          if (!btn.hasAttribute('data-copy-keep')) btn.textContent = original;
        }, 1600);
      }).catch(function () {});
    });
  }

  ready(function () {
    initReveal();
    initNav();
    initMenu();
    doc.querySelectorAll('.segmented').forEach(initSegmented);
    initSheets();
    initTabs();
    initCopy();
  });
})();
