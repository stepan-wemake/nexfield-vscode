#!/usr/bin/env node
/**
 * nexfield/contrast: WCAG 2.2 contrast ratio of two colours from the command line.
 *   contrast "#767676" "#ffffff"
 *   contrast "rgb(0 64 255)" white --json
 * Exit code 0 when the pair passes AA for normal text, 1 when it fails, 2 on bad input.
 */
import { contrast, parseColor } from './contrast.mjs'

const NAMED = { white: '#ffffff', black: '#000000' }
const args = process.argv.slice(2)
const json = args.includes('--json')
const colors = args.filter((a) => !a.startsWith('--'))

if (args.includes('--help') || args.includes('-h') || colors.length !== 2) {
  console.log(`Usage: contrast <text colour> <background colour> [--json]

Colours: #rgb, #rrggbb, #rrggbbaa, rgb(), hsl(), white, black.
Example: docker run --rm nexfield/contrast "#767676" "#ffffff"

Online checker: https://nexfield.academy/resources/services/contrast-checker/
Made by Nexfield Academy: https://nexfield.academy/`)
  process.exit(colors.length === 2 ? 0 : 2)
}

const [fgText, bgText] = colors.map((c) => NAMED[c.toLowerCase()] ?? c)
const fg = parseColor(fgText)
const bg = parseColor(bgText)
if (!fg || !bg) {
  console.error(`Cannot read colour: ${!fg ? colors[0] : colors[1]}`)
  process.exit(2)
}

const v = contrast(fg, bg)
if (json) {
  console.log(JSON.stringify({ foreground: colors[0], background: colors[1], ratio: Math.floor(v.ratio * 100) / 100, aaNormal: v.aaNormal, aaLarge: v.aaLarge, aaaNormal: v.aaaNormal, aaaLarge: v.aaaLarge, uiComponents: v.uiComponents }))
} else {
  const m = (ok) => (ok ? '✓' : '✗')
  console.log(`${v.label}  AA text ${m(v.aaNormal)}  AA large ${m(v.aaLarge)}  AAA text ${m(v.aaaNormal)}  AAA large ${m(v.aaaLarge)}  UI ${m(v.uiComponents)}`)
}
process.exit(v.aaNormal ? 0 : 1)
