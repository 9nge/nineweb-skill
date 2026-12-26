# Компоненты: разметка и правила

Все стили компонентов уже лежат в `assets/tokens.css`, `assets/themes.css`, `assets/glass.css` и `assets/patterns.css`. Здесь — разметка, назначение и типичные ошибки. Живые примеры: `templates/index.html` (каталог), `templates/apple-aura.html` (лендинг), `templates/glass-lab.html` (стекло и кнопки шапки), остальные шаблоны в `templates/`. Классы можно переносить один в один; для React/Vue оборачивай ту же разметку в компоненты и не меняй имена классов без нужды.

Подключение на странице:

```html
<link rel="stylesheet" href="assets/tokens.css">
<link rel="stylesheet" href="assets/themes.css">
<link rel="stylesheet" href="assets/glass.css">
<link rel="stylesheet" href="assets/patterns.css">
…
<script src="assets/glass.js" defer></script>
<script src="assets/app.js" defer></script>
```

---

## 1. Плавающая навигация и стеклянная кнопка в шапке

```html
<header class="site-header" id="top">
  <nav class="floating-nav glass glass--edge glass--interactive" aria-label="Основная навигация" data-elevated="false">
    <a class="brand" href="#top" aria-label="AURA — на главную">
      <span class="brand__mark" aria-hidden="true">A</span> AURA
    </a>
    <ul class="nav-links">
      <li><a href="#sound">Звук</a></li>
      <li><a href="#features">Возможности</a></li>
      <li><a href="#start">Подписка</a></li>
    </ul>
    <div class="nav-actions">
      <a class="btn glass-btn glass-btn--accent glass-btn--nav glass--prism glass--interactive" href="#start">3 месяца бесплатно</a>
    </div>
    <button class="icon-btn nav-toggle" type="button" aria-expanded="false"
            aria-controls="mobile-menu" aria-label="Открыть меню">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
  </nav>
  <div class="mobile-menu glass glass--panel" id="mobile-menu" hidden>
    <a href="#sound">Звук</a>
    <a href="#features">Возможности</a>
    <a href="#start">Подписка</a>
    <div class="mobile-menu__sep" role="presentation"></div>
    <a class="btn glass-btn glass-btn--accent glass--prism glass--interactive" href="#start">3 месяца бесплатно</a>
  </div>
</header>
```

Правила:
- Одна плавающая капсула на страницу; максимум 4–5 ссылок + один CTA. Больше — переноси в меню.
- **Если шапка стеклянная, кнопка в ней — стеклянная:** `btn glass-btn glass-btn--accent glass-btn--nav glass--prism glass--interactive`. Варианты преломления: `glass--prism`, `glass--lens`, `glass--edge`, `glass--ripple`. Замена на обычный `btn btn--primary` в стеклянной шапке — нарушение (ловит `selfcheck.cjs`).
- Тема без стекла (`swiss`, `brutal`, `editorial`, `warm`, `zen`, `pop`, `noir`, `clay`, `terminal`, `kinetic`, `retro`, `luxe`): навигация `class="floating-nav nav--solid"`, кнопка обычная `btn btn--primary btn--sm`.
- `data-elevated` переключай по скроллу — это делает `app.js` (`window.scrollY > 8`).
- Кнопка меню — с `aria-expanded` и `aria-controls`; Esc закрывает меню и возвращает фокус на кнопку; клик по ссылке — закрывает. Всё это уже в `app.js` (`.nav-toggle[aria-controls]`).
- На ширине ≤ 880 px ссылки и CTA скрываются, показывается кнопка меню. Не прячь CTA бесследно: он остаётся в мобильном меню.
- Если навигация не нужна (одностраничный лонгрид), не ставь её ради галочки.

---

## 2. Кнопки и ссылки

```html
<button class="btn btn--primary btn--lg" type="button">Попробовать бесплатно</button>
<button class="btn btn--secondary" type="button">Подробнее</button>
<a class="btn btn--ghost" href="#sound">Как это работает <span aria-hidden="true">›</span></a>
<a class="btn glass-btn glass-btn--dark glass--lens glass--interactive btn--lg" href="#demo">Слушать</a>
<a class="btn glass-btn glass-btn--accent glass-btn--nav glass--prism glass--interactive" href="#start">Начать</a>
<a class="link-arrow" href="#features">Как это устроено</a>
```

