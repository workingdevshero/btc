/**
 * Makes the quiet version of the splash hero that the empty search screen shows.
 *
 *   node scripts/make-empty-state-art.mjs
 *
 * Needs ImageMagick 7 (`brew install imagemagick`). Writes hero.png, hero@2x.png
 * and hero@3x.png to assets/empty-state.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = path.join(root, 'assets/bootsplash/logo@4x.png');
const SOURCE_SIZE = 720;
const OUTPUT_FOLDER = path.join(root, 'assets/empty-state');
const POINT_SIZE = 180;

// The flat colors the splash hero is drawn in.
const SOURCE_COLORS = {
  hair: '#622021',
  mask: '#65153a',
  shadow: '#470f28',
  neck: '#1a1a1a',
  skin: '#ffc19e',
  shirt: '#dd7f5b',
  white: '#ffffff',
};

// The muted color for each of them. White (the outline, the eyes and the ₿) isn't
// listed because it becomes see-through, so the outline disappears into whatever
// background the picture sits on.
const MUTED_COLORS = {
  hair: '#d2c5bd',
  mask: '#c4b3aa',
  shadow: '#b5a298',
  neck: '#b5a298',
  skin: '#ede4dc',
  shirt: '#dfd2c8',
};

const hexToRgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

/**
 * Every pixel is one source color, or a blend of two along an edge. Finds the
 * closest such blend and makes the same blend from the new colors, which keeps
 * the edges smooth.
 */
function buildRecolor() {
  const names = Object.keys(SOURCE_COLORS);
  const from = names.map(name => hexToRgb(SOURCE_COLORS[name]));
  const to = names.map(name =>
    MUTED_COLORS[name] ? [...hexToRgb(MUTED_COLORS[name]), 1] : [0, 0, 0, 0],
  );
  const seen = new Map();

  return rgb => {
    const key = rgb.join();
    const known = seen.get(key);
    if (known) return known;

    let best = { distance: Infinity };
    for (let a = 0; a < from.length; a++) {
      for (let b = a + 1; b < from.length; b++) {
        const span = from[b].map((v, i) => v - from[a][i]);
        const length = span.reduce((sum, v) => sum + v * v, 0);
        const along =
          rgb.reduce((sum, v, i) => sum + (v - from[a][i]) * span[i], 0) /
          length;
        const t = Math.min(1, Math.max(0, along));
        const distance = rgb.reduce(
          (sum, v, i) => sum + (v - from[a][i] - t * span[i]) ** 2,
          0,
        );
        if (distance < best.distance) best = { distance, a, b, t };
      }
    }

    const alpha = to[best.a][3] * (1 - best.t) + to[best.b][3] * best.t;
    const channel = i =>
      (to[best.a][i] * to[best.a][3] * (1 - best.t) +
        to[best.b][i] * to[best.b][3] * best.t) /
      (alpha || 1);
    const result = [channel(0), channel(1), channel(2), alpha];
    seen.set(key, result);
    return result;
  };
}

const pixels = execFileSync('magick', [SOURCE, '-depth', '8', 'rgba:-'], {
  maxBuffer: 1 << 26,
});
const recolor = buildRecolor();
for (let i = 0; i < pixels.length; i += 4) {
  const [r, g, b, alpha] = recolor([pixels[i], pixels[i + 1], pixels[i + 2]]);
  pixels[i] = Math.round(r);
  pixels[i + 1] = Math.round(g);
  pixels[i + 2] = Math.round(b);
  pixels[i + 3] = Math.round(pixels[i + 3] * alpha);
}

mkdirSync(OUTPUT_FOLDER, { recursive: true });
for (const scale of [1, 2, 3]) {
  const file = path.join(
    OUTPUT_FOLDER,
    scale === 1 ? 'hero.png' : `hero@${scale}x.png`,
  );
  const size = `${POINT_SIZE * scale}x${POINT_SIZE * scale}`;
  execFileSync(
    'magick',
    [
      '-size',
      `${SOURCE_SIZE}x${SOURCE_SIZE}`,
      '-depth',
      '8',
      'rgba:-',
      '-resize',
      size,
      '-strip',
      '-define',
      'png:compression-level=9',
      '-define',
      'png:compression-filter=0',
      `PNG32:${file}`,
    ],
    { input: pixels },
  );
}
