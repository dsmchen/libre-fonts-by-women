# Libre Fonts by Women

A catalogue of 93 libre fonts by women designers, built with Next.js (App
Router, static export) and Tailwind CSS. It is a re-edition of
[_Badass Libre Fonts by Womxn_](https://www.design-research.be/by-womxn/) (2018),
a collection by Loraine Furter.

[Live site](https://libre-fonts-by-women.vercel.app/) · [Source on GitHub](https://github.com/dsmchen/libre-fonts-by-women) · Built by [Doris Chen](https://github.com/dsmchen)

|                          Light                          |                         Dark                          |
| :-----------------------------------------------------: | :---------------------------------------------------: |
| ![Index in light mode](docs/screenshots/home-light.png) | ![Index in dark mode](docs/screenshots/home-dark.png) |

|                     Font detail (Fraunces)                     |                        Mobile index                        |
| :------------------------------------------------------------: | :--------------------------------------------------------: |
| ![Fraunces font detail page](docs/screenshots/font-detail.png) | ![Mobile index in light mode](docs/screenshots/mobile.png) |

## About this project

Libre Fonts by Women is based on _Badass Libre Fonts by Womxn_ (2018), a
collection by Loraine Furter. This re-edition rebuilds the original catalogue as
a fast, accessible static archive. Every font can be previewed in the browser,
filtered by category, script or search, and traced back to its source and
license.

I designed and built the site, including the frontend interface, the import
and validation pipeline for the catalogue data, and the licensing and
attribution docs.

### Highlights

- **A catalogue made for browsing** — search, category and script filters, and
  sorting are synced to the URL so views can be shared. Keyboard shortcuts cover
  search (`⌘K` / `Ctrl K`, `/`, `Escape`), dropdown navigation and previous/next
  font browsing.
- **Live specimens** — index specimens load lazily as rows enter the viewport.
  Each font page has an editable sample, weight and style controls for static
  families with multiple vendored faces, and variable-axis sliders or
  binary-axis switches (such as Fraunces’ Wonk) for families whose metadata
  records axes. Every face is previewed. All 93 records (85 families, 235 faces)
  include their original licenses and source links.
- **Considered interface details** — system, light and dark themes persist in
  `localStorage` and sync across tabs; custom dropdowns support full keyboard
  use; micro-interactions respect `prefers-reduced-motion`.
- **Data pipeline, not hand-maintained pages** — scripts import the original
  archive, merge enrichment overrides, and validate records and vendored files.
  They also generate the sitemap and check the exported site for broken
  internal links, missing fonts, license notices and attribution.
- **Verified before shipping** — Vitest covers search, filters, keyboard
  navigation, theme handling and interactive components. Playwright smoke tests
  exercise URL-synced filters, theme persistence across tabs, keyboard
  navigation and a 375px mobile viewport against the built export. Axe-core
  scans key pages and states against WCAG 2.1/2.2 A and AA. CI runs lint,
  formatting, data validation, unit tests, build, export checks, the
  Playwright/axe suite and Lighthouse CI against the built export. Lighthouse
  enforces accessibility and SEO scores and warns on performance, best
  practices, LCP, CLS and TBT using median runs; reports are uploaded to
  temporary public storage and saved as CI artifacts. CI also publishes the
  accessibility summary and reports. The axe pass caught and fixed a real menu
  ARIA structure issue.

### Design and engineering notes

- The site is a static export with no server runtime. The catalogue data is
  compiled into the export, and the interactive index hydrates from URL
  parameters.
- Font files are self-hosted in `public/fonts/` with their license texts
  alongside them. The attribution to Loraine Furter’s original collection is
  kept verbatim on the home page, footer, about page and README.
- The visual language is editorial and restrained, letting the type specimens
  carry the page while still including dark mode and motion polish.

## Tech stack

Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS v4,
Vitest and Testing Library, Playwright with axe-core, Lighthouse CI, and Node
scripts for importing and validating the dataset.

## Requirements

Node.js 20.9+ (required by Next.js 16).

## Commands

```sh
npm install
npm run dev              # local development
npm run build            # static export to out/
npm run preview          # serve out/ (npx serve, downloaded on demand)
npm run check:export     # QA the exported out/ after a build
npm run lighthouse       # Lighthouse CI against out/ (build first)
npm test                 # unit and component tests (Vitest)
npx playwright install chromium  # once, to install the test browser
npm run test:e2e         # Playwright + axe smoke tests against out/
npm run lint
npm run format:check

npm run data:import      # rebuild src/data/fonts.json + font-faces.css
npm run data:download    # fetch font files into public/fonts
npm run data:validate    # check the dataset and vendored files
```

Set `NEXT_PUBLIC_SITE_URL` at build time so canonical URLs and the generated
`sitemap.xml` / `robots.txt` use the production domain. Vercel deployments fall
back to the project's system URL automatically; other CI builds fail when the
variable is missing.

## Structure

- `src/app/` — routes: `/`, `/fonts/[id]/`, `/about/`
- `src/components/` — index and specimen UI
- `src/lib/` — search, keyboard, theme and sibling helpers
- `src/data/fonts.json` — generated catalogue (93 records)
- `src/styles/font-faces.css` — generated `@font-face` manifest
- `public/fonts/` — vendored font files, with `OFL.txt` and
  `NotCourierSans-GPL-2.0.txt`
- `scripts/` — import, download, validation, export checks, sitemap
  generation and the static preview server
- `tests/` — Vitest tests for search, related fonts, metadata helpers,
  keyboard shortcuts and interactive components
- `e2e/` — Playwright smoke tests, axe accessibility scans and the custom axe
  reporter (`test-results/axe-report.json` + `.md`, `playwright-report/`)
- `docs/screenshots/` — reference screenshots for this README

## License

The site's code is released under the [MIT License](LICENSE). That license does
not cover the vendored fonts in `public/fonts/`, which stay under the licenses
chosen by their designers and foundries; see
[`docs/licenses.md`](docs/licenses.md).

## Documentation

See [`docs/font-import.md`](docs/font-import.md) for how the catalogue is
imported, [`docs/attribution.md`](docs/attribution.md) for credits, and
[`docs/licenses.md`](docs/licenses.md) for licensing.
