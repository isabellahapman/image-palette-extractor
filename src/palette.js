// Median-cut color quantization. Pure functions, no dependencies.
// Pixels are [r, g, b] or [r, g, b, a] arrays with channels 0-255.

export function toHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}

function channelRange(box, ch) {
  let min = 255, max = 0;
  for (const p of box) { if (p[ch] < min) min = p[ch]; if (p[ch] > max) max = p[ch]; }
  return max - min;
}

export function extractPalette(pixels, count = 6) {
  const usable = (pixels || []).filter((p) => Array.isArray(p) && p.length >= 3 && (p.length < 4 || p[3] >= 128));
  if (!usable.length) return [];
  const target = Math.max(1, Math.min(16, Math.floor(count) || 6));
  let boxes = [usable.map((p) => [p[0], p[1], p[2]])];
  while (boxes.length < target) {
    // Split the box with the largest population x widest channel range.
    let best = -1, bestScore = 0, bestCh = 0;
    boxes.forEach((box, i) => {
      if (box.length < 2) return;
      for (let ch = 0; ch < 3; ch++) {
        const score = box.length * channelRange(box, ch);
        if (score > bestScore) { bestScore = score; best = i; bestCh = ch; }
      }
    });
    if (best < 0 || bestScore === 0) break;
    const box = boxes.splice(best, 1)[0].sort((a, b) => a[bestCh] - b[bestCh]);
    const mid = Math.floor(box.length / 2);
    boxes.push(box.slice(0, mid), box.slice(mid));
  }
  // Refine the median-cut seeds with a few k-means (Lloyd) iterations so flat
  // colors stay pure instead of being averaged across the median split.
  let centroids = boxes.map((box) => [0, 1, 2].map((ch) => box.reduce((s, p) => s + p[ch], 0) / box.length));
  let counts = centroids.map(() => 0);
  for (let iter = 0; iter < 12; iter++) {
    const sums = centroids.map(() => [0, 0, 0]);
    counts = centroids.map(() => 0);
    for (const p of usable) {
      let nearest = 0, bestDist = Infinity;
      centroids.forEach((c, i) => {
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < bestDist) { bestDist = d; nearest = i; }
      });
      counts[nearest]++;
      sums[nearest][0] += p[0]; sums[nearest][1] += p[1]; sums[nearest][2] += p[2];
    }
    const next = centroids.map((c, i) => (counts[i] ? sums[i].map((s) => s / counts[i]) : c));
    const moved = next.some((c, i) => c.some((v, ch) => Math.abs(v - centroids[i][ch]) > 0.5));
    centroids = next;
    if (!moved) break;
  }
  const total = usable.length;
  return centroids
    .map((c, i) => {
      const rgb = c.map(Math.round);
      return { rgb, hex: toHex(rgb), share: counts[i] / total, textOn: bestTextColor(rgb) };
    })
    .filter((c) => c.share > 0)
    .sort((a, b) => b.share - a.share);
}

// WCAG 2.x relative luminance and contrast ratio.
export function luminance([r, g, b]) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrastRatio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function bestTextColor(rgb) {
  const onBlack = contrastRatio(rgb, [0, 0, 0]);
  const onWhite = contrastRatio(rgb, [255, 255, 255]);
  return onBlack >= onWhite
    ? { hex: '#000000', contrast: Number(onBlack.toFixed(2)) }
    : { hex: '#ffffff', contrast: Number(onWhite.toFixed(2)) };
}

export function cssVariables(palette) {
  const lines = palette.map((c, i) => `  --color-${i + 1}: ${c.hex};`);
  return `:root {\n${lines.join('\n')}\n}`;
}
