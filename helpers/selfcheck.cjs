#!/usr/bin/env node
'use strict';

/**
 * selfcheck.cjs — статический линтер nineweb-skill: доступность, адаптивность,
 * эвристики стиля (стекло, нажатие-увеличение, разнообразие тем).
 * Без зависимостей. Запуск:
 *   multitool-node --skill nineweb-skill selfcheck.cjs index.html [ещё файлы] [--json]
 * Код выхода: 0 — нет P0/P1; 1 — есть P0/P1; 2 — ошибка аргументов.
 */

const fs = require('fs');
const path = require('path');

const STYLES = ['apple', 'swiss', 'brutal', 'editorial', 'luxe', 'aero', 'bento', 'terminal', 'warm', 'zen', 'pop', 'noir', 'clay', 'neon', 'kinetic', 'retro'];

const argv = process.argv.slice(2);
const JSON_MODE = argv.includes('--json');
const files = argv.filter((a) => !a.startsWith('--'));

if (!files.length) {
  console.error('Использование: selfcheck.cjs <index.html> [ещё файлы или .css] [--json]');
  process.exit(2);
}

const isExternal = (v) => /^(https?:)?\/\//i.test(v) || /^data:/i.test(v);

function getAttr(tag, name) {
  const re = new RegExp('\\b' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i');
  const m = tag.match(re);
  return m ? (m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]) : null;
}

function lineOf(text, index) {
  if (index < 0) return 0;
  return text.slice(0, index).split('\n').length;
}

function firstClassToken(html, re) {
  const m = html.match(re);
  if (!m) return 'none';
  const t = (m[1] || '').trim().split(/\s+/).filter(Boolean)[0];
  return t || 'none';
}

// Отпечаток структуры: модель навигации + первый экран + порядок секций.
// Две страницы с одинаковым отпечатком — клон с другой темой (см. study-method.md).
function structureFingerprint(html) {
  const nav = firstClassToken(html, /<(?:header|nav|aside)\b[^>]*class=["']([^"']*)["']/i);
  const mainMatch = html.match(/<main\b[^>]*>/i);
  const mainHtml = mainMatch ? html.slice(html.indexOf(mainMatch[0])) : html;
  const hero = firstClassToken(mainHtml, /<(?:section|article|div)\b[^>]*class=["']([^"']*)["']/i);
  const sections = [...html.matchAll(/<section\b[^>]*class=["']([^"']*)["']/gi)]
    .map((m) => ((m[1] || '').trim().split(/\s+/)[0] || ''))
    .filter(Boolean);
  return { key: [nav, hero, sections.join('>')].join('|'), nav, hero };
}

