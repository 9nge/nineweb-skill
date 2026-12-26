#!/usr/bin/env node
'use strict';

/**
 * scaffold.cjs — разворачивает каркас сайта nineweb-skill в папке проекта.
 * Запуск:
 *   multitool-node --skill nineweb-skill scaffold.cjs <папка> [опции]
 * Опции:
 *   --blank            пустой скелет (режим по умолчанию)
 *   --template <имя>   вид-образец из templates/ для изучения (не форма для копирования)
 *   --theme <стиль>    переопределить data-style: apple | swiss | brutal | editorial | luxe |
 *                      aero | bento | terminal | warm | zen | pop | noir | clay | neon | kinetic | retro
 *   --catalog          скопировать templates/index.html и все шаблоны (для просмотра каталога)
 *   --gallery          дополнительно скопировать assets/gallery.html
 *   --force            перезаписывать существующие файлы
 *   --list             показать список шаблонов и выйти
 * assets/ (tokens.css, themes.css, glass.css, patterns.css, app.js, glass.js) копируются всегда.
 */

const fs = require('fs');
const path = require('path');

const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith('--')));
const positional = argv.filter((a) => !a.startsWith('--'));

function flagValue(name) {
  const i = argv.indexOf(name);
  if (i === -1) return null;
  const v = argv[i + 1];
  return v && !v.startsWith('--') ? v : null;
}

const rootDir = path.join(__dirname, '..');
const assetsDir = path.join(rootDir, 'assets');
const templatesDir = path.join(rootDir, 'templates');

const STYLES = ['apple', 'swiss', 'brutal', 'editorial', 'luxe', 'aero', 'bento', 'terminal', 'warm', 'zen', 'pop', 'noir', 'clay', 'neon', 'kinetic', 'retro'];
const ASSET_FILES = ['tokens.css', 'themes.css', 'glass.css', 'patterns.css', 'app.js', 'glass.js'];

function listTemplates() {
  if (!fs.existsSync(templatesDir)) return [];
  return fs.readdirSync(templatesDir)
    .filter((f) => f.endsWith('.html') && f !== 'index.html')
    .sort()
    .map((f) => {
      const raw = fs.readFileSync(path.join(templatesDir, f), 'utf8');
      const style = (raw.match(/<html[^>]*data-style="([^"]+)"/) || [])[1] || '—';
      const title = (raw.match(/<title>([^<]+)<\/title>/) || [])[1] || f;
      return { file: f, name: f.replace(/\.html$/, ''), style, title };
    });
}

if (flags.has('--list')) {
  const list = listTemplates();
  console.log('Виды-эталоны и витрины nineweb-skill (' + list.length + '):');
  for (const t of list) console.log('  ' + t.name.padEnd(22) + ' ' + t.style.padEnd(10) + ' ' + t.title);
  console.log('\nЭто образцы для разбора, а не формы для копирования: соберите свой вид по references/study-method.md.');
  console.log('Стили: ' + STYLES.join(' · '));
  process.exit(0);
}

const targetArg = positional[0];
if (!targetArg) {
  console.error('Использование: scaffold.cjs <папка> [--template <имя>] [--theme <стиль>] [--blank] [--catalog] [--gallery] [--force] [--list]');
  process.exit(2);
}

const WITH_CATALOG = flags.has('--catalog');
const WITH_GALLERY = flags.has('--gallery');
const FORCE = flags.has('--force');
const themeArg = flagValue('--theme');
const templateArg = flagValue('--template');
/* По умолчанию — пустой скелет: вид-образец берётся только явным --template
   и служит для изучения, а не формой для копирования. */
const BLANK = flags.has('--blank') || (!templateArg && !WITH_CATALOG);

if (themeArg && !STYLES.includes(themeArg)) {
  console.error('Неизвестная тема «' + themeArg + '». Доступно: ' + STYLES.join(', '));
  process.exit(2);
}

let templateName = templateArg || '';
templateName = templateName.replace(/\\/g, '/').split('/').pop().replace(/\.html$/i, '');
const templateFile = path.join(templatesDir, templateName + '.html');
if (!BLANK && !WITH_CATALOG && !fs.existsSync(templateFile)) {
  console.error('Вид «' + templateName + '» не найден в templates/. Запустите scaffold.cjs <папка> --list');
  process.exit(2);
}

const targetDir = path.resolve(process.cwd(), targetArg);

