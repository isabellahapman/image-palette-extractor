import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractPalette, contrastRatio, bestTextColor, cssVariables, toHex } from '../src/palette.js';

const repeat = (px, n) => Array.from({ length: n }, () => [...px]);

test('dominant color comes first with the largest share', () => {
  const palette = extractPalette([...repeat([200, 30, 30], 80), ...repeat([30, 30, 200], 20)], 2);
  assert.equal(palette.length, 2);
  assert.equal(palette[0].hex, '#c81e1e');
  assert.ok(palette[0].share > 0.7);
});

test('empty and fully transparent input return no palette', () => {
  assert.deepEqual(extractPalette([], 6), []);
  assert.deepEqual(extractPalette([[255, 0, 0, 0]], 6), []);
});

test('single-color image yields one swatch even when more are requested', () => {
  const palette = extractPalette(repeat([10, 120, 60], 50), 6);
  assert.equal(palette.length, 1);
  assert.equal(palette[0].share, 1);
});

test('shares sum to 1 and count is clamped', () => {
  const pixels = Array.from({ length: 500 }, (_, i) => [i % 256, (i * 7) % 256, (i * 13) % 256]);
  const palette = extractPalette(pixels, 99);
  assert.ok(palette.length <= 16);
  assert.ok(Math.abs(palette.reduce((s, c) => s + c.share, 0) - 1) < 1e-9);
});

test('contrast ratio: black vs white is 21, same color is 1', () => {
  assert.ok(Math.abs(contrastRatio([0, 0, 0], [255, 255, 255]) - 21) < 0.01);
  assert.equal(contrastRatio([128, 128, 128], [128, 128, 128]), 1);
});

test('best text color picks black on light and white on dark', () => {
  assert.equal(bestTextColor([240, 240, 240]).hex, '#000000');
  assert.equal(bestTextColor([15, 15, 40]).hex, '#ffffff');
});

test('css variables and hex formatting', () => {
  assert.equal(toHex([255, 128, 0]), '#ff8000');
  const css = cssVariables([{ hex: '#ff8000' }, { hex: '#003366' }]);
  assert.match(css, /--color-1: #ff8000;/);
  assert.match(css, /--color-2: #003366;/);
});
