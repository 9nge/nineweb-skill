# nineweb-skill — websites that don't look like an AI template

[Русская версия](README.md) · EN

An AI-assistant skill that teaches **building a page instead of copying a template**: study the brief → fill in a 7-layer page passport → pick moves → assemble your own architecture → verify.

Inside: 16 visual directions (`data-style`), **11 reference layouts in the Apple / Liquid Glass idiom**, 15 extra palette themes, a library of moves, a glass refraction showcase, tokens and components, `scaffold` and `selfcheck` scripts, and a ready example in [`examples/`](examples/) — a GitHub clone built with the skill's method.

> A template is an anatomical specimen to study, not a form to copy. A page that differs from a sample only by color and font is AI slop.

![GitHub clone built with the nineweb-skill method — home page, light theme](examples/github-clone/screenshots/index-light-1440x900.jpeg)

<sub>Example from `examples/github-clone/` — the home page. Code, screenshots and the page passport are below.</sub>

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | Agent instructions: three modes (Build / Redesign / Review), an 8-step process, P0 rules, anti-slop list |
| `references/` | Method: `study-method.md` (page passport), `moves.md` (moves library), `design-language.md`, `style-directions.md`, `liquid-glass-web.md`, `components.md`, `blueprints.md`, `motion.md`, `checklist.md`, `sources.md` |
| `assets/` | `tokens.css` + `themes.css` (16 themes), `glass.css` + `glass.js` (refraction), `apple-skin.css`, `patterns.css` + `app.js`, component gallery and previews |
| `templates/` | Atlas of layouts, glass showcase and 11 reference layouts with 1440×900 screenshots |
| `examples/` | A worked example of the method: a 5-page GitHub clone with screenshots |
| `helpers/` | `scaffold.cjs` — site scaffold, `selfcheck.cjs` — static linter (accessibility, glass, press-scale-up, structure clone) |

## The 11 reference layouts (Apple / Liquid Glass)

Every layout speaks the Apple idiom (`data-style="apple"`: SF typography, `#fff` / `#f5f5f7` canvas, one blue accent `#0071e3`, Liquid Glass on the functional layer only). What sets them apart is architecture — that is what you study.

| Layout | Type | Navigation / first screen / grid |
|---|---|---|
| `apple-aura.html` | Product | `floating-capsule` / `stage-showcase` / `split-panels` |
| `bento-summary.html` | Dashboard | `top-bar` / `bento-dashboard` / `dense-bento` |
| `editorial-gazette.html` | Article | `masthead` / `editorial-lead` / `gazette-columns` |
| `swiss-index.html` | Portfolio | `side-rail` / `poster-type` / `numeric-rail` |
| `luxe-hotel.html` | Hotel | `overlay-menu` + `bottom bar` / `full-bleed` / `full-bleed-stack` |
| `terminal-forge.html` | Tool | `ide-tabs` / `ide-pane` / `window-stack` |
| `kinetic-pulse.html` | Studio | `edge-vertical` / `poster-type` / `full-bleed-stack` |
| `retro-records.html` | Market | `ticket` / `ticket-stub` / `shelf` |
| `noir-cinema.html` | Cinema | `timecode` / `letterbox` / `timetable` |
| `zen-house.html` | Home | `index-only` / `plates` / `plate-gallery` |
| `aero-desktop.html` | Player | `desktop-menubar` + `bottom-dock` / `desktop-window` / `window-stack` |

### Layout screenshots — 1440×900