function copyIfNeeded(src, dest, label, transform) {
  if (!fs.existsSync(src)) {
    return { status: 'error', note: 'исходник не найден: ' + src };
  }
  const srcContent = transform ? transform(fs.readFileSync(src, 'utf8')) : null;
  if (fs.existsSync(dest)) {
    const same = transform
      ? fs.readFileSync(dest, 'utf8') === srcContent
      : fs.readFileSync(dest).equals(fs.readFileSync(src));
    if (same) return { status: 'skip', note: label + ': уже актуален' };
    if (!FORCE) return { status: 'skip', note: label + ': уже существует, не трогаю (нужен --force, чтобы перезаписать)' };
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (transform) fs.writeFileSync(dest, srcContent, 'utf8');
  else fs.copyFileSync(src, dest);
  return { status: 'ok', note: label + ': создан' };
}

function writeIfNeeded(content, dest, label) {
  if (fs.existsSync(dest) && !FORCE) {
    const same = fs.readFileSync(dest, 'utf8') === content;
    return { status: 'skip', note: same ? label + ': уже актуален' : label + ': уже существует, не трогаю (нужен --force)' };
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content, 'utf8');
  return { status: 'ok', note: label + ': создан' };
}

const blankHtml = `<!doctype html>
<html lang="ru" data-style="apple" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Название проекта</title>
  <meta name="description" content="Короткое описание страницы в одном-двух предложениях.">
  <link rel="stylesheet" href="assets/tokens.css">
  <link rel="stylesheet" href="assets/themes.css">
  <link rel="stylesheet" href="assets/glass.css">
  <link rel="stylesheet" href="assets/patterns.css">
  <style>
    /* Стили конкретной страницы. Общие токены и компоненты — в assets/. */
    .hero { padding-block: clamp(48px, 8vw, 104px) clamp(56px, 8vw, 112px); }
    .hero__copy { max-width: 900px; display: flex; flex-direction: column; gap: 22px; }
    .hero__title { font-size: clamp(3rem, 8vw, 6.5rem); line-height: 1; letter-spacing: -0.04em; }
  </style>
</head>
<body>
<a class="skip-link" href="#main">Перейти к содержанию</a>

<header class="site-header" id="top">
  <nav class="floating-nav glass glass--edge glass--interactive" aria-label="Основная навигация" data-elevated="false">
    <a class="brand" href="#top" aria-label="Бренд — на главную">
      <span class="brand__mark" aria-hidden="true">A</span> Бренд
    </a>
    <ul class="nav-links">
      <li><a href="#features">Возможности</a></li>
      <li><a href="#start">Начать</a></li>
    </ul>
    <div class="nav-actions">
      <a class="btn glass-btn glass-btn--accent glass-btn--nav glass--prism glass--interactive" href="#start">Попробовать</a>
    </div>
    <button class="icon-btn nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Открыть меню">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
  </nav>
  <div class="mobile-menu glass glass--panel" id="mobile-menu" hidden>
    <a href="#features">Возможности</a>
    <a href="#start">Начать</a>
    <div class="mobile-menu__sep" role="presentation"></div>
    <a class="btn glass-btn glass-btn--accent glass--prism glass--interactive" href="#start">Попробовать</a>
  </div>
</header>

<main id="main">
  <section class="hero" aria-labelledby="hero-title">
    <div class="container">
      <div class="hero__copy">
        <span class="badge"><span class="badge__dot"></span>Скоро</span>
        <h1 class="display hero__title" id="hero-title">Замените на главную мысль страницы.</h1>
        <p class="lead">Одно-два предложения о том, что получает человек. Конкретно, без воды.</p>
        <div class="cluster-lg">
          <a class="btn btn--primary btn--lg" href="#start">Основное действие</a>
          <a class="btn btn--ghost btn--lg" href="#features">Узнать больше <span aria-hidden="true">›</span></a>
        </div>
      </div>
    </div>
  </section>

  <!-- Дальше секции по чертежу из references/blueprints.md:
       полоса .band--alt, сплит 5/7, тёмная сцена .band--dark, .open-list, CTA.
       Сменить направление: <html data-style="swiss|brutal|editorial|luxe|aero|bento|terminal|warm|zen|pop|noir|clay|neon|kinetic|retro"> -->
  <section class="band band--alt" id="features" aria-labelledby="features-title">
    <div class="container">
      <div class="section-head">
        <span class="eyebrow">Возможности</span>
        <h2 class="h2" id="features-title">Заголовок секции</h2>
        <p class="lead">Короткий лид.</p>
      </div>
    </div>
  </section>

  <section class="band" id="start" aria-labelledby="start-title">
    <div class="container container--narrow">
      <div class="section-head section-head--center">
        <span class="eyebrow">Начать</span>
        <h2 class="h2" id="start-title">Финальный призыв</h2>
        <p class="lead">Одно предложение и одно действие.</p>
        <div class="cluster-lg" style="justify-content: center;">
          <a class="btn btn--primary btn--lg" href="#top">Основное действие</a>
        </div>
      </div>
    </div>
  </section>
</main>

<footer class="site-footer">
  <div class="container">
    <div class="footer-bottom" style="margin-top: 0; border-top: 0; padding-top: 0;">
      <span>© 2026 Бренд. Демо-страница.</span>
      <span>Собрано на nineweb-skill</span>
    </div>
  </div>
</footer>

<script src="assets/glass.js" defer></script>
<script src="assets/app.js" defer></script>
</body>
</html>
`;

try {
  fs.mkdirSync(targetDir, { recursive: true });
} catch (err) {
  console.error('Не удалось создать папку ' + targetDir + ': ' + err.message);
  process.exit(1);
}

const steps = [];

/* Каталог: копируем шаблоны и assets как есть — относительные пути ../assets уже работают. */
if (WITH_CATALOG) {
  const tplTarget = path.join(targetDir, 'templates');
  const assetTarget = path.join(targetDir, 'assets');
  for (const file of ASSET_FILES) {
    steps.push(copyIfNeeded(path.join(assetsDir, file), path.join(assetTarget, file), 'assets/' + file));
  }
  const files = fs.existsSync(templatesDir) ? fs.readdirSync(templatesDir).filter((f) => f.endsWith('.html')) : [];
  for (const f of files) {
    steps.push(copyIfNeeded(path.join(templatesDir, f), path.join(tplTarget, f), 'templates/' + f));
  }
  console.log('scaffold · nineweb-skill · каталог');
  console.log('Папка: ' + targetDir);
  for (const s of steps) console.log('  ' + (s.status === 'ok' ? '✓' : s.status === 'skip' ? '•' : '✗') + ' ' + s.note);
  console.log('\nОткройте ' + path.join(tplTarget, 'index.html') + ' — каталог шаблонов.');
  process.exit(steps.some((s) => s.status === 'error') ? 1 : 0);
}

/* Обычный режим: assets/ рядом со страницей. */
for (const file of ASSET_FILES) {
  steps.push(copyIfNeeded(path.join(assetsDir, file), path.join(targetDir, 'assets', file), 'assets/' + file));
}

if (BLANK) {
  // В пустом скелете themeArg уже подставляется. В шаблоне — ниже.
  const html = themeArg ? blankHtml.replace('data-style="apple"', 'data-style="' + themeArg + '"') : blankHtml;
  steps.push(writeIfNeeded(html, path.join(targetDir, 'index.html'), 'index.html (пустой скелет)'));
} else {
  steps.push(copyIfNeeded(
    templateFile,
    path.join(targetDir, 'index.html'),
    'index.html (шаблон ' + templateName + ')',
    (raw) => {
      let out = raw.replace(/(["'(])\.\.\/assets\//g, '$1assets/');
      if (themeArg) out = out.replace(/data-style="[^"]*"/, 'data-style="' + themeArg + '"');
      return out;
    }
  ));
}

if (WITH_GALLERY) {
  steps.push(copyIfNeeded(path.join(assetsDir, 'gallery.html'), path.join(targetDir, 'gallery.html'), 'gallery.html (галерея компонентов)'));
}

console.log('scaffold · nineweb-skill');
console.log('Папка: ' + targetDir);
for (const s of steps) console.log('  ' + (s.status === 'ok' ? '✓' : s.status === 'skip' ? '•' : '✗') + ' ' + s.note);

const failed = steps.some((s) => s.status === 'error');
if (failed) {
  console.error('Есть ошибки копирования — проверьте установку навыка.');
  process.exit(1);
}

console.log('\nДальше:');
console.log('  1. Заполните паспорт страницы (7 слоёв) по references/study-method.md и соберите свой каркас.');
console.log('  2. Сменить тему: data-style на <html> (' + STYLES.join(', ') + ').');
console.log('  3. Виды-эталоны для разбора: scaffold.cjs <папка> --list  ·  атлас: scaffold.cjs <папка> --catalog');
console.log('  4. Проверка: multitool-node --skill nineweb-skill selfcheck.cjs ' + path.join(targetDir, 'index.html'));
