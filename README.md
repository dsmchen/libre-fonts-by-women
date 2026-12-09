# Libre Fonts by Women

A catalogue of libre fonts by women designers, built with Next.js (App Router,
static export) and Tailwind CSS. It is based on
[_Badass Libre Fonts by Womxn_](https://www.design-research.be/by-womxn/) (2018),
a collection by Loraine Furter.

## Commands

```sh
npm install
npm run dev              # local development
npm run build            # static export to out/
npm run preview          # serve the exported site
npm run lint
npm run format:check

npm run data:import      # rebuild src/data/fonts.json + font-faces.css
npm run data:download    # fetch font files into public/fonts
npm run data:validate    # check the dataset and vendored files
```

`npm run build` writes a fully static site to `out/`, including a pre-rendered
page for every font. Set `NEXT_PUBLIC_SITE_URL` for absolute canonical URLs and
the generated `sitemap.xml` / `robots.txt`.

See [`docs/font-import.md`](docs/font-import.md) for how the catalogue is
imported and [`src/data/ATTRIBUTION.md`](src/data/ATTRIBUTION.md) for credits.
