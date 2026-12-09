# Font licenses

The font files in `public/fonts/` are redistributed under the licenses chosen by
their designers and foundries. This project does not relicense them.

The upstream site does not ship a license file next to each font, and its
descriptions only say that the collection is free/libre/open source. Per-font
license identifiers are therefore left as `null` in `src/data/fonts.json` unless
they are added to `scripts/font-overrides.json`.

Before redistributing a font outside this project, check the source linked in
`src/data/ATTRIBUTION.md`:

- [Google Fonts](https://fonts.google.com/) families are generally SIL Open Font
  License 1.1 or Apache 2.0; the specimen page states the exact license.
- [Velvetyne](https://velvetyne.fr/) fonts are published under free licenses,
  usually the SIL Open Font License.
- [Collletttivo](http://www.collletttivo.it/) and independent designers state
  their licenses on the linked project pages.

When a license is confirmed, add it to the record in `scripts/font-overrides.json`:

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
