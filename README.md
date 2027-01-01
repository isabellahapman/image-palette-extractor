# Image Palette Extractor

Extract the dominant colors from an image — HEX and RGB values, each color's share of the
image, a readable black-or-white text color for every swatch (WCAG contrast ratio), and a
ready-to-paste CSS variables block.

**Live demo:** https://huggingface.co/spaces/isabellahapman/image-palette-extractor

This is a classic image-processing tool, **not an AI model**. It uses median-cut color
quantization with k-means refinement and runs entirely in your browser or in Node.js. Your image is never uploaded.

## Use the demo

Open the live demo, drop any image (or click **Load sample image**), pick 4–12 colors, then
click a swatch to copy its HEX value or copy the whole palette as CSS custom properties.

## Use the library

```js
import { extractPalette, cssVariables } from './src/palette.js';

// pixels: array of [r, g, b] or [r, g, b, a], channels 0-255.
// Transparent pixels (alpha < 128) are ignored.
const palette = extractPalette(pixels, 6);
console.log(palette[0]);
// e.g. { rgb: [11, 61, 92], hex: '#0b3d5c', share: 0.6,
//   textOn: { hex: '#ffffff', contrast: 11.44 } }
console.log(cssVariables(palette));
```

## Run the tests

```bash
npm test
```

## How it works

1. The image is downscaled in the browser and its pixels are sampled.
2. Median-cut quantization repeatedly splits the color box with the largest
   population × channel range at its median, until the requested number of boxes remains.
3. Each box's average color becomes a swatch, ordered by share of the image.
4. For each swatch, WCAG relative luminance picks black or white text, whichever has the
   higher contrast ratio.

## Limitations

- Palette colors are averages of color clusters, so a small but vivid accent may be merged
  into a larger cluster; request more colors to surface accents.
- The demo samples every 4th pixel of a downscaled copy, so shares are approximate.
- No color naming, no CMYK/print conversion.

## License

MIT