| | | |
|:---:|:---:|:---:|
| <a href="templates/apple-aura.html"><img src="templates/previews/apple-aura-1440x900.jpeg" alt="apple-aura — product landing page" width="100%"></a><br><sub><b>apple-aura</b> · product</sub> | <a href="templates/bento-summary.html"><img src="templates/previews/bento-summary-1440x900.jpeg" alt="bento-summary — dense bento dashboard" width="100%"></a><br><sub><b>bento-summary</b> · dashboard</sub> | <a href="templates/editorial-gazette.html"><img src="templates/previews/editorial-gazette-1440x900.jpeg" alt="editorial-gazette — magazine article" width="100%"></a><br><sub><b>editorial-gazette</b> · article</sub> |
| <a href="templates/swiss-index.html"><img src="templates/previews/swiss-index-1440x900.jpeg" alt="swiss-index — portfolio with a side rail" width="100%"></a><br><sub><b>swiss-index</b> · portfolio</sub> | <a href="templates/luxe-hotel.html"><img src="templates/previews/luxe-hotel-1440x900.jpeg" alt="luxe-hotel — dark full-bleed hotel landing" width="100%"></a><br><sub><b>luxe-hotel</b> · hotel</sub> | <a href="templates/terminal-forge.html"><img src="templates/previews/terminal-forge-1440x900.jpeg" alt="terminal-forge — IDE-style interface" width="100%"></a><br><sub><b>terminal-forge</b> · tool</sub> |
| <a href="templates/kinetic-pulse.html"><img src="templates/previews/kinetic-pulse-1440x900.jpeg" alt="kinetic-pulse — studio poster landing" width="100%"></a><br><sub><b>kinetic-pulse</b> · studio</sub> | <a href="templates/retro-records.html"><img src="templates/previews/retro-records-1440x900.jpeg" alt="retro-records — vinyl record market" width="100%"></a><br><sub><b>retro-records</b> · market</sub> | <a href="templates/noir-cinema.html"><img src="templates/previews/noir-cinema-1440x900.jpeg" alt="noir-cinema — cinema timetable" width="100%"></a><br><sub><b>noir-cinema</b> · cinema</sub> |
| <a href="templates/zen-house.html"><img src="templates/previews/zen-house-1440x900.jpeg" alt="zen-house — quiet plate gallery" width="100%"></a><br><sub><b>zen-house</b> · home</sub> | <a href="templates/aero-desktop.html"><img src="templates/previews/aero-desktop-1440x900.jpeg" alt="aero-desktop — player inside a desktop window" width="100%"></a><br><sub><b>aero-desktop</b> · player</sub> | <a href="templates/glass-lab.html"><img src="templates/previews/glass-lab-1440x900.jpeg" alt="glass-lab — showcase of glass variants and header buttons" width="100%"></a><br><sub><b>glass-lab</b> · glass showcase</sub> |

Open the atlas: [`templates/index.html`](templates/index.html). Glass showcase: [`templates/glass-lab.html`](templates/glass-lab.html).

## 15 extra palette themes

`themes.css` via `data-style` on `<html>`: `swiss`, `brutal`, `editorial`, `luxe`, `aero`, `bento`, `terminal`, `warm`, `zen`, `pop`, `noir`, `clay`, `neon`, `kinetic`, `retro`. A theme changes not only color but also component shapes — buttons, tiles, radii.

## Install

Copy the skill folder into MultiTool's global skills directory:

- Windows: `%USERPROFILE%\.config\gigatool\skills\nineweb-skill`
- macOS / Linux: `~/.config/gigatool/skills/nineweb-skill`

Or into a project: `<project>/.opencode/skills/nineweb-skill`. Restart the app after copying.

## Commands

```bash
# 1. Scaffold: assets/ + a minimal skeleton (or a reference layout to study)
multitool-node --skill nineweb-skill scaffold.cjs ./my-site --blank
multitool-node --skill nineweb-skill scaffold.cjs ./my-site --blank --theme swiss
multitool-node --skill nineweb-skill scaffold.cjs ./study --template bento-summary
multitool-node --skill nineweb-skill scaffold.cjs ./catalog --catalog
multitool-node --skill nineweb-skill scaffold.cjs . --list

# 2. Static check: P0/P1/P2, exit code 1 on P0/P1
multitool-node --skill nineweb-skill selfcheck.cjs ./my-site/index.html
```

If `multitool-node --skill` reports the script is missing, run the file directly: `node helpers/selfcheck.cjs <file>`.

