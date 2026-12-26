# nineweb-skill — сайты, которые не выглядят как ИИ-шаблон

EN · [English version](README.en.md)

Скилл для ИИ-ассистента, который учит **собирать сайт, а не копировать шаблон**: изучить бриф → заполнить паспорт страницы из 7 слоёв → подобрать приёмы → собрать собственную архитектуру → проверить.

Внутри — 16 визуальных направлений (`data-style`), **11 видов-эталонов в языке Apple / Liquid Glass**, 15 дополнительных тем-палитр, библиотека приёмов, витрина стекла с преломлением, токены и компоненты, скрипты `scaffold` и `selfcheck`, а в папке [`examples/`](examples/) — готовый пример: учебный клон GitHub, собранный по методу скилла.

> Шаблон — это анатомический образец для изучения, а не форма для копирования. Страница, отличающаяся от образца только цветом и шрифтом, — ИИ-слоп.

## Что внутри

| Путь | Что это |
|---|---|
| `SKILL.md` | Инструкция для агента: три режима (Build / Redesign / Review), процесс из 8 шагов, правила P0, анти-слоп |
| `references/` | Метод: `study-method.md` (паспорт страницы), `moves.md` (приёмы), `design-language.md`, `style-directions.md`, `liquid-glass-web.md`, `components.md`, `blueprints.md`, `motion.md`, `checklist.md`, `sources.md` |
| `assets/` | `tokens.css` + `themes.css` (16 тем), `glass.css` + `glass.js` (преломление), `apple-skin.css`, `patterns.css` + `app.js`, галерея компонентов и превью |
| `templates/` | Атлас видов, витрина стекла и 11 видов-эталонов со скриншотами 1440×900 |
| `examples/` | Пример по методу скилла: клон GitHub на 5 страниц + скриншоты |
| `helpers/` | `scaffold.cjs` — каркас сайта, `selfcheck.cjs` — статический линтер (доступность, стекло, нажатие-увеличение, клон структуры) |

## 11 видов-эталонов (Apple / Liquid Glass)

Все виды выполнены в языке Apple (`data-style="apple"`: SF-типографика, холст `#fff` / `#f5f5f7`, один синий акцент `#0071e3`, Liquid Glass на функциональном слое). Различает их архитектура — её и изучают.

| Вид | Тип | Навигация / первый экран / сетка |
|---|---|---|
| `apple-aura.html` | Продукт | `floating-capsule` / `stage-showcase` / `split-panels` |
| `bento-summary.html` | Дашборд | `top-bar` / `bento-dashboard` / `dense-bento` |
| `editorial-gazette.html` | Статья | `masthead` / `editorial-lead` / `gazette-columns` |
| `swiss-index.html` | Портфолио | `side-rail` / `poster-type` / `numeric-rail` |
| `luxe-hotel.html` | Отель | `overlay-menu` + `bottom bar` / `full-bleed` / `full-bleed-stack` |
| `terminal-forge.html` | Инструмент | `ide-tabs` / `ide-pane` / `window-stack` |
| `kinetic-pulse.html` | Студия | `edge-vertical` / `poster-type` / `full-bleed-stack` |
| `retro-records.html` | Маркет | `ticket` / `ticket-stub` / `shelf` |
| `noir-cinema.html` | Кино | `timecode` / `letterbox` / `timetable` |
| `zen-house.html` | Дом | `index-only` / `plates` / `plate-gallery` |
| `aero-desktop.html` | Плеер | `desktop-menubar` + `bottom-dock` / `desktop-window` / `window-stack` |

Открыть атлас: [`templates/index.html`](templates/index.html). Витрина стекла: [`templates/glass-lab.html`](templates/glass-lab.html).

## 15 дополнительных тем-палитр

`themes.css` через `data-style` на `<html>`: `swiss`, `brutal`, `editorial`, `luxe`, `aero`, `bento`, `terminal`, `warm`, `zen`, `pop`, `noir`, `clay`, `neon`, `kinetic`, `retro`. Тема меняет не только цвет, но и форму компонентов — кнопок, плиток, радиусов.

## Установка

Скопируйте папку скилла в глобальную папку навыков MultiTool:

