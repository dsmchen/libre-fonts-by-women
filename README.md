# Libre Fonts by Women

A catalogue of libre fonts by women designers, built with Next.js (App Router,
static export) and Tailwind CSS. It is based on
[_Badass Libre Fonts by Womxn_](https://www.design-research.be/by-womxn/) (2018),
a collection by Loraine Furter.

Live site: <https://libre-fonts-by-women.vercel.app/>.

## Requirements

Node.js 20.9+ (required by Next.js 16).

## Commands

```sh
npm install
npm run dev              # local development
npm run build            # static export to out/
npm run preview          # serve out/ (npx serve, downloaded on demand)
npm run check:export     # QA the exported out/ after a build
npm test                 # unit and component tests (Vitest)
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

- `src/app/` — routes: `/`, `/fonts/[id]/`, `/credits/`
- `src/components/` — index and specimen UI
- `src/lib/` — search, keyboard, theme and sibling helpers
- `src/data/fonts.json` — generated catalogue (93 records)
- `src/styles/font-faces.css` — generated `@font-face` manifest
- `public/fonts/` — vendored font files, with `OFL.txt` and
  `NotCourierSans-GPL-2.0.txt`
- `scripts/` — import, download, validation, export checks, and sitemap
  generation
- `tests/` — Vitest tests for search, related fonts, metadata helpers,
  keyboard shortcuts and interactive components

## License

The site's code is released under the [MIT License](LICENSE). That license does
not cover the vendored fonts in `public/fonts/`, which stay under the licenses
chosen by their designers and foundries; see
[`docs/licenses.md`](docs/licenses.md).

## Documentation

See [`docs/font-import.md`](docs/font-import.md) for how the catalogue is
imported, [`docs/attribution.md`](docs/attribution.md) for credits, and
[`docs/licenses.md`](docs/licenses.md) for licensing.