`selfcheck.cjs` checks: a single H1, viewport, alt text, field labels, `aria-label` on icon buttons, `:focus-visible`, `prefers-reduced-motion/transparency`, `prefers-contrast`, external dependencies, `data-style`, a glass button inside a glass header, no `scale(0.9x)` on `:active`, bento density, `structure-clone` (two pages with the same skeleton), and dead anchors.

## Example: a GitHub clone built with the skill

[`examples/github-clone/`](examples/github-clone/) is a demo GitHub clone assembled from a page passport rather than a template. Five pages, fictional demo data (repos, people and numbers are invented), works offline from disk:

| Page | What it shows |
|---|---|
| [`index.html`](examples/github-clone/index.html) | HUD hero with live-looking metrics, trends by period, terminal band, stats, “Create repository” sheet |
| [`repo.html`](examples/github-clone/repo.html) | File table and README, star/fork/watch toggles, languages, HTTPS/SSH clone; `?r=<slug>` swaps the repository |
| [`issues.html`](examples/github-clone/issues.html) | Live filters by status, label and text, expandable descriptions, “New issue” form |
| [`pulls.html`](examples/github-clone/pulls.html) | Pull requests with CI statuses, checks summary, new PR form |
| [`explore.html`](examples/github-clone/explore.html) | Search, language filter, period switch, curated collections |

Its passport (differs from all 11 samples in ≥ 4 of 7 layers): navigation `top-bar`, first screen `hud`, grid `index-list`, rhythm `contrast-band + hairlines`, material `glass on the functional layer only`. Screenshots live in [`examples/github-clone/screenshots/`](examples/github-clone/screenshots/). Open `index.html` by double-click — no internet needed.

### Example screenshots

| | |
|:---:|:---:|
| <img src="examples/github-clone/screenshots/repo-light-1440x900.jpeg" alt="repo.html — files, README, stars, forks, languages and clone" width="100%"><br><sub><b>repo.html</b> · files, README, stars and clone</sub> | <img src="examples/github-clone/screenshots/issues-light-1440x900.jpeg" alt="issues.html — filters by status, label and text" width="100%"><br><sub><b>issues.html</b> · live filters and labels</sub> |
| <img src="examples/github-clone/screenshots/pulls-light-1440x900.jpeg" alt="pulls.html — pull requests, statuses and checks summary" width="100%"><br><sub><b>pulls.html</b> · PRs, CI checks and summary</sub> | <img src="examples/github-clone/screenshots/explore-light-1440x900.jpeg" alt="explore.html — trends, languages and collections" width="100%"><br><sub><b>explore.html</b> · search, languages, collections</sub> |
| <img src="examples/github-clone/screenshots/index-dark-1440x900.jpeg" alt="Home page, dark theme" width="100%"><br><sub><b>Dark theme</b> · home page, 1440×900</sub> | <img src="examples/github-clone/screenshots/index-light-390x844.jpeg" alt="Home page on a phone, 390×844" width="260"><br><sub><b>390×844</b> · home page on a phone</sub> |

## How to check that the skill kicks in

After installing, open a new chat and write a plain request without naming the skill:

- “Make a landing page for a diary app in the Apple style, dark theme and Liquid Glass.”
- “Redesign the pricing page — like apple.com, but without cards.”
- “Build a studio site in the Swiss style, strict grid and a red accent.”
- “Put together a dashboard in the Google-style bento look, no identical cards.”

## License and limitations

- The skill's code and texts are original; free to use and adapt — please credit `github.com/9nge/nineweb-skill`.
- Apple's logo, SF Symbols, iOS/macOS screenshots, device bezels and assets from Apple's Figma kits (Apple Design Resources license) are not included and must not be embedded into generated sites.
- All products, numbers, reviews and addresses in the samples and the example are fictional and marked as demo on the pages. The GitHub clone example uses no Apple or GitHub logos or assets.
- Apple, iOS, iPadOS, macOS, Liquid Glass, SF Symbols, Icon Composer are trademarks of Apple Inc. GitHub is a trademark of GitHub, Inc.