- **Primary** — одно главное действие на экран (в Apple — синий `#0071e3`, pill, 48 px; `--lg` 56 px, `--sm` 36 px). В других темах форма и цвет берутся из темы.
- **Secondary** — второй по важности действие; не ставь две primary рядом без причины.
- **Ghost** — текстовая ссылка-действие, со стрелкой `›` для перехода к разделу.
- **Glass-btn** — стеклянная кнопка для стеклянной шапки и ярких сцен. Цвета: `glass-btn--accent`, `--light`, `--dark`, `--nav`; размеры `--sm`, `--lg`, `--block`; преломление `glass--prism` / `glass--lens` / `glass--edge` / `glass--ripple`. Требует `glass.css` + `glass.js`.
- **Нажатие увеличивает:** `.btn:active { transform: scale(1.045); }`, `.icon-btn:active { transform: scale(1.1); }` (уже в `tokens.css`). Текст кнопки растёт вместе с ней. Не переопределяй `:active` на `scale(0.9x)`.
- Переход на `:active` — 120 мс; не заменяй на `transition` по `hover`, который «залипает» на тач-экранах.
- Иконка-кнопка: `.icon-btn`, 44×44, обязательный `aria-label`; SVG внутри — `aria-hidden="true"`.
- Отключённая кнопка: `disabled` (стили уже есть) + пояснение рядом текстом, если причина неочевидна.

---

## 3. Бейдж, надзаголовок, тег, стикер

```html
<span class="badge"><span class="badge__dot"></span>AURA 2.0 · уже доступно</span>
<span class="badge badge--success"><span class="badge__dot"></span>Готово</span>
<span class="eyebrow">Почему AURA</span>
<span class="tag">33 шаблона</span>
<span class="sticker" style="--rot: -5deg;">Винил · Джаз</span>
```

- Бейдж — короткая метка (максимум 5–6 слов). Не превращай в ряд из пяти бейджей под заголовком.
- `.tag` — тема-зависимая метка (рамка, скругление, капс — из `themes.css`).
- `.sticker` — наклейка с поворотом `--rot`; уместна в `pop`, `brutal`, `retro`, `clay`, `warm`, `apple` (сдержанно).

---

## 4. Segmented control

```html
<div class="segmented segmented--glass" role="group" aria-label="Настроение">
  <span class="segmented__thumb" aria-hidden="true"></span>
  <button class="segmented__item" type="button" data-value="focus" aria-pressed="true">Фокус</button>
  <button class="segmented__item" type="button" data-value="evening" aria-pressed="false">Вечер</button>
  <button class="segmented__item" type="button" data-value="workout" aria-pressed="false">Тренировка</button>
</div>
```

- Обычный вариант — на серой подложке; `.segmented--glass` — поверх медиа (белый бегунок, тёмный текст активного).
- `app.js` сам ставит бегунок по `offsetLeft/offsetWidth`, переключает `aria-pressed`, пересчитывает при ресайзе и шлёт событие `segmentchange` (`detail: { value, item }`). Программно: `el.__segmented.set('evening')`.
- Если JS не загрузился, активный пункт всё равно читается по `aria-pressed="true"`, бегунок просто скрыт до `is-ready`.
- 2–4 пункта с короткими подписями. Для навигации по странице используй обычные ссылки, не сегмент.

---

## 5. Тумблер

```html
<label class="switch">
  <input type="checkbox" role="switch" checked>
  <span class="switch__track"><span class="switch__thumb"></span></span>
  Пространственный звук
</label>
```

- Настоящий `input` внутри `label` — работает с клавиатуры и скринридеров; визуал — 51×31, зелёный в положении «вкл».
- Подпись — действие или состояние, которое включает тумблер. Не «Да/Нет».
- Не используй тумблер для мгновенного действия-кнопки (отправки формы, удаления).

---

## 6. Поля и поиск

