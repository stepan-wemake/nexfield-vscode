import { test } from 'node:test'
import assert from 'node:assert/strict'
import { contrast, findColors, flatten, formatRatio, parseColor, parseHex, parseHslFunction, parseRgbFunction } from '../src/contrast'

const c = (t: string) => {
  const v = parseColor(t)
  assert.ok(v, `parse ${t}`)
  return v
}

test('hex: 3, 4, 6 and 8 digits; junk rejected', () => {
  assert.deepEqual(parseHex('#fff'), { r: 255, g: 255, b: 255, a: 1 })
  assert.deepEqual(parseHex('#0040ff'), { r: 0, g: 64, b: 255, a: 1 })
  assert.equal(parseHex('#0008')?.a, 136 / 255)
  assert.equal(parseHex('#00000080')?.a, 128 / 255)
  assert.equal(parseHex('#ggg'), null)
  assert.equal(parseHex('#12345'), null)
  assert.equal(parseHex(''), null)
})

test('rgb(): legacy and modern syntax, percentages, alpha', () => {
  assert.deepEqual(parseRgbFunction('rgb(0, 64, 255)'), { r: 0, g: 64, b: 255, a: 1 })
  assert.deepEqual(parseRgbFunction('rgb(0 64 255 / 50%)'), { r: 0, g: 64, b: 255, a: 0.5 })
  assert.deepEqual(parseRgbFunction('rgba(100%, 0%, 0%, .25)'), { r: 255, g: 0, b: 0, a: 0.25 })
  assert.equal(parseRgbFunction('rgb(1, 2)'), null)
  assert.equal(parseRgbFunction('rgb(var(--x))'), null)
})

test('hsl(): primaries and greys', () => {
  assert.deepEqual(parseHslFunction('hsl(0 100% 50%)'), { r: 255, g: 0, b: 0, a: 1 })
  assert.deepEqual(parseHslFunction('hsl(120deg, 100%, 25%)'), { r: 0, g: 128, b: 0, a: 1 })
  assert.deepEqual(parseHslFunction('hsla(0, 0%, 100%, 0.5)'), { r: 255, g: 255, b: 255, a: 0.5 })
  assert.equal(parseHslFunction('hsl(red)'), null)
})

test('contrast: known WCAG values', () => {
  assert.equal(contrast(c('#000'), c('#fff')).label, '21:1')
  assert.equal(contrast(c('#fff'), c('#fff')).label, '1:1')
  const grey = contrast(c('#767676'), c('#fff')) // the classic 4.54:1 grey
  assert.equal(grey.label, '4.54:1')
  assert.equal(grey.aaNormal, true)
  assert.equal(grey.aaaNormal, false)
})

test('contrast: thresholds are floored, so 4.49 fails AA', () => {
  const v = contrast(c('#777'), c('#fff')) // 4.47:1
  assert.equal(v.aaNormal, false)
  assert.equal(v.aaLarge, true)
  assert.equal(v.uiComponents, true)
})

test('contrast: order does not matter', () => {
  assert.equal(contrast(c('#0040ff'), c('#fff')).ratio, contrast(c('#fff'), c('#0040ff')).ratio)
})

test('translucent colours are flattened before measuring', () => {
  assert.deepEqual(flatten(c('rgba(0,0,0,.5)'), c('#fff')), { r: 128, g: 128, b: 128, a: 1 })
  // 50% black over white ≈ #808080 → 3.94:1
  assert.equal(contrast(c('rgba(0,0,0,.5)'), c('#fff')).label, '3.94:1')
})

test('formatRatio trims trailing zeros', () => {
  assert.equal(formatRatio(21), '21:1')
  assert.equal(formatRatio(4.5), '4.5:1')
  assert.equal(formatRatio(4.567), '4.56:1')
})

test('findColors: finds literals with offsets, skips URL fragments and var()', () => {
  const line = 'a { color: #0040ff; background: rgb(0 0 0 / 50%); } /* see page#abc */ border-color: var(--x);'
  const found = findColors(line)
  assert.deepEqual(found.map((m) => m.text), ['#0040ff', 'rgb(0 0 0 / 50%)'])
  assert.equal(line.slice(found[0].start, found[0].end), '#0040ff')
  assert.deepEqual(findColors(''), [])
  assert.deepEqual(findColors('&#123; entity'), [])
})
