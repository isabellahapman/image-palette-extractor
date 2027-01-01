// Run: node examples/example.js
import { extractPalette, cssVariables } from '../src/palette.js';

const pixels = [
  ...Array.from({ length: 600 }, () => [11, 61, 92]),
  ...Array.from({ length: 300 }, () => [27, 154, 170]),
  ...Array.from({ length: 100 }, () => [238, 108, 77]),
];

const palette = extractPalette(pixels, 3);
for (const c of palette) {
  console.log(`${c.hex}  ${(c.share * 100).toFixed(1)}%  text ${c.textOn.hex} (${c.textOn.contrast}:1)`);
}
console.log(cssVariables(palette));