```html
<div class="field">
  <label for="email">Электронная почта</label>
  <input class="input" id="email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>
  <span class="field__hint">Без спама. Отписка в один клик.</span>
</div>

<form class="inline-form">
  <label class="sr-only" for="wait-email">Электронная почта</label>
  <input class="input" id="wait-email" name="email" type="email" placeholder="you@example.com" required>
  <button class="btn glass-btn glass-btn--accent glass--prism glass--interactive" type="submit">В лист ожидания</button>
  <p class="form-note" role="status" aria-live="polite">Это демо: письмо никуда не уйдёт.</p>
</form>
```

- У каждого поля — видимый `<label>` или `aria-label`. Placeholder — не замена подписи.
- Ошибка — `.field__error` под полем + `aria-invalid="true"` и `aria-describedby`; не только красной рамкой.
- Поиск — pill с иконкой слева; высота 48 px.
- Демо-формы не отправляются на несуществующий URL: `preventDefault()` + сообщение в `role="status"` (см. `luxe-hotel.html`).

---

## 7. Заголовок секции и сплиты

```html
<div class="section-head">
  <span class="eyebrow">Адаптивный звук</span>
  <h2 class="h2" id="room-title">Слышит комнату. И вас.</h2>
  <p class="lead">Одно-два предложения о выгоде.</p>
</div>

<div class="split">                 <!-- текст 5fr → медиа 7fr -->
  <div class="stack reveal">…</div>
  <div class="split__media">…</div>
</div>

<div class="split split--media-left"> <!-- медиа 7fr слева → текст 5fr справа -->
  <div class="stack reveal">…</div>
  <div class="split__media">…</div>
</div>
```

- `.section-head--center` — центрированный вариант для финального CTA и коротких блоков.
- Заголовок в сплите короче, чем на всю ширину: 3–6 слов. Без `<br>` внутри, если строка не помещается — уменьши кегль локально (как `.split .h2` в эталоне).
- Соседние сплиты чередуй: текст-слева → медиа-слева; в белой и серой полосах.
- На мобильном сплит складывается в одну колонку; медиа идёт после текста (в `split--media-left` порядок сбрасывается).

---

## 8. Stat strip — цифры без карточек

```html
<div class="stat-strip">
  <div class="stat"><span class="stat__value">0,2 с</span><span class="stat__label">на адаптацию под комнату</span></div>
  <div class="stat"><span class="stat__value">24 бит</span><span class="stat__label">звук без потерь</span></div>
  <div class="stat"><span class="stat__value">60 млн</span><span class="stat__label">треков и подкастов</span></div>
  <div class="stat"><span class="stat__value">0</span><span class="stat__label">рекламных вставок</span></div>
</div>
```

- 3–4 показателя. Значение — 36–56 px, табличные цифры; подпись — 15 px, вторичный цвет, до двух строк.
- Разделители — волосяные линии, не тени. Никаких иконок и цветных плашек в каждом столбце.
- На мобильном сетка 2×2 с верхней линией у второй строки.

---

## 9. Open list — плотный текстовый слой

```html
<ul class="open-list">
  <li>
    <span class="open-list__title"><span class="open-list__num">01</span>Умные плейлисты</span>
    <p class="open-list__text">Одно предложение пояснения.</p>
  </li>
  …
</ul>
```

- 4–6 строк. Слева название, справа описание; на мобильном — столбиком.
- Волосяные линии, ноль фона и тени. Это замена «сетке карточек» для возможностей, FAQ (если не нужен аккордеон), новостей и характеристик.

---

## 10. Плитки, bento, шаги, тикер

```html
<!-- Плитка (тема задаёт фон, рамку, тень, радиус) -->
<div class="tile">
  <span class="tile__kicker">Категория</span>
  <h3 class="tile__title">Заголовок плитки</h3>
  <p class="tile__text">Одно-два предложения.</p>
</div>
<!-- В bento есть цветные плитки: .tile--orange, --indigo, --lime, --ink, --sky -->

<!-- Bento-сетка 12 колонок -->
<div class="bento">
  <div class="tile b-7">…</div>
  <div class="tile b-5">…</div>
  <div class="tile b-4">…</div>
  <div class="tile b-8">…</div>
</div>

<!-- Шаги -->
<div class="steps">
  <div class="step"><span class="step__num">01</span><span class="step__title">Заголовок</span><span class="step__text">Пояснение.</span></div>
</div>

<!-- Тикер (бесконечная строка; дублируй .ticker__track для бесшовности) -->
<div class="ticker" aria-hidden="true">
  <div class="ticker__track"><span>МОУШН</span><span>//</span><span>БРЕНДИНГ</span><span>//</span></div>
  <div class="ticker__track"><span>МОУШН</span><span>//</span><span>БРЕНДИНГ</span><span>//</span></div>
</div>
```