- Windows: `%USERPROFILE%\.config\gigatool\skills\nineweb-skill`
- macOS / Linux: `~/.config/gigatool/skills/nineweb-skill`

Либо в проект: `<проект>/.opencode/skills/nineweb-skill`. После копирования перезапустите приложение.

## Команды

```bash
# 1. Каркас: assets/ + минимальный скелет (или вид-образец для изучения)
multitool-node --skill nineweb-skill scaffold.cjs ./my-site --blank
multitool-node --skill nineweb-skill scaffold.cjs ./my-site --blank --theme swiss
multitool-node --skill nineweb-skill scaffold.cjs ./study --template bento-summary
multitool-node --skill nineweb-skill scaffold.cjs ./catalog --catalog
multitool-node --skill nineweb-skill scaffold.cjs . --list

# 2. Статическая проверка: P0/P1/P2, exit code 1 при P0/P1
multitool-node --skill nineweb-skill selfcheck.cjs ./my-site/index.html
```

Если `multitool-node --skill` пишет, что скрипт не найден, запустите файл напрямую: `node helpers/selfcheck.cjs <файл>`.

`selfcheck.cjs` проверяет: один H1, viewport, alt, подписи полей, `aria-label` у иконочных кнопок, `:focus-visible`, `prefers-reduced-motion/transparency`, `prefers-contrast`, внешние зависимости, `data-style`, стеклянную кнопку в стеклянной шапке, запрет `scale(0.9x)` на `:active`, плотность bento, `structure-clone` (одинаковый каркас у двух файлов) и мёртвые якоря.

## Пример: клон GitHub на методе скилла

[`examples/github-clone/`](examples/github-clone/) — учебный клон GitHub, собранный не из шаблона, а по паспорту страницы. Пять страниц, демо-данные (репозитории, люди и цифры вымышлены), работа офлайн без сервера:

| Страница | Что показывает |
|---|---|
| [`index.html`](examples/github-clone/index.html) | HUD-герой с показателями, тренды по периодам, терминал, статистика, шторка «Создать репозиторий» |
| [`repo.html`](examples/github-clone/repo.html) | Файлы и README, звёзды/форки/наблюдение, языки, клонирование HTTPS/SSH; `?r=<slug>` меняет репозиторий |
| [`issues.html`](examples/github-clone/issues.html) | Живые фильтры по статусу, меткам и словам, раскрытие описаний, форма «Новое issue» |
| [`pulls.html`](examples/github-clone/pulls.html) | Pull requests со статусами проверок, сводка CI, форма нового PR |
| [`explore.html`](examples/github-clone/explore.html) | Поиск, фильтр по языку, период, тематические подборки |

Паспорт примера (отличается от всех 11 образцов ≥ 4 из 7 слоёв): навигация `top-bar`, первый экран `hud`, сетка `index-list`, ритм `contrast-band + hairlines`, материал `glass только на функциональном слое`. Скриншоты — в [`examples/github-clone/screenshots/`](examples/github-clone/screenshots/). Откройте `index.html` двойным кликом — интернет не нужен.

## Как проверить, что скилл срабатывает

После установки откройте новый чат и напишите обычной фразой, не упоминая название навыка:

- «Сделай лендинг для приложения-дневника в стиле Apple, тёмная тема и Liquid Glass».
- «Передизайни страницу тарифов — хочу как на apple.com, но без карточек».
- «Сделай сайт студии в стиле Swiss, строгая сетка и красный акцент».
- «Собери дашборд в bento-стиле как у Google, без одинаковых карточек».

## Лицензия и ограничения

- Код и тексты скилла — оригинальные, свободно используйте и адаптируйте; указывайте источник `github.com/9nge/nineweb-skill`.
- В комплект не входят и не должны вставляться в сгенерированные сайты логотип Apple, SF Symbols, скриншоты iOS/macOS, безели устройств и ассеты из Figma-китов Apple (лицензия Apple Design Resources).
- Все продукты, цифры, отзывы и адреса в образцах и примере — вымышленные и помечены на страницах как демо. Пример клона GitHub не использует логотипы и ассеты Apple и GitHub.
- Apple, iOS, iPadOS, macOS, Liquid Glass, SF Symbols, Icon Composer — товарные знаки Apple Inc. GitHub — товарный знак GitHub, Inc.
