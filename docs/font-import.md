# Font data import

The catalogue on [design-research.be/by-womxn](https://www.design-research.be/by-womxn/)
("Badass Libre Fonts by Womxn") is imported into `src/data/fonts.json` for use
by this project.

## Sources

| Source                                                                                                                 | Role                                                                            |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [GitLab `lfurter/by-womxn`](https://gitlab.com/lfurter/by-womxn)                                                       | Text and font files from the last repository commit (2023)                      |
| [Wayback snapshot 20260106162833](https://web.archive.org/web/20260106162833/https://www.design-research.be/by-womxn/) | Newer entries added after 2023, plus files missing from GitLab                  |
| [Google Fonts metadata](https://fonts.google.com/metadata/fonts)                                                       | Categories, writing systems and variable axes for families also on Google Fonts |

The live site is protected by an Anubis bot challenge, so the importer reads the
archived page and the public repository instead. The snapshot is newer than the
repository: it adds Ácrata, Asadera, Degheest (6 entries), Fraunces, Inclusive
Sans and Pleasure ABC.

## Commands

```sh
npm run data:import      # parse sources, write fonts.json + font-faces.css
npm run data:download    # fetch woff2/woff/otf files into public/fonts
npm run data:validate    # check schema, paths and local font files
npm run data:validate -- --skip-assets
```

Raw responses are cached in `.cache/fonts-import/` (gitignored) so imports can
be re-run offline. Pass `--refresh` to ignore the cache. Downloads can be
resumed; existing valid files are skipped. Use `--force` to refetch.

## Output

- `src/data/fonts.json` — 93 records, one per catalogue entry.
- `src/styles/font-faces.css` — generated `@font-face` rules for every face
  referenced by the dataset.
- `public/fonts/**` — vendored font files (woff2 preferred, other formats only
  when the source provides no woff2).
- `scripts/data/font-overrides.json` — manual corrections for names, designers,
  shared projects, specimen families, face matching and locally vendored faces.
  `idOverrides` maps source slugs to cleaner curated record ids when the
  archive's demo class includes a face or style suffix (for example
  `degheest-Basalte-Fond` → `degheest-basalte`).
- `scripts/data/font-enrichment.json` — manual categories, scripts and family groups
  for entries Google Fonts does not cover.

The dataset keeps the original description verbatim. `name` and `designers` are
parsed from that text and reviewed against `scripts/data/font-overrides.json`; overrides win.

Descriptions that start in another language keep their verbatim text and gain a
`descriptionParts` array so the site can mark those passages with `lang`. The
split is declared in `scripts/data/font-overrides.json` as
`descriptionLanguage: { lang, through }`, where `through` is the last fragment
of the foreign-language passage; the importer fails if that fragment is missing
from the source description.

A `faces` array in an override adds faces that have no declaration in the
archived stylesheet. The importer merges them with the parsed faces and includes
them in the generated `@font-face` CSS. Faces named with an `sc` style suffix
(for example `andada_scregular`) or `small caps` are tagged
`variant: "small-caps"`; the specimen exposes a Variant control for them and the
Styles list labels them. `skipArchivedFaces: true` drops the
archived static faces for a record whose override faces fully replace them, such
as families covered by a variable font. Locally vendored variable faces set
`variable: true`, plus `weightRange` when the file has a `wght` axis (emitted as
a CSS `font-weight` range); the specimen uses those faces for live axis
sliders.

### Enrichment

Each record also carries fields used for filtering and grouping:

- `category` — `serif`, `sans`, `display`, `script`, `slab` or `mono`. Google's
  category is mapped automatically; independent and non-Google families are set
  in `scripts/data/font-enrichment.json`, along with slab/script refinements.
- `scripts` — writing systems derived from Google subsets (`latin` → Latin,
  `devanagari` → Devanagari, …), with manual overrides when a font is absent
  from Google.
- `familyGroup` — defaults to the record id; split entries share a group
  (Compagnon, Degheest, Almendra, Oleo Script), so the dataset currently
  represents 93 entries and 85 families.
- `variableAxes` — OpenType axes (`tag`, `min`, `max`, `default`) from Google
  metadata, e.g. `wght`, `opsz`, `SOFT`, `WONK`.

All 93 records are licensed under the SIL Open Font License 1.1.

### Records with special handling

- **Degheest**: six records share the `Degheest` project and the same designers.
- **Compagnon**, **Almendra**, **Oleo**, **Lexend**, **Mon Hugo** and
  **Yaldevi**: split entries or styles grouped through `facePrefixes` /
  `specimenFamily` overrides.
- **Infini** and the empty Universe Else / Yamantrav placeholders are commented
  out on the live page and therefore excluded.
- **Ácrata**: the archived Heavy and upstream Bold are incomplete prototypes
  missing many glyphs and punctuation. They are excluded from the catalogue and
  assets via `skipArchivedFaces` and the `faces` override until complete cuts
  are available; only Regular is vendored.
- **Literata** is vendored from the official Google Fonts variable masters.
  The roman and italic fonts were instanced at 400/500/600/700, converted to
  woff2 and declared through the `faces` override because the archived
  stylesheet has no local face for it.
- **Variable faces** — all 14 records with recorded `variableAxes` include a
  vendored variable face. **Fraunces** (v1.000) and **League Spartan** (v2.220)
  come from their upstream GitHub releases; **Bitter**, **Catamaran**,
  **Inclusive Sans**, **Kreon**, **League Gothic**, **Literata**, **Lexend**,
  **Montserrat**, **Rasa**, **Ruda**, **Signika** and **Yaldevi** are converted
  from the variable TTFs in `google/fonts` to WOFF2 and declared through
  `faces` overrides. Their `variableAxes` match the vendored binaries; League
  Spartan 2.220 starts `wght` at 200, overriding Google's 100 minimum, and
  League Gothic varies only `wdth`. Redundant archived static faces are dropped
  for families fully covered by the variable faces via `skipArchivedFaces`.
  Static faces remain where the variable files do not cover the catalogue
  variant: Yaldevi Jaffna and League Gothic italics. The Yaldevi variable face
  covers Colombo (Sinhala and Latin), so the archived static Colombo faces are
  dropped; the static Jaffna faces remain because they carry the Tamil glyphs
  the variable face lacks. **Lexend** vendors
  Google's seven width variable masters (Deca–Zetta, each `wght 100–900`)
  instead of the archived static regular faces.

## Licensing

The font files keep the licenses set by their designers and foundries. This
import does not relicense them. Every remaining record is under the SIL Open
Font License 1.1. Records whose upstream terms were non-commercial,
no-derivatives, freeware or unstated were removed from this edition.
`docs/attribution.md` lists the credits and sources.

The original site's text and design are by Loraine Furter and contributors. The
descriptions are imported for this project with attribution; they are not
covered by the fonts' licenses.
