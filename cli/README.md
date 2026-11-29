# nexfield-contrast — WCAG colour contrast checker CLI

Check the contrast of two colours against **WCAG 2.2** from the command line, in CI or in a design-token pipeline. Made by [Nexfield Academy](https://nexfield.academy/), an online school of UX/UI, graphic and web design.

```bash
docker run --rm nexfield/contrast "#767676" "#ffffff"
# 4.54:1  AA text ✓  AA large ✓  AAA text ✗  AAA large ✓  UI ✓
```

## Install

```bash
npm install -g nexfield-contrast   # then: contrast "#767676" white
npx nexfield-contrast "#767676" white
```

Or with Docker: `docker run --rm nexfield/contrast "#767676" white`.

## Usage

```bash
docker run --rm nexfield/contrast <text colour> <background colour> [--json]
```

- Colours: `#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `hsl()` (comma or space syntax), `white`, `black`.
- Translucent colours are laid over the background before measuring.
- `--json` prints a machine-readable result.
- Exit code: `0` passes AA for normal text (4.5:1), `1` fails, `2` bad input — handy as a CI check.

```bash
docker run --rm nexfield/contrast "rgb(0 64 255)" white --json
# {"foreground":"rgb(0 64 255)","background":"white","ratio":6.6,"aaNormal":true,...}
```

## Thresholds

| Check | AA | AAA |
|---|---|---|
| Normal text | 4.5:1 | 7:1 |
| Large text (24 px, or 18.66 px bold) | 3:1 | 4.5:1 |
| Icons, borders, focus rings (WCAG 1.4.11) | 3:1 | — |

The ratio is rounded down to two decimals before it is compared, so 4.49:1 never passes as 4.5:1.

## Other tools

- [Online contrast checker](https://nexfield.academy/resources/services/contrast-checker/) with a colour picker
- [VS Code extension](https://marketplace.visualstudio.com/items?itemName=nexfield.nexfield-color-contrast): contrast on hover in CSS
- Source: [github.com/stepan-wemake/nexfield-vscode](https://github.com/stepan-wemake/nexfield-vscode) (`cli/`)

Want to learn how designers choose accessible colours? See the [UX/UI design course](https://nexfield.academy/courses/ux-ui/) at Nexfield Academy.

License: MIT
