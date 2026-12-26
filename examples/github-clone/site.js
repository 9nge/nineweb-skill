/* =====================================================================
   GitHub (демо-клон) · site.js
   Интерактив поверх assets/app.js и assets/glass.js.
   Без зависимостей. Всё, что меняет DOM, работает только как улучшение:
   без JS страницы остаются читаемыми.
   ===================================================================== */
(function () {
  'use strict';

  var doc = document;
  var rootEl = doc.documentElement;
  var reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  /* ---------- 0. Помощники ---------- */
  var fmt = (function () {
    try { return new Intl.NumberFormat('ru-RU'); } catch (e) { return { format: function (n) { return String(n); } }; }
  })();
  function num(n) { return fmt.format(n); }

  function plural(n, one, few, many) {
    var n10 = n % 10, n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }

  var store = {
    get: function (key, fallback) {
      try { var v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* приватный режим */ }
    }
  };

  /* ---------- 1. Тема ---------- */
  function initTheme() {
    var btn = doc.querySelector('[data-theme-toggle]');
    if (!btn) return;
    var sync = function () {
      var dark = rootEl.getAttribute('data-theme') === 'dark';
      btn.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
      btn.setAttribute('title', dark ? 'Светлая тема' : 'Тёмная тема');
    };
    sync();
    btn.addEventListener('click', function () {
      var next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      rootEl.setAttribute('data-theme', next);
      try { localStorage.setItem('gh-theme', next); } catch (e) { /* игнорируем */ }
      sync();
    });
  }

  /* ---------- 2. Поиск в шапке ---------- */
  function initSearch() {
    doc.querySelectorAll('.gh-search input').forEach(function (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        var q = input.value.trim();
        window.location.href = 'explore.html' + (q ? '?q=' + encodeURIComponent(q) : '');
      });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target;
      var tag = t && t.tagName ? t.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;
      var inp = doc.querySelector('.gh-top__in > .gh-search input');
      if (inp && inp.offsetParent !== null) {
        e.preventDefault();
        inp.focus();
        inp.select();
      }
    });
  }

  /* ---------- 3. Мобильное меню: закрыть при открытии шторки ---------- */
  function initMenuBridge() {
    doc.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('#mobile-menu [data-sheet-open]')) return;
      var menu = doc.getElementById('mobile-menu');
      var toggle = doc.querySelector('.nav-toggle');
      if (!menu || !toggle) return;
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', toggle.getAttribute('data-label-open') || 'Открыть меню');
    });
  }

  /* ---------- 4. Шторки: сброс при открытии ---------- */
  function initSheetReset() {
    doc.querySelectorAll('dialog.sheet').forEach(function (sheet) {
      sheet.addEventListener('sheetopen', function () {
        var form = sheet.querySelector('form');
        var success = sheet.querySelector('.sheet__success');
        if (form) {
          form.hidden = false;
          form.reset();
          form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });
          form.querySelectorAll('.field__error').forEach(function (el) { el.hidden = true; });
        }
        if (success) success.dataset.visible = 'false';
        var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
        var first = fine ? sheet.querySelector('.sheet__form input:not([type="radio"]):not([type="checkbox"]):not([readonly])') : null;
        if (first) first.focus();
      });
    });
  }

  /* ---------- 5. Форма «Создать репозиторий» ---------- */
  function initRepoSheet() {
    var form = doc.getElementById('new-repo-form');
    if (!form) return;
    var nameInput = doc.getElementById('repo-name');
    var errEl = doc.getElementById('repo-name-error');
    var success = doc.getElementById('new-repo-success');
    var successText = doc.getElementById('new-repo-success-text');
    if (!nameInput || !errEl || !success || !successText) return;

    function validate() {
      var v = nameInput.value.trim();
      var msg = '';
      if (!v) msg = 'Введите имя репозитория.';
      else if (!/^[A-Za-z0-9._-]{2,40}$/.test(v)) msg = 'Только латиница, цифры, дефис, точка и подчёркивание — от 2 до 40 символов.';
      if (msg) {
        errEl.textContent = msg;
        errEl.hidden = false;
        nameInput.setAttribute('aria-invalid', 'true');
        nameInput.setAttribute('aria-describedby', 'repo-name-error');
        return false;
      }
      errEl.hidden = true;
      nameInput.removeAttribute('aria-invalid');
      nameInput.removeAttribute('aria-describedby');
      return true;
    }

    nameInput.addEventListener('input', function () { if (!errEl.hidden) validate(); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) { nameInput.focus(); return; }
      var ownerSel = doc.getElementById('repo-owner');
      var owner = ownerSel ? ownerSel.value : 'polygon-lab';
      var vis = form.querySelector('input[name="visibility"]:checked');
      var isPrivate = vis && vis.value === 'private';
      var readme = form.querySelector('input[name="readme"]');
      var name = nameInput.value.trim();
      successText.textContent = owner + '/' + name + ' — ' + (isPrivate ? 'приватный' : 'публичный') + ' репозиторий' +
        (readme && readme.checked ? ', README добавлен' : ', без README') +
        '. Это демо: запись никуда не отправлена и исчезнет после перезагрузки.';
      form.hidden = true;
      success.dataset.visible = 'true';
      if (typeof success.focus === 'function') success.focus();
    });
  }

  /* ---------- 6. Тренды: сортировка по периоду ---------- */
  var PERIOD_LABEL = { today: 'за сегодня', week: 'за неделю', month: 'за месяц' };

  function growthOf(row, period) {
    var key = 'g' + period.charAt(0).toUpperCase() + period.slice(1);
    return Number(row.dataset[key] || 0);
  }

  function sortTrendRows(list, period) {
    if (!list) return;
    var rows = Array.prototype.slice.call(list.querySelectorAll(':scope > .trend-row'));
    rows.sort(function (a, b) { return growthOf(b, period) - growthOf(a, period); });
    var visible = 0;
    rows.forEach(function (row) {
      list.appendChild(row);
      var rank = row.querySelector('.trend-row__rank');
      if (rank) {
        if (row.hidden) { rank.textContent = '—'; }
        else { visible += 1; rank.textContent = (visible < 10 ? '0' : '') + visible; }
      }
      var g = row.querySelector('[data-growth]');
      var l = row.querySelector('[data-growth-label]');
      if (g) g.textContent = '+' + num(growthOf(row, period));
      if (l) l.textContent = PERIOD_LABEL[period] || '';
    });
  }

  function initHomeTrends() {
    var seg = doc.getElementById('home-period');
    var list = doc.getElementById('home-trend-list');
    if (!seg || !list) return;
    seg.addEventListener('segmentchange', function (e) {
      sortTrendRows(list, e.detail.value);
    });
  }

  /* ---------- 7. Страница репозитория ---------- */
  var REPOS = {
    'nimbus': {
      owner: 'polygon-lab', name: 'nimbus',
      desc: 'Лёгкий UI-фреймворк на веб-компонентах для спокойных интерфейсов: 14 КБ, без зависимостей и с тёмной темой из коробки.',
      about: 'Nimbus помогает собирать интерфейсы из небольших веб-компонентов: диалоги, меню, поля и таблицы. Никаких сборщиков — подключается одним тегом.',
      license: 'MIT', updated: 'обновлён 3 часа назад', release: 'v2.4.0', releaseCount: 14,
      stars: 12847, watches: 214, forks: 1328,
      install: 'npm install @polygon-lab/nimbus',
      topics: ['ui', 'web-components', 'typescript', 'design-system', 'zero-deps'],
      langs: [['TypeScript', 71.2, '#3178c6'], ['CSS', 14.8, '#563d7c'], ['JavaScript', 9.6, '#f1e05a'], ['Другое', 4.4, '#8e8e93']],
      readmeLead: 'Nimbus — набор веб-компонентов для спокойных интерфейсов. Один тег, ноль сборки, понятные токены.',
      features: ['14 КБ в сжатом виде — без зависимостей', 'Диалоги, меню, поля и таблицы с доступностью из коробки', 'Тёмная тема и токены через CSS-переменные'],
      quick: "import { define, html } from '@polygon-lab/nimbus';\n\ndefine('n-card', ({ title }) => html`\n  <article class=\"card\">\n    <h3>${title}</h3>\n    <slot></slot>\n  </article>\n`);"
    },
    'pixel-diff': {
      owner: 'mira-k', name: 'pixel-diff',
      desc: 'Попиксельное сравнение скриншотов для визуальных регрессий в CI: находит отличия за доли секунды.',
      about: 'pixel-diff сравнивает эталонный и текущий скриншот, подсвечивает изменившиеся области и возвращает понятный отчёт в CI.',
      license: 'Apache-2.0', updated: 'обновлён вчера', release: 'v1.8.2', releaseCount: 22,
      stars: 6204, watches: 132, forks: 512,
      install: 'cargo install pixel-diff',
      topics: ['visual-regression', 'screenshots', 'ci', 'rust', 'cli'],
      langs: [['Rust', 86.4, '#dea584'], ['TypeScript', 9.1, '#3178c6'], ['Другое', 4.5, '#8e8e93']],
      readmeLead: 'pixel-diff — один бинарник для визуальных регрессий: сравнивает скриншоты и объясняет, что именно изменилось.',
      features: ['Сравнение скриншотов за доли секунды', 'Отчёт с подсветкой изменившихся областей', 'Один бинарник — работает в любом CI'],
      quick: "# сравнить эталон и текущий скриншот\npixel-diff compare baseline.png actual.png \\\n  --output diff/ --threshold 0.2%"
    },
    'soba': {
      owner: 'northstar', name: 'soba',
      desc: 'Конфигурация сервисов одним файлом: валидация, секреты и горячая перезагрузка без перезапуска.',
      about: 'Soba читает один понятный файл конфигурации, проверяет его по схеме и следит за изменениями: сервис подхватывает правки без перезапуска.',
      license: 'MIT', updated: 'обновлён 2 дня назад', release: 'v0.9.4', releaseCount: 9,
      stars: 4871, watches: 96, forks: 388,
      install: 'go install github.com/northstar/soba@latest',
      topics: ['config', 'golang', 'secrets', 'hot-reload', 'devtools'],
      langs: [['Go', 91.3, '#00add8'], ['Makefile', 5.2, '#427819'], ['Другое', 3.5, '#8e8e93']],
      readmeLead: 'Soba — конфигурация сервисов без сюрпризов: один файл, строгая схема и горячая перезагрузка.',
      features: ['Валидация конфигурации по схеме', 'Секреты из окружения и файлов', 'Горячая перезагрузка без перезапуска'],
      quick: "# soba.yaml\nservice: payments\nport: 8080\nreload: true\n\n# запуск\nsoba run --config soba.yaml"
    },
    'aero-mark': {
      owner: 'lena-v', name: 'aero-mark',
      desc: 'Конвертер Markdown в печатные PDF с бережной вёрсткой кириллицы и оглавлением.',
      about: 'aero-mark собирает аккуратные PDF из Markdown: следит за переносами, висячими строками, шрифтами с кириллицей и автоматическим оглавлением.',
      license: 'MIT', updated: 'обновлён 3 дня назад', release: 'v3.1.0', releaseCount: 18,
      stars: 3955, watches: 88, forks: 301,
      install: 'pip install aero-mark',
      topics: ['markdown', 'pdf', 'typography', 'python', 'cyrillic'],
      langs: [['Python', 93.8, '#3572a5'], ['CSS', 4.1, '#563d7c'], ['Другое', 2.1, '#8e8e93']],
      readmeLead: 'aero-mark превращает Markdown в печатный PDF, в котором приятно читать кириллицу: без висячих строк и кривых переносов.',
      features: ['Бережная типографика кириллицы', 'Автоматическое оглавление и колонтитулы', 'Своя тема через CSS-переменные'],
      quick: 'aero-mark build docs/guide.md \\\n  --pdf guide.pdf --toc --font "PT Serif"'
    },
    'glass-kit': {
      owner: 'arsen', name: 'glass-kit',
      desc: 'Коллекция слоёв Liquid Glass для интерфейсов: преломление, блики и доступность из коробки.',
      about: 'glass-kit — набор CSS-слоёв и утилит для стеклянных поверхностей: кромка, блик, преломление и честное поведение при reduced-transparency.',
      license: 'MIT', updated: 'обновлён 5 часов назад', release: 'v1.3.1', releaseCount: 11,
      stars: 3102, watches: 74, forks: 214,
      install: 'npm install glass-kit',
      topics: ['css', 'liquid-glass', 'ui', 'accessibility', 'design-system'],
      langs: [['CSS', 68.5, '#563d7c'], ['JavaScript', 24.0, '#f1e05a'], ['HTML', 7.5, '#e34c26']],
      readmeLead: 'glass-kit даёт интерфейсам стекло там, где оно помогает: навигация, панели, шторки — и уважает настройки доступности.',
      features: ['Готовые слои: кромка, блик, преломление', 'Поддержка prefers-reduced-transparency', 'Ноль зависимостей — только CSS и немного JS'],
      quick: '<link rel="stylesheet" href="glass-kit/glass.css">\n<nav class="glass glass--edge glass--interactive">\n  …\n</nav>'
    },
    'quiet-db': {
      owner: 'sam', name: 'quiet-db',
      desc: 'Встраиваемая база для заметок и локальных приложений: один файл, ноль сервера.',
      about: 'quiet-db хранит заметки и небольшие наборы данных в одном файле, умеет полнотекстовый поиск и синхронизацию через ваш облачный диск.',
      license: 'ISC', updated: 'обновлён неделю назад', release: 'v0.6.0', releaseCount: 7,
      stars: 2760, watches: 61, forks: 187,
      install: 'npm install quiet-db',
      topics: ['database', 'local-first', 'typescript', 'notes'],
      langs: [['TypeScript', 88.2, '#3178c6'], ['JavaScript', 8.3, '#f1e05a'], ['Другое', 3.5, '#8e8e93']],
      readmeLead: 'quiet-db — тихая встраиваемая база для заметок и локальных приложений: один файл, понятный API и ноль сервера.',
      features: ['Один файл вместо сервера', 'Полнотекстовый поиск из коробки', 'Типы для TypeScript в комплекте'],
      quick: "import { open } from 'quiet-db';\n\nconst db = await open('notes.db');\nawait db.put('ideas', { title: 'Тихий интерфейс' });\nconsole.log(await db.search('интерфейс'));"
    }
  };

  function setAllText(field, value) {
    doc.querySelectorAll('[data-rf="' + field + '"]').forEach(function (el) { el.textContent = value; });
  }

  function applyRepo(repo, slug) {
    setAllText('owner', repo.owner);
    setAllText('name', repo.name);
    setAllText('desc', repo.desc);
    setAllText('about', repo.about);
    setAllText('license', repo.license);
    setAllText('updated', repo.updated);
    setAllText('release', repo.release);
    setAllText('releaseCount', String(repo.releaseCount));
    setAllText('install', repo.install);
    setAllText('readmeLead', repo.readmeLead);
    if (repo.quick) {
      var quick = doc.getElementById('quick-code');
      if (quick) quick.textContent = repo.quick;
    }

    var topics = doc.getElementById('repo-topics');
    if (topics) {
      topics.textContent = '';
      repo.topics.forEach(function (t) {
        var li = doc.createElement('li');
        var span = doc.createElement('span');
        span.className = 'tag';
        span.textContent = t;
        li.appendChild(span);
        topics.appendChild(li);
      });
    }

    var bar = doc.getElementById('repo-langbar');
    var langList = doc.getElementById('repo-langs');
    if (bar && langList) {
      bar.textContent = '';
      langList.textContent = '';
      var parts = [];
      repo.langs.forEach(function (item) {
        var name = item[0], pct = item[1], color = item[2];
        var seg = doc.createElement('i');
        seg.style.width = pct + '%';
        seg.style.background = color;
        bar.appendChild(seg);

        var li = doc.createElement('li');
        var dot = doc.createElement('i');
        dot.style.setProperty('--dot', color);
        var label = doc.createElement('span');
        label.textContent = name;
        var val = doc.createElement('span');
        val.textContent = pct.toFixed(1).replace('.', ',') + ' %';
        li.append(dot, label, val);
        langList.appendChild(li);

        parts.push(name + ' ' + pct.toFixed(1).replace('.', ',') + ' %');
      });
      bar.setAttribute('aria-label', 'Доли языков: ' + parts.join(', '));
    }

    var feats = doc.getElementById('readme-features');
    if (feats) {
      feats.textContent = '';
      repo.features.forEach(function (f) {
        var li = doc.createElement('li');
        li.textContent = f;
        feats.appendChild(li);
      });
    }

    doc.title = repo.name + ' · ' + repo.owner + ' — GitHub (демо)';
    void slug;
  }

  function initRepoPage() {
    var page = doc.querySelector('[data-repo-page]');
    if (!page) return;
    var params = new URLSearchParams(window.location.search);
    var wanted = params.get('r') || 'nimbus';
    var slug = REPOS[wanted] ? wanted : 'nimbus';
    var repo = REPOS[slug];
    applyRepo(repo, slug);

    /* Звезда, наблюдение, форк — переключатели с сохранением в localStorage */
    var stateKey = 'gh:repo-state:' + slug;
    var saved = store.get(stateKey, {});
    var state = { star: !!saved.star, watch: !!saved.watch, fork: !!saved.fork };
    var labels = {
      star: ['В звёзды', 'В звёздах'],
      watch: ['Наблюдать', 'Наблюдаю'],
      fork: ['Форк', 'Форкнут']
    };

    function syncCounts() {
      setAllText('stars', num(repo.stars + (state.star ? 1 : 0)));
      setAllText('watches', num(repo.watches + (state.watch ? 1 : 0)));
      setAllText('forks', num(repo.forks + (state.fork ? 1 : 0)));
    }

    function syncToggles() {
      doc.querySelectorAll('[data-toggle]').forEach(function (btn) {
        var key = btn.dataset.toggle;
        if (!(key in state)) return;
        var on = !!state[key];
        btn.setAttribute('aria-pressed', String(on));
        var lbl = btn.querySelector('[data-toggle-label]');
        if (lbl) lbl.textContent = labels[key][on ? 1 : 0];
      });
      syncCounts();
    }

    doc.querySelectorAll('[data-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.dataset.toggle;
        if (!(key in state)) return;
        state[key] = !state[key];
        store.set(stateKey, state);
        syncToggles();
      });
    });
    syncToggles();

    /* Клонирование: HTTPS / SSH */
    var protoSeg = doc.getElementById('clone-proto');
    var urlInput = doc.getElementById('clone-url');
    var copyBtn = doc.getElementById('clone-copy');
    var httpsUrl = 'https://github.com/' + repo.owner + '/' + repo.name + '.git';
    var sshUrl = 'git@github.com:' + repo.owner + '/' + repo.name + '.git';
    var proto = 'https';

    function syncClone() {
      var url = proto === 'ssh' ? sshUrl : httpsUrl;
      if (urlInput) urlInput.value = url;
      if (copyBtn) copyBtn.setAttribute('data-copy', url);
    }
    if (protoSeg) {
      protoSeg.addEventListener('segmentchange', function (e) {
        proto = e.detail.value;
        syncClone();
      });
    }
    syncClone();
  }

  /* ---------- 8. Консоль Issues / Pull requests ---------- */
  var LABEL_META = {
    'bug': ['label--bug', 'bug'],
    'enhancement': ['label--enhancement', 'enhancement'],
    'docs': ['label--docs', 'documentation'],
    'good-first': ['label--good', 'good first issue']
  };

  function initConsole() {
    var issueList = doc.getElementById('issue-list');
    var prList = doc.getElementById('pr-list');
    if (!issueList && !prList) return;
    var isIssues = !!issueList;
    var list = issueList || prList;
    var ids = isIssues
      ? { seg: 'issue-status', q: 'issue-q', sort: 'issue-sort', count: 'issue-count', empty: 'issue-empty', openCount: 'issues-open-count', labels: 'issue-labels' }
      : { seg: 'pr-status', q: 'pr-q', sort: 'pr-sort', count: 'pr-count', empty: 'pr-empty', openCount: 'prs-open-count', labels: null };

    var seg = doc.getElementById(ids.seg);
    var qInput = doc.getElementById(ids.q);
    var sortSel = doc.getElementById(ids.sort);
    var countEl = doc.getElementById(ids.count);
    var emptyEl = doc.getElementById(ids.empty);
    var openCountEl = doc.getElementById(ids.openCount);
    var chips = ids.labels ? Array.prototype.slice.call(doc.querySelectorAll('#' + ids.labels + ' .chip')) : [];
    var state = { status: 'open', labels: new Set(), q: '', sort: 'new' };

    function rows() { return Array.prototype.slice.call(list.querySelectorAll('.issue')); }

    function updateOpenCount() {
      if (!openCountEl) return;
      var n = rows().filter(function (r) { return r.dataset.group === 'open'; }).length;
      openCountEl.textContent = n + ' ' + plural(n, 'открытый', 'открытых', 'открытых');
    }

    function apply() {
      var all = rows();
      var shown = 0;
      var activeLabels = Array.from(state.labels);
      all.forEach(function (row) {
        var groupOk = state.status === 'all' || row.dataset.group === state.status;
        var rowLabels = (row.dataset.labels || '').split(/\s+/).filter(Boolean);
        var labelsOk = activeLabels.every(function (l) { return rowLabels.indexOf(l) !== -1; });
        var text = (row.dataset.search || row.textContent || '').toLowerCase();
        var qOk = !state.q || text.indexOf(state.q) !== -1;
        var ok = groupOk && labelsOk && qOk;
        row.hidden = !ok;
        if (ok) shown += 1;
      });

      all.sort(function (a, b) {
        var ao = Number(a.dataset.order || 0), bo = Number(b.dataset.order || 0);
        if (state.sort === 'comments') {
          var ac = Number(a.dataset.comments || 0), bc = Number(b.dataset.comments || 0);
          return (bc - ac) || (bo - ao);
        }
        return bo - ao;
      });
      all.forEach(function (row) { list.appendChild(row); });

      if (countEl) countEl.textContent = 'Показано ' + shown + ' из ' + all.length;
      if (emptyEl) emptyEl.hidden = shown !== 0;
      updateOpenCount();
    }

    function setStatus(value) {
      if (seg && seg.__segmented) {
        seg.__segmented.set(value);
      } else {
        state.status = value;
        if (seg) seg.querySelectorAll('.segmented__item').forEach(function (i) {
          i.setAttribute('aria-pressed', String(i.dataset.value === value));
        });
        apply();
      }
    }

    function clearFilters() {
      state.labels.clear();
      state.q = '';
      state.sort = 'new';
      if (qInput) qInput.value = '';
      if (sortSel) sortSel.value = 'new';
      chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      setStatus('open');
    }

    if (seg) seg.addEventListener('segmentchange', function (e) { state.status = e.detail.value; apply(); });
    if (qInput) qInput.addEventListener('input', function () { state.q = qInput.value.trim().toLowerCase(); apply(); });
    if (sortSel) sortSel.addEventListener('change', function () { state.sort = sortSel.value; apply(); });
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var label = chip.dataset.label;
        var on = !state.labels.has(label);
        if (on) state.labels.add(label); else state.labels.delete(label);
        chip.setAttribute('aria-pressed', String(on));
        apply();
      });
    });
    doc.querySelectorAll('[data-reset-console]').forEach(function (btn) {
      btn.addEventListener('click', clearFilters);
    });

    /* Раскрытие описания по клику на заголовок */
    list.addEventListener('click', function (e) {
      var title = e.target.closest ? e.target.closest('.issue__title') : null;
      if (!title) return;
      var article = title.closest('.issue');
      var detail = article ? article.querySelector('.issue__detail') : null;
      if (!detail) return;
      var open = title.getAttribute('aria-expanded') !== 'true';
      title.setAttribute('aria-expanded', String(open));
      detail.hidden = !open;
    });

    /* Общая часть: показать новую строку и закрыть шторку */
    function afterCreate(form) {
      if (qInput) qInput.value = '';
      if (sortSel) sortSel.value = 'new';
      chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      state.labels.clear();
      state.q = '';
      state.sort = 'new';
      setStatus('open');
      apply();
      var dlg = form.closest('dialog');
      var closer = dlg ? dlg.querySelector('[data-sheet-close]') : null;
      if (closer) closer.click();
    }

    /* Новая задача */
    var issueForm = doc.getElementById('new-issue-form');
    if (issueForm) {
      var issueTpl = doc.getElementById('issue-template');
      var issueTitleInput = doc.getElementById('issue-title-input');
      var issueTitleError = doc.getElementById('issue-title-error');
      var issueBodyInput = doc.getElementById('issue-body-input');

      var validateIssue = function () {
        var v = issueTitleInput.value.trim();
        if (v.length < 4) {
          issueTitleError.hidden = false;
          issueTitleInput.setAttribute('aria-invalid', 'true');
          issueTitleInput.setAttribute('aria-describedby', 'issue-title-error');
          return false;
        }
        issueTitleError.hidden = true;
        issueTitleInput.removeAttribute('aria-invalid');
        issueTitleInput.removeAttribute('aria-describedby');
        return true;
      };
      issueTitleInput.addEventListener('input', function () { if (!issueTitleError.hidden) validateIssue(); });

      issueForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validateIssue()) { issueTitleInput.focus(); return; }
        if (!issueTpl) return;

        var maxOrder = rows().reduce(function (m, r) { return Math.max(m, Number(r.dataset.order) || 0); }, 0);
        var n = maxOrder + 1;
        var title = issueTitleInput.value.trim();
        var body = issueBodyInput ? issueBodyInput.value.trim() : '';
        var picked = Array.prototype.slice.call(issueForm.querySelectorAll('input[name="labels"]:checked')).map(function (i) { return i.value; });

        var frag = issueTpl.content.cloneNode(true);
        var article = frag.querySelector('.issue');
        article.id = 'issue-' + n;
        article.dataset.status = 'open';
        article.dataset.group = 'open';
        article.dataset.labels = picked.join(' ');
        article.dataset.comments = '0';
        article.dataset.order = String(n);
        article.dataset.search = (title + ' ' + body + ' ' + picked.map(function (p) { return LABEL_META[p] ? LABEL_META[p][1] : p; }).join(' ')).toLowerCase();

        var btn = article.querySelector('.issue__title');
        btn.textContent = title;
        btn.setAttribute('aria-controls', 'issue-' + n + '-detail');

        var meta = article.querySelector('.issue__meta');
        meta.textContent = '';
        var numEl = doc.createElement('span');
        numEl.className = 'num';
        numEl.textContent = '#' + n;
        var metaText = doc.createElement('span');
        metaText.textContent = '· открыт только что · @вы';
        meta.append(numEl, metaText);

        var labelsEl = article.querySelector('.issue__labels');
        picked.forEach(function (value) {
          var info = LABEL_META[value];
          if (!info) return;
          var span = doc.createElement('span');
          span.className = 'label ' + info[0];
          span.textContent = info[1];
          labelsEl.appendChild(span);
        });

        var detail = article.querySelector('.issue__detail');
        detail.id = 'issue-' + n + '-detail';
        var p = detail.querySelector('p');
        if (p) p.textContent = body || 'Описание не добавлено — это демо-задача.';
        var cc = article.querySelector('[data-comments-count]');
        if (cc) cc.textContent = '0';

        list.prepend(article);
        afterCreate(issueForm);
      });
    }

    /* Новый pull request */
    var prForm = doc.getElementById('new-pr-form');
    if (prForm) {
      var prTpl = doc.getElementById('pr-template');
      var prTitleInput = doc.getElementById('pr-title-input');
      var prTitleError = doc.getElementById('pr-title-error');
      var prBranchInput = doc.getElementById('pr-branch-input');
      var prBranchError = doc.getElementById('pr-branch-error');
      var prBodyInput = doc.getElementById('pr-body-input');

      var validatePr = function () {
        var ok = true;
        var t = prTitleInput.value.trim();
        if (t.length < 4) {
          prTitleError.hidden = false;
          prTitleInput.setAttribute('aria-invalid', 'true');
          ok = false;
        } else {
          prTitleError.hidden = true;
          prTitleInput.removeAttribute('aria-invalid');
        }
        var b = prBranchInput.value.trim();
        if (b.length < 3 || !/^[A-Za-z0-9._\/-]+$/.test(b) || /\/$/.test(b) || b === 'main') {
          prBranchError.hidden = false;
          prBranchInput.setAttribute('aria-invalid', 'true');
          ok = false;
        } else {
          prBranchError.hidden = true;
          prBranchInput.removeAttribute('aria-invalid');
        }
        return ok;
      };
      prTitleInput.addEventListener('input', function () { if (!prTitleError.hidden) validatePr(); });
      prBranchInput.addEventListener('input', function () { if (!prBranchError.hidden) validatePr(); });

      prForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validatePr()) {
          if (prTitleError.hidden === false) prTitleInput.focus(); else prBranchInput.focus();
          return;
        }
        if (!prTpl) return;

        var maxOrder = rows().reduce(function (m, r) { return Math.max(m, Number(r.dataset.order) || 0); }, 0);
        var n = maxOrder + 1;
        var title = prTitleInput.value.trim();
        var branch = prBranchInput.value.trim();
        var body = prBodyInput ? prBodyInput.value.trim() : '';

        var frag = prTpl.content.cloneNode(true);
        var article = frag.querySelector('.issue');
        article.id = 'pr-' + n;
        article.dataset.group = 'open';
        article.dataset.state = 'open';
        article.dataset.order = String(n);
        article.dataset.comments = '0';
        article.dataset.search = (title + ' ' + branch + ' ' + body).toLowerCase();

        var btn = article.querySelector('.issue__title');
        btn.textContent = title;
        btn.setAttribute('aria-controls', 'pr-' + n + '-detail');

        var meta = article.querySelector('.issue__meta');
        meta.textContent = '';
        var numEl = doc.createElement('span');
        numEl.className = 'num';
        numEl.textContent = '#' + n;
        var metaText = doc.createElement('span');
        metaText.textContent = '· открыт только что · @вы ·';
        var branchEl = doc.createElement('span');
        branchEl.className = 'pr__branch';
        branchEl.textContent = branch;
        var targetEl = doc.createElement('span');
        targetEl.textContent = '→ main';
        meta.append(numEl, metaText, branchEl, targetEl);

        var detail = article.querySelector('.issue__detail');
        detail.id = 'pr-' + n + '-detail';
        var p = detail.querySelector('p');
        if (p) p.textContent = body || 'Описание не добавлено — это демо-пул-реквест.';
        var cc = article.querySelector('[data-comments-count]');
        if (cc) cc.textContent = '0';

        list.prepend(article);
        afterCreate(prForm);
      });
    }

    apply();
  }

  /* ---------- 9. Explore: фильтры, поиск, подборки ---------- */
  function initExplore() {
    var list = doc.getElementById('explore-list');
    if (!list) return;
    var allRows = Array.prototype.slice.call(list.querySelectorAll('.trend-row'));
    var qInput = doc.getElementById('explore-q');
    var chips = Array.prototype.slice.call(doc.querySelectorAll('[data-lang-chip]'));
    var seg = doc.getElementById('explore-period');
    var countEl = doc.getElementById('explore-count');
    var emptyEl = doc.getElementById('explore-empty');
    var state = { q: '', lang: 'all', period: 'today', collection: null, collectionTitle: '' };

    /* Начальный запрос из адресной строки: explore.html?q=… */
    try {
      var q0 = new URLSearchParams(window.location.search).get('q');
      if (q0 && qInput) {
        qInput.value = q0;
        state.q = q0.trim().toLowerCase();
      }
    } catch (e) { /* старый браузер */ }

    function apply() {
      var shown = 0;
      allRows.forEach(function (row) {
        var text = (row.dataset.text || row.textContent || '').toLowerCase();
        var lang = row.dataset.lang || '';
        var langOk = state.lang === 'all' || lang === state.lang;
        var qOk = !state.q || text.indexOf(state.q) !== -1 || lang.toLowerCase().indexOf(state.q) !== -1;
        var colOk = !state.collection || state.collection.indexOf(row.dataset.slug) !== -1;
        var ok = langOk && qOk && colOk;
        row.hidden = !ok;
        if (ok) shown += 1;
      });
      sortTrendRows(list, state.period);
      if (countEl) {
        var suffix = state.collection ? ' · подборка «' + state.collectionTitle + '»' : '';
        countEl.textContent = 'Показано ' + shown + ' из ' + allRows.length + suffix;
      }
      if (emptyEl) emptyEl.hidden = shown !== 0;
    }

    function resetAll() {
      state.q = '';
      state.lang = 'all';
      state.period = 'today';
      state.collection = null;
      state.collectionTitle = '';
      if (qInput) qInput.value = '';
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.langChip === 'all')); });
      if (seg && seg.__segmented) {
        seg.__segmented.set('today');
      } else {
        if (seg) seg.querySelectorAll('.segmented__item').forEach(function (i) { i.setAttribute('aria-pressed', String(i.dataset.value === 'today')); });
        state.period = 'today';
        apply();
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.lang = chip.dataset.langChip || 'all';
        state.collection = null;
        state.collectionTitle = '';
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        apply();
      });
    });

    if (qInput) {
      qInput.addEventListener('input', function () {
        state.q = qInput.value.trim().toLowerCase();
        state.collection = null;
        state.collectionTitle = '';
        apply();
      });
    }
    if (seg) {
      seg.addEventListener('segmentchange', function (e) {
        state.period = e.detail.value;
        apply();
      });
    }

    doc.querySelectorAll('[data-collection]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.collection = (btn.dataset.collection || '').split(/\s+/).filter(Boolean);
        state.collectionTitle = btn.dataset.collectionTitle || 'подборка';
        state.lang = 'all';
        state.q = '';
        if (qInput) qInput.value = '';
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.langChip === 'all')); });
        apply();
        var trends = doc.getElementById('trends');
        if (trends) trends.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
      });
    });

    doc.querySelectorAll('[data-reset-explore]').forEach(function (btn) {
      btn.addEventListener('click', resetAll);
    });

    apply();
  }

  /* ---------- Запуск ---------- */
  function init() {
    initTheme();
    initSearch();
    initMenuBridge();
    initSheetReset();
    initRepoSheet();
    initHomeTrends();
    initRepoPage();
    initConsole();
    initExplore();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
