---
title: Image Palette Extractor
emoji: 🎨
colorFrom: pink
colorTo: yellow
sdk: static
pinned: false
license: mit
---

# Image Palette Extractor

Drop in an image and extract its dominant colors: HEX and RGB values, each color's share of the image, a readable black-or-white text color for every swatch (with WCAG contrast ratio), and a ready-to-paste CSS variables block.

This Space is a classic image-processing tool, **not an AI model**. It uses median-cut color quantization with k-means refinement and runs entirely in your browser. Your image is never uploaded.

Try it: click **Load sample image** for an instant result, or drop your own image, pick 4–12 colors, then click a swatch to copy its HEX value.

Source code, library version, and tests: [GitHub repository](https://github.com/isabellahapman/image-palette-extractor)