function stripTags(s) {
  return s.replace(/<[^>]*>/g, ' ').replace(/&[a-z0-9#]+;/gi, ' ').replace(/\s+/g, ' ').trim();
}

function analyzeHtml(file, report) {
  const html = fs.readFileSync(file, 'utf8');
  const dir = path.dirname(file);
  const htmlClean = html.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));

  // Collect CSS: inline + linked local stylesheets (before scripts/styles are blanked out).
  // glassCss — только стили страницы, без библиотек стекла (glass.css / patterns.css):
  // по нему оценивается, не перегружена ли сама страница эффектами.
  const GLASS_LIBRARIES = new Set(['glass.css', 'patterns.css']);
  let css = '';
  let glassCss = '';
  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = styleRe.exec(htmlClean))) { css += '\n' + m[1]; glassCss += '\n' + m[1]; }

  const linkRe = /<link\b[^>]*>/gi;
  while ((m = linkRe.exec(htmlClean))) {
    const tag = m[0];
    const rel = (getAttr(tag, 'rel') || '').toLowerCase();
    const href = getAttr(tag, 'href');
    if (!href || !/stylesheet/.test(rel)) {
      if (href && isExternal(href) && /preconnect|dns-prefetch|stylesheet|font/i.test(rel || tag)) {
        if (/stylesheet|font|preload/i.test(rel) || /fonts\./i.test(href)) {
          report('P2', 'external-dep', 'внешний ресурс: ' + href.slice(0, 80) + ' — страница может не работать офлайн', lineOf(htmlClean, m.index));
        }
      }
      continue;
    }
    if (isExternal(href)) {
      report('P2', 'external-dep', 'внешний стиль: ' + href.slice(0, 80) + ' — проверьте работу офлайн', lineOf(htmlClean, m.index));
      continue;
    }
    const cssPath = path.resolve(dir, href.split(/[?#]/)[0]);
    if (!fs.existsSync(cssPath)) {
      report('P0', 'missing-css', 'не найден подключённый файл стилей: ' + href, lineOf(htmlClean, m.index));
    } else {
      const fileCss = fs.readFileSync(cssPath, 'utf8');
      css += '\n' + fileCss;
      if (!GLASS_LIBRARIES.has(path.basename(cssPath).toLowerCase())) glassCss += '\n' + fileCss;
    }
  }

  const scriptRe = /<script\b[^>]*>/gi;
  while ((m = scriptRe.exec(htmlClean))) {
    const src = getAttr(m[0], 'src');
    if (src && isExternal(src)) {
      report('P2', 'external-dep', 'внешний скрипт: ' + src.slice(0, 80) + ' — проверьте работу офлайн', lineOf(htmlClean, m.index));
    }
  }

  // Markup for tag checks: scripts and styles are blanked out (same line count),
  // so JS/CSS strings like '<dialog>' never look like real tags.
  const htmlNoComments = htmlClean
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (block) => block.replace(/[^\n]/g, ' '))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (block) => block.replace(/[^\n]/g, ' '));

  const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, '');

  // ---------- HTML checks ----------
  // Viewport
  const vp = htmlNoComments.match(/<meta\b[^>]*name=["']viewport["'][^>]*>/i);
  if (!vp) {
    report('P1', 'viewport', 'нет <meta name="viewport"> — мобильная вёрстка сломается', 0);
  } else if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/i.test(vp[0])) {
    report('P1', 'viewport-zoom', 'viewport запрещает масштабирование (user-scalable=no / maximum-scale=1)', lineOf(htmlNoComments, vp.index));
  }

  // lang / title / description
  if (!/<html\b[^>]*\blang\s*=/i.test(htmlNoComments)) {
    report('P2', 'lang', 'у <html> не указан lang — скринридеры неверно произносят текст', 0);
  }
  const htmlTag = (htmlNoComments.match(/<html\b[^>]*>/i) || [''])[0];
  const styleAttr = getAttr(htmlTag, 'data-style');
  if (styleAttr && !STYLES.includes(styleAttr)) {
    report('P2', 'data-style', 'неизвестный data-style="' + styleAttr + '": тема не применится. Доступно: ' + STYLES.join(', '), lineOf(htmlNoComments, htmlNoComments.indexOf(htmlTag)));
  }

  // Bento: сетка должна быть плотной, с плитками разных размеров (study-method.md §4)
  if (styleAttr === 'bento' && /class=["'][^"']*\bbento\b/i.test(htmlNoComments)) {
    const hasSpans = /class=["'][^"']*\b(?:b-(?:2|3|5|6|7|8|9)|bs-c[2346])\b/i.test(htmlNoComments) || /grid-column\s*:\s*span\s+[2-9]/.test(cssNoComments);
    if (!hasSpans) {
      report('P2', 'bento-spans', 'bento-сетка без плиток разных размеров — добавьте спаны (b-3, b-6, b-8) и grid-auto-flow: dense', 0);
    }
  }

  // Стеклянная шапка: кнопка в ней должна быть стеклянной (.glass-btn + glass--prism/--lens)
  const navGlassRe = /<nav\b[^>]*class=["']([^"']*)["'][^>]*>([\s\S]*?)<\/nav>/gi;
  while ((m = navGlassRe.exec(htmlNoComments))) {
    const tokens = m[1].split(/\s+/);
    const isGlassNav = tokens.includes('glass') || tokens.some((t) => t.startsWith('glass--') && !t.startsWith('glass-btn'));
    if (!isGlassNav) continue;
    const navBtnRe = /<a\b[^>]*class=["']([^"']*)["'][^>]*>/gi;
    let b;
    while ((b = navBtnRe.exec(m[2]))) {
      const bt = b[1].split(/\s+/);
      if (bt.includes('btn') && !bt.includes('glass-btn')) {
        report('P2', 'glass-nav-btn', 'в стеклянной шапке кнопка без .glass-btn — используйте btn glass-btn glass-btn--accent glass-btn--nav glass--prism glass--interactive', lineOf(htmlNoComments, m.index + b.index));
        break;
      }
    }
  }
  const titleM = htmlNoComments.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (!titleM || !stripTags(titleM[1])) {
    report('P2', 'title', 'пустой или отсутствующий <title>', 0);
  } else if (stripTags(titleM[1]).length > 70) {
    report('P2', 'title-length', '<title> длиннее 70 символов — обрежется в выдаче', lineOf(htmlNoComments, titleM.index));
  }
  if (!/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']{20,}/i.test(htmlNoComments) &&
      !/<meta\b[^>]*content=["'][^"']{20,}["'][^>]*name=["']description["']/i.test(htmlNoComments)) {
    report('P2', 'meta-description', 'нет meta description (20+ символов)', 0);
  }

  // H1
  const h1s = [...htmlNoComments.matchAll(/<h1\b/gi)];
  if (h1s.length === 0) report('P1', 'h1', 'на странице нет <h1>', 0);
  if (h1s.length > 1) report('P1', 'h1', 'на странице ' + h1s.length + ' тега <h1> — должен быть один', lineOf(htmlNoComments, h1s[1].index));

  // Buttons without accessible name
  const buttonRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
  while ((m = buttonRe.exec(htmlNoComments))) {
    const attrs = m[1];
    if (/\b(aria-label|aria-labelledby|title)\s*=/i.test(attrs)) continue;
    if (!stripTags(m[2])) {
      report('P1', 'button-name', 'кнопка без текста и без aria-label (иконочная кнопка должна иметь доступное имя)', lineOf(htmlNoComments, m.index));
    }
  }

  // Links without accessible name
  const aRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  while ((m = aRe.exec(htmlNoComments))) {
    const attrs = m[1];
    if (/\b(aria-label|aria-labelledby|title)\s*=/i.test(attrs)) continue;
    const inner = m[2];
    const hasImgAlt = /<img\b[^>]*\balt=["'][^"']+["']/i.test(inner);
    if (!stripTags(inner) && !hasImgAlt) {
      report('P1', 'link-name', 'ссылка без текста и без aria-label', lineOf(htmlNoComments, m.index));
    }
  }

  // Images
  const imgRe = /<img\b([^>]*)>/gi;
  let imgCount = 0;
  let imgNoDims = 0;
  while ((m = imgRe.exec(htmlNoComments))) {
    imgCount++;
    const attrs = m[1];
    if (!/\balt\s*=/i.test(attrs)) {
      report('P1', 'img-alt', '<img> без alt (для декоративного используйте alt="")', lineOf(htmlNoComments, m.index));
    }
    const hasDims = /\bwidth\s*=/.test(attrs) && /\bheight\s*=/.test(attrs) || /\baspect-ratio\b/.test(attrs);
    if (!hasDims) imgNoDims++;
  }
  if (imgNoDims > 0 && !/aspect-ratio\s*:/.test(cssNoComments)) {
    report('P2', 'img-dims', imgCount + ' <img> без width/height и без aspect-ratio в CSS — возможен сдвиг макета (CLS)', 0);
  }

  // Inputs
  const labelsFor = new Set([...htmlNoComments.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/gi)].map((x) => x[1]));
  const inputRe = /<(input|select|textarea)\b([^>]*)>/gi;
  while ((m = inputRe.exec(htmlNoComments))) {
    const attrs = m[2];
    const type = (getAttr(m[0], 'type') || '').toLowerCase();
    if (m[1].toLowerCase() === 'input' && /^(hidden|submit|button|reset|image)$/.test(type)) continue;
    if (/\b(aria-label|aria-labelledby|title)\s*=/i.test(attrs)) continue;
    const id = getAttr(m[0], 'id');
    const before = htmlNoComments.slice(Math.max(0, m.index - 500), m.index);
    const lastOpen = before.lastIndexOf('<label');
    const lastClose = before.lastIndexOf('</label>');
    const wrapped = lastOpen > lastClose;
    if (!(id && labelsFor.has(id)) && !wrapped) {
      report('P1', 'field-label', 'поле <' + m[1].toLowerCase() + '> без <label for>, aria-label или обёртки <label>', lineOf(htmlNoComments, m.index));
    }
  }

  // Dialog naming
  const dialogRe = /<dialog\b([^>]*)>/gi;
  while ((m = dialogRe.exec(htmlNoComments))) {
    if (!/\b(aria-label|aria-labelledby)\s*=/i.test(m[1])) {
      report('P2', 'dialog-name', '<dialog> без aria-label/aria-labelledby', lineOf(htmlNoComments, m.index));
    }
  }

  // target=_blank without rel=noopener
  const blankRe = /<a\b([^>]*target=["']_blank["'][^>]*)>/gi;
  while ((m = blankRe.exec(htmlNoComments))) {
    if (!/rel=["'][^"']*(noopener|noreferrer)/i.test(m[1])) {
      report('P2', 'target-blank', 'target="_blank" без rel="noopener"', lineOf(htmlNoComments, m.index));
    }
  }

  // Duplicate ids
  const idMatches = [...htmlNoComments.matchAll(/\bid=["']([^"']+)["']/gi)];
  const idCount = new Map();
  for (const im of idMatches) idCount.set(im[1], (idCount.get(im[1]) || 0) + 1);
  for (const [id, n] of idCount) if (n > 1) report('P1', 'duplicate-id', 'повторяется id="' + id + '" (' + n + ' раз)', 0);

  // Hash anchors -> ids
  const anchorRe = /<a\b[^>]*href=["']#([^"']+)["']/gi;
  while ((m = anchorRe.exec(htmlNoComments))) {
    const target = m[1].split(/[?]/)[0];
    if (target && !idCount.has(target)) {
      report('P2', 'dead-anchor', 'якорная ссылка #' + target + ' не находит элемент с таким id', lineOf(htmlNoComments, m.index));
    }
  }
  if (/href=["']#["']/i.test(htmlNoComments)) {
    report('P2', 'placeholder-href', 'есть ссылки href="#" — заглушки; замените на реальный маршрут или <button>', 0);
  }
  if (/lorem\s+ipsum/i.test(htmlNoComments)) {
    report('P2', 'lorem', 'на странице «Lorem ipsum» — замените на реалистичный контент', 0);
  }

  return { html, css: cssNoComments, glassCss: glassCss.replace(/\/\*[\s\S]*?\*\//g, ''), hasHtml: true, fingerprint: structureFingerprint(htmlNoComments) };
}

function analyzeCss(source, report, { inline = false, standalone = false, glassCss = null } = {}) {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '');

  const hasAnim = /(?:^|[;{\s])(transition|animation)\s*:|@keyframes/i.test(css);
  if (hasAnim && !/prefers-reduced-motion/.test(css)) {
    report('P1', 'reduced-motion', 'есть transition/animation, но нет @media (prefers-reduced-motion: reduce)', 0);
  }

  // Число эффектов стекла на самой странице: без библиотечных glass.css / patterns.css
  const glassSource = glassCss !== null ? glassCss : css;
  const glassUses = (glassSource.match(/(?:^|[;{\s])backdrop-filter\s*:\s*(?!none)[^;}]+/g) || []).length;
  if (glassUses > 0) {
    if (!/prefers-reduced-transparency/.test(css)) {
      report('P1', 'reduced-transparency', 'backdrop-filter используется, но нет @media (prefers-reduced-transparency: reduce)', 0);
    }
    if (!/prefers-contrast/.test(css)) {
      report('P2', 'prefers-contrast', 'нет @media (prefers-contrast: more) — контрастные настройки не учтены', 0);
    }
    if (glassUses > 10) {
      report('P2', 'glass-overuse', 'backdrop-filter объявлен ' + glassUses + ' раз в стилях страницы — проверьте, что стекло только на функциональном слое', 0);
    }
  }

  // :focus-visible — проверка уровня страницы; для одиночного .css её не требуем
  if (!standalone && !/:focus-visible/.test(css)) {
    report('P1', 'focus-visible', 'нет ни одного правила :focus-visible — фокус с клавиатуры не виден', 0);
  }
  if (/outline\s*:\s*(none|0)\b/i.test(css)) {
    report('P2', 'outline-none', 'встречается outline: none/0 — допустимо только с заменой (box-shadow/рамка) и не для :focus-visible', 0);
  }
  if (/(?:^|[;{\s])transition\s*:\s*all\b/i.test(css)) {
    report('P2', 'transition-all', 'transition: all — перечисляйте свойства явно', 0);
  }
  // Нажатие в nineweb-skill увеличивает кнопку (scale(1.045)), а не уменьшает
  const pressDown = css.match(/:active[^{}]*\{[^}]*transform\s*:\s*[^;}]*\bscale\(\s*(?:0?\.\d+|0)\b/);
  if (pressDown) {
    const pos = css.indexOf(pressDown[0]);
    report('P1', 'press-scale-down', ':active уменьшает элемент (scale < 1) — в nineweb-skill кнопка и её текст при нажатии увеличиваются: transform: scale(1.045) из tokens.css', lineOf(css, pos));
  }
  if (/\b100vw\b/.test(css)) {
    report('P2', '100vw', '100vw может вызвать горизонтальный скролл из-за полосы прокрутки; используйте 100%', 0);
  }
  if (/@import\s+(?:url\()?["']?https?:/i.test(css)) {
    report('P2', 'external-dep', '@import внешних стилей — проверьте работу офлайн', 0);
  }
  if (!inline && /@media\s*\(/.test(css) && !/prefers-reduced-motion/.test(css)) {
    report('P1', 'reduced-motion', 'анимации/переходы без prefers-reduced-motion', 0);
  }
}

function checkFile(file) {
  const findings = [];
  let pos = 0;
  const report = (sev, id, msg, line) => findings.push({ sev, id, msg, line: line || 0, order: pos++ });
  let exists = true;
  let abs = file;
  let fingerprint = null;

  try {
    abs = path.resolve(file);
    if (!fs.existsSync(abs)) {
      report('P0', 'file', 'файл не найден: ' + file, 0);
      return { file, findings, exists: false, fingerprint: null };
    }
    const ext = path.extname(abs).toLowerCase();
    if (ext === '.css') {
      analyzeCss(fs.readFileSync(abs, 'utf8'), report, { standalone: true });
    } else {
      const res = analyzeHtml(abs, report);
      fingerprint = res.fingerprint;
      analyzeCss(res.css, report, { glassCss: res.glassCss });
      if (res.html && /<button\b/i.test(res.html) && !/:active\b/.test(res.css)) {
        report('P2', 'active-state', 'у кнопок нет :active-отклика (в nineweb-skill нажатие увеличивает: transform: scale(1.045))', 0);
      }
    }
  } catch (err) {
    report('P0', 'read', 'не удалось прочитать файл: ' + err.message, 0);
    exists = false;
  }
  return { file: abs, findings, exists, fingerprint };
}

const sevRank = { P0: 0, P1: 1, P2: 2 };
const results = files.map(checkFile);

// Детектор структуры-клона: у двух страниц совпадают модель навигации, первый экран
// и порядок секций — значит, это один и тот же каркас, перекрашенный другой темой.
for (let i = 0; i < results.length; i++) {
  for (let j = 0; j < i; j++) {
    const a = results[i].fingerprint;
    const b = results[j].fingerprint;
    if (a && b && a.key === b.key && a.key !== 'none|none|') {
      results[i].findings.push({
        sev: 'P1',
        id: 'structure-clone',
        msg: 'тот же каркас, что у ' + path.basename(results[j].file) + ' (навигация: ' + a.nav + ', первый экран: ' + a.hero + ') — смените модель навигации или первого экрана (references/study-method.md)',
        line: 0,
        order: 1000 + results[i].findings.length
      });
      break;
    }
  }
}

const all = results.flatMap((r) => r.findings);
const counts = { P0: 0, P1: 0, P2: 0 };
for (const f of all) counts[f.sev]++;
const score = Math.max(0, 100 - counts.P0 * 25 - counts.P1 * 8 - counts.P2 * 2);
const ok = counts.P0 === 0 && counts.P1 === 0;

if (JSON_MODE) {
  console.log(JSON.stringify({ ok, score, counts, results }, null, 2));
} else {
  console.log('selfcheck · nineweb-skill');
  for (const r of results) {
    console.log('\nФайл: ' + r.file);
    const list = r.findings.slice().sort((a, b) => sevRank[a.sev] - sevRank[b.sev] || a.order - b.order);
    if (!list.length) {
      console.log('  Замечаний нет — P0/P1/P2 чисто.');
      continue;
    }
    for (const f of list) {
      const line = f.line ? 'строка ' + f.line + ' · ' : '';
      console.log('  [' + f.sev + '] ' + f.id + ': ' + line + f.msg);
    }
  }
  console.log('\nИтого: P0 ' + counts.P0 + ' · P1 ' + counts.P1 + ' · P2 ' + counts.P2 + ' · оценка ' + score + '/100 — ' + (ok ? 'ок' : 'нужны исправления'));
  if (!ok) console.log('Исправьте P0/P1 и запустите проверку снова. Полный чек-лист — references/checklist.md.');
}

process.exit(ok ? 0 : 1);
