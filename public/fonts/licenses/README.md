# Font licenses

The font files in `public/fonts/` are redistributed under the licenses chosen by
their designers and foundries. This project does not relicense them.

License metadata lives in `scripts/data/font-overrides.json` and is copied into
`src/data/fonts.json` by `npm run data:import`. `npm run data:validate` requires
a license entry on every record.

All 93 records in this edition are under the SIL Open Font License 1.1. Records
whose upstream terms were non-commercial, no-derivatives, freeware or could not
be confirmed were removed:

- Authentic Sans / Condensed — WTFPL for non-commercial use only.
- Combine — no license statement found upstream.
- Euripides — free for personal use only.
- Movement Direct / Indirect — CC BY-ND 4.0 (no derivatives).
- Nadia Serif — freeware EULA (no redistribution).
- Squatina — no license statement found upstream.

Before redistributing a font outside this project, check the source linked in
`src/data/ATTRIBUTION.md`:

- [Google Fonts](https://fonts.google.com/) families are generally SIL Open Font
  License 1.1 or Apache 2.0; the specimen page states the exact license.
- [Velvetyne](https://velvetyne.fr/) fonts are published under free licenses,
  usually the SIL Open Font License.
- [Collletttivo](http://www.collletttivo.it/) and independent designers state
  their licenses on the linked project pages.

When a license is confirmed, add it to the record in `scripts/data/font-overrides.json`:

```json
{
  "fonts": {
    "example-font": {
      "license": {
        "id": "OFL-1.1",
        "name": "SIL Open Font License 1.1",
        "url": "https://openfontlicense.org/open-font-license-official-text/"
      }
    }
  }
}
```