- `.tile` — общая плитка; в `apple`, `swiss`, `editorial`, `zen`, `terminal`, `kinetic` её фон/рамка/тень задаёт тема, в `bento`/`clay`/`pop` она цветная. Не превращай плитки в 9 одинаковых белых карточек без стиля.
- `.bento` — 12 колонок; классы `b-2`…`b-12`, `b-row-2`. На ≤ 900 px схлопывается в 2 колонки.
- `.steps` / `.step` — 01 / 02 / 03 с верхней линией; хорошо работает на серой полосе.
- `.ticker` — декоративная бегущая строка; всегда `aria-hidden="true"`, `prefers-reduced-motion` её останавливает.

---

## 11. Визуалы, окно, телефон, терминал, код

```html
<div class="visual visual--aurora grain" style="aspect-ratio: 16 / 9;">
  <span class="visual__rings" aria-hidden="true"></span>
  <span class="visual__label glass glass--capsule">2026 — сегодня</span>
</div>

<div class="phone"><div class="phone__screen"><span class="phone__island" aria-hidden="true"></span>…</div></div>

<div class="window">
  <div class="window__bar"><span class="window__dots"><i></i><i></i><i></i></span><span class="window__title">demo.app</span></div>
  <div class="window__body">…</div>
</div>

<div class="terminal">
  <div class="terminal__bar"><span>forge</span><span>zsh</span></div>
  <div class="terminal__body"><span class="c-accent">$</span> forge build <span class="c-dim">— готово за 1,8 с</span></div>
</div>
```

- `.visual` — абстрактная сцена: `--aurora`, `--sunset`, `--ocean`, `--lime`, `--candy`, `--noir`, `--paper`, `--mesh`; слои `__glow`, `__rings`, `__grid`, `__label`; `.grain` добавляет зерно. Вместо стоковых фото — CSS-иллюстрации или `.window`/`.phone`/`.terminal`.
- `.window`, `.phone`, `.terminal` — мокапы; формы берутся из темы (`--window-radius`, `--window-border`, `--window-shadow`).
- `.code` — тёмный блок кода с подсветкой `.code__k/.code__s/.code__c/.code__f`; `.code-inline` — инлайн-код.
- Визуал с осмысленным содержимым подписывай `role="img"` + `aria-label`; декоративные слои — `aria-hidden="true"`.

---

## 12. Таблица сравнения, тарифы, FAQ

```html
<div class="compare-wrap">
  <table class="compare-table">
    <caption>Демо-тарифы вымышленного сервиса.</caption>
    <thead><tr><th scope="col">Возможность</th><th scope="col">Старт</th><th scope="col">Плюс</th></tr></thead>
    <tbody>
      <tr><th scope="row">Звук без потерь</th><td class="is-no">—</td><td class="is-yes">Да</td></tr>
      <tr><th scope="row">Цена в месяц</th><td class="num">0 ₽</td><td class="num">299 ₽</td></tr>
    </tbody>
  </table>
</div>

<div class="price-grid">
  <div class="price-col">
    <span class="price-col__name">Старт</span>
    <span class="price-col__price">0 ₽<small> / мес.</small></span>
    <p class="price-col__desc">Познакомиться со звуком.</p>
    <p>…</p>
    <a class="btn btn--secondary" href="#start">Начать</a>
  </div>
  <div class="price-col price-col--featured">…</div>
</div>

<div class="faq">
  <details open>
    <summary>Чем это отличается от обычного glassmorphism?</summary>
    <div class="faq__answer">Два-три предложения ответа.</div>
  </details>
</div>
```

