<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project

Libre Fonts by Women — a static catalogue of 93 libre font records by women
designers. A re-edition of _Badass Libre Fonts by Womxn_ (2018) by Loraine Furter.
Next.js 16 App Router (`output: 'export'`), Tailwind v4, driven by
`src/data/fonts.json`.

## Rules

- `src/data/fonts.json` and `src/styles/font-faces.css` are generated. Edit
  `scripts/data/font-overrides.json`, `scripts/data/font-enrichment.json`, or
  the importer, then run `npm run data:import`.
- Keep the attribution verbatim: "Libre Fonts by Women is based on _Badass Libre
  Fonts by Womxn_ (2018), a collection by Loraine Furter." Never change "Womxn"
  in the source title.
- Fonts in `public/fonts/` keep their upstream licenses; do not relicense or
  reorganise them. Do not run `npm run data:download` unless needed — it hits
  rate-limited archives.
- Only include fonts whose upstream license is libre. Do not add records under
  non-commercial, no-derivatives, freeware or unstated licenses.
- Static export only: no route handlers, server actions, ISR, or force-dynamic.
  Dynamic routes need `generateStaticParams`; keep `trailingSlash: true`.
- Theme preference is system/light/dark, stored in `localStorage` under
  `lfw-theme`. `src/app/layout.tsx` runs an inline init script to set
  `data-theme` before paint; `globals.css` holds the light/dark color tokens.
- 282 `@font-face` rules exist but load only when used. Lazy-load index
  specimens and apply `font.specimenFamily` for specimens.
- Expected data: 93 records, all with vendored faces; Infini, empty placeholders
  and non-libre records are excluded. Sitemap/robots are generated and
  gitignored; set `NEXT_PUBLIC_SITE_URL`.
- Use conventional commits. Never commit `out/`, `.next/`, `.cache/`, or the
  generated sitemap files.

Verify before committing:

```sh
npm run lint && npm run format:check && npm run data:validate && npm test && npm run build
npm run check:export
```
