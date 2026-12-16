# Font licenses

The font files in `public/fonts/` are redistributed under the licenses chosen by
their designers and foundries. This project does not relicense them. The site's
own source code is separate: it is released under the MIT License in
[`LICENSE`](../LICENSE), which does not apply to the fonts.

License metadata lives in `scripts/data/font-overrides.json` and is copied into
`src/data/fonts.json` by `npm run data:import`. `npm run data:validate` requires
a license entry on every record.

Most records are under the SIL Open Font License 1.1. NotCourierSans is under
the GNU General Public License v2 with a font exception. Records whose upstream
terms were non-commercial, no-derivatives, freeware or could not be confirmed
were removed:

- Authentic Sans / Condensed — WTFPL for non-commercial use only.
- Combine — no license statement found upstream.
- Euripides — free for personal use only.
- Movement Direct / Indirect — CC BY-ND 4.0 (no derivatives).
- Nadia Serif — freeware EULA (no redistribution).
- Squatina — no license statement found upstream.

The copyright notices and the full OFL text ship with the fonts in
`public/fonts/OFL.txt`. NotCourierSans's copyright notice and the full GPL v2
text ship in `public/fonts/NotCourierSans-GPL-2.0.txt`.

Two records needed checking against their upstream sources:

- Asadera — the [Torneo 2020
  `LICENSE`](https://github.com/Torneo-Tipografico-Comunidad/Torneo-2020/blob/master/LICENSE)
  licenses the fonts in the repository under OFL 1.1. Its copyright block lists
  only SN Abbatia, Ácrata and Animal, so Asadera's notice uses the team names
  from the [project
  README](https://github.com/Torneo-Tipografico-Comunidad/Torneo-2020/tree/master/Plebes).
- TorreFarfan — its [Behance
  project](https://www.behance.net/gallery/100523339/Tipografia-TorreFarfan-OFL-font)
  states OFL 1.1; the notice comes from the font metadata.

Before redistributing a font outside this project, check the source linked in
`docs/attribution.md`:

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