- Таблица живёт прямо на холсте, без карточки вокруг; на узком экране — скролл внутри `.compare-wrap`. 5–6 строк и до 4 колонок.
- Тарифы: колонки разделены вертикальными линиями; выделен один тариф (`--featured`); кнопки выровнены по низу.
- FAQ — нативный `<details>`: доступен с клавиатуры и работает без JS; первый вопрос открыт, ответ — до 3 строк.

---

## 13. Стеклянная шторка (`<dialog>`), вкладки, копирование

```html
<button class="btn glass-btn glass-btn--accent glass--prism glass--interactive" type="button" data-sheet-open="demo-sheet">Открыть</button>

<dialog class="sheet" id="demo-sheet" aria-labelledby="sheet-title">
  <div class="sheet__panel">
    <button class="icon-btn sheet__close" type="button" data-sheet-close aria-label="Закрыть окно">…svg…</button>
    <div class="sheet__head">
      <h2 class="sheet__title" id="sheet-title">Попробовать</h2>
      <p class="sheet__text">Одно предложение.</p>
    </div>
    <form class="sheet__form">…</form>
  </div>
</dialog>

<div class="tabs" data-tabs>
  <div role="tablist" aria-label="Разделы">
    <button role="tab" id="tab-1" aria-controls="panel-1" aria-selected="true" type="button">Установка</button>
    <button role="tab" id="tab-2" aria-controls="panel-2" aria-selected="false" type="button">API</button>
  </div>
  <div role="tabpanel" id="panel-1" aria-labelledby="tab-1">…</div>
  <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden>…</div>
</div>

<button class="btn btn--secondary" type="button" data-copy="#install-cmd" data-copy-text="Скопировано">Скопировать</button>
```

- `app.js` открывает шторку по `[data-sheet-open="id"]`, закрывает по `[data-sheet-close]`, клику по фону и Esc (с анимацией `.is-closing` 280 мс), возвращает фокус. Панель — `.sheet__panel` (стекло, если тема стеклянная).
- Вкладки `[data-tabs]` работают с клавиатурой: стрелки ←/→, Home/End; переключают `aria-selected` и `hidden` у `tabpanel`.
- Копирование: `[data-copy="текст"]` или `[data-copy-target="#id"]`; кнопка меняет текст на `data-copy-text` / «Скопировано» и возвращает обратно через 1,6 с. Работает только при наличии буфера; деградация безопасная.

---

## 14. Футер

```html
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">…</div>
      <div class="footer-col"><h3>Продукт</h3><ul><li><a href="#sound">Адаптивный звук</a></li></ul></div>
      …
    </div>
    <div class="footer-bottom"><span>© 2026 …</span><span>…</span></div>
  </div>
</footer>
```

- Волосяная линия сверху, мелкий вторичный текст, 3 колонки ссылок + бренд.
- Никаких стеклянных панелей и CTA-баннеров в футере.
- Пустые ссылки не оставляй: `href="#top"` ведёт к началу страницы, а не `href="#"`.

---

## 15. Мелкие помощники

- `.reveal` + `--reveal-delay` — появление при скролле; `.js` на `<html>` добавляет `app.js`, поэтому без JS контент виден сразу. Не ставь `.reveal` на первый экран.
- `.sr-only` — текст только для скринридеров.
- `.skip-link` — «Перейти к содержанию» первым элементом `<body>`.
- `.divider` / `.divider--strong` / `.divider--thick`, `.sticky-aside`, `.tabular`, `.measure`, `.mono-label`, `.outline-text`, `.dropcap`, `.pullquote`, `.check-list`, `.feature-row`, `.logo-row`, `.icon-tile`.

---

## Чего не делать

- Не оборачивай каждую секцию в `section.card` с тенью (если тема не построена на плитках).
- Не ставь в стеклянную шапку обычную кнопку без `.glass-btn` и преломления.
- Не уменьшай кнопки на `:active` — нажатие в nineweb-skill увеличивает (`scale(1.045)`).
- Не используй три равные колонки с иконками «быстро / надёжно / удобно» без стиля.
- Не растягивай кнопку на всю ширину десктопа (только `.btn--block` в узких формах/шторках).
- Не дублируй одну и ту же primary-кнопку три раза в первом экране.
- Не делай текст серым на сером фоне ради «мягкости»: вторичный цвет — `--ink-secondary`, и только для необязательной информации.
