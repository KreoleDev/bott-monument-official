// Remove a plain paper/background color while preserving antialiased ink edges.
export function removeSignatureBackground(pixels: Uint8ClampedArray, width: number, height: number) {
  const border: number[][] = [[], [], []];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x !== 0 && y !== 0 && x !== width - 1 && y !== height - 1) continue;
      const i = (y * width + x) * 4;
      if (pixels[i + 3] < 240) continue;
      for (let c = 0; c < 3; c++) border[c].push(pixels[i + c]);
    }
  }
  // Already-transparent uploads need no background removal.
  if (border[0].length === 0) return;
  const background = border.map((channel) => {
    channel.sort((a, b) => a - b);
    return channel[Math.floor(channel.length / 2)];
  });
  for (let i = 0; i < pixels.length; i += 4) {
    let coverage = 0;
    for (let c = 0; c < 3; c++) {
      const difference = pixels[i + c] - background[c];
      const range = difference < 0 ? background[c] : 255 - background[c];
      coverage = Math.max(coverage, Math.max(0, Math.abs(difference) - 12) / Math.max(1, range - 12));
    }
    coverage = Math.min(1, coverage);
    if (coverage === 0) {
      pixels[i + 3] = 0;
      continue;
    }
    for (let c = 0; c < 3; c++) {
      pixels[i + c] = background[c] + (pixels[i + c] - background[c]) / coverage;
    }
    pixels[i + 3] = Math.round(pixels[i + 3] * coverage);
  }
}
