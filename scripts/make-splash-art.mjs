/**
 * Draws the splash screen: orange rays with a halftone toward the edges and a
 * cream glow behind the hero, and the full color hero with a soft shadow.
 *
 *   node scripts/make-splash-art.mjs
 *
 * Needs ImageMagick 7 (`brew install imagemagick`). Writes the pictures to
 * assets/splash for the app and to Images.xcassets for the iOS launch screen,
 * which have to match so that nothing moves when the app takes over.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const inRoot = file => path.join(root, file);
const IMAGE_SETS = 'ios/btc-checker/Images.xcassets';

// The burst is a square of 900 points, a little more than most screens are tall,
// and gets scaled to cover the screen. iOS refuses launch screens whose pictures
// take more than 25 MB in memory; at 2000 pixels this one takes 16 MB.
const BURST_POINTS = 900;
const BURST_PIXELS = 2000;
const SAMPLES = 3; // per pixel in each direction, for smooth edges

const ORANGE = [0xf7, 0x93, 0x1a];
const RAY = [0xff, 0xc1, 0x5e];
const RAY_COUNT = 14;
const DOT = [0xe2, 0x65, 0x0f];
const DOT_OPACITY = 0.55;
const DOT_SPACING = 12;
const GLOW_RADIUS = 330;
const GLOW_STOPS = [
  { at: 0, color: [0xff, 0xf3, 0xd6], opacity: 1 },
  { at: 0.42, color: [0xff, 0xe2, 0xa8], opacity: 0.85 },
  { at: 1, color: [0xff, 0xc1, 0x5e], opacity: 0 },
];

const mix = (from, to, t) => from.map((v, i) => v + (to[i] - v) * t);

const dotRadius = distance => Math.min((distance - 230) / 75, 4.6);

function isInDot(x, y) {
  const row = Math.round(y / DOT_SPACING);
  const shift = row % 2 ? DOT_SPACING / 2 : 0;
  const dotX = Math.round((x - shift) / DOT_SPACING) * DOT_SPACING + shift;
  const dotY = row * DOT_SPACING;
  const radius = dotRadius(Math.hypot(dotX, dotY));
  return radius > 0.35 && Math.hypot(x - dotX, y - dotY) < radius;
}

function glowAt(distance) {
  const t = distance / GLOW_RADIUS;
  if (t >= 1) return { color: RAY, opacity: 0 };
  const next = GLOW_STOPS.findIndex(stop => stop.at > t);
  const [a, b] = [GLOW_STOPS[next - 1], GLOW_STOPS[next]];
  const along = (t - a.at) / (b.at - a.at);
  return {
    color: mix(a.color, b.color, along),
    opacity: a.opacity + (b.opacity - a.opacity) * along,
  };
}

/** The color at a point, measured in points from the center of the burst. */
function colorAt(x, y) {
  const turn = Math.atan2(y, x) / (2 * Math.PI) + 1;
  const isRay = (turn * RAY_COUNT) % 1 < 0.5;
  let color = isRay ? RAY : ORANGE;
  if (isInDot(x, y)) color = mix(color, DOT, DOT_OPACITY);
  const glow = glowAt(Math.hypot(x, y));
  return mix(color, glow.color, glow.opacity);
}

function drawBurst() {
  const pixels = Buffer.alloc(BURST_PIXELS * BURST_PIXELS * 3);
  const step = BURST_POINTS / BURST_PIXELS / SAMPLES;
  const toPoint = sample => (sample + 0.5) * step - BURST_POINTS / 2;
  let offset = 0;
  for (let row = 0; row < BURST_PIXELS; row++) {
    for (let column = 0; column < BURST_PIXELS; column++) {
      const sum = [0, 0, 0];
      for (let i = 0; i < SAMPLES * SAMPLES; i++) {
        const x = toPoint(column * SAMPLES + (i % SAMPLES));
        const y = toPoint(row * SAMPLES + Math.floor(i / SAMPLES));
        colorAt(x, y).forEach((v, c) => (sum[c] += v));
      }
      for (const v of sum) {
        pixels[offset++] = Math.round(v / (SAMPLES * SAMPLES));
      }
    }
  }
  return pixels;
}

const burst = inRoot('assets/splash/burst.jpg');
const size = `${BURST_PIXELS}x${BURST_PIXELS}`;
execFileSync(
  'magick',
  // prettier-ignore
  ['-size', size, '-depth', '8', 'rgb:-', '-sampling-factor', '4:4:4', '-quality', '92', '-strip', burst],
  { input: drawBurst() },
);
copyFileSync(burst, inRoot(`${IMAGE_SETS}/SplashBurst.imageset/burst.jpg`));

// The hero is 230 points wide, on a 270 point canvas that leaves room for the shadow.
for (const scale of [1, 2, 3]) {
  const suffix = scale === 1 ? '' : `@${scale}x`;
  const logo = inRoot(`assets/splash/logo${suffix}.png`);
  const hero = `${230 * scale}x${230 * scale}`;
  const canvas = `${270 * scale}x${270 * scale}`;
  // prettier-ignore
  execFileSync('magick', [
    inRoot('assets/bootsplash/logo@4x.png'), '-resize', hero,
    '-background', 'none', '-gravity', 'center', '-extent', canvas,
    '(', '+clone', '-fill', '#2a0a1a', '-colorize', '100',
    '-channel', 'A', '-blur', `0x${7 * scale}`, '-evaluate', 'multiply', '0.28', '+channel',
    '-roll', `+0+${5 * scale}`, ')',
    '+swap', '-composite', '-strip', `PNG32:${logo}`,
  ]);
  copyFileSync(
    logo,
    inRoot(
      `${IMAGE_SETS}/BootSplashLogo-65cb07.imageset/logo-65cb07${suffix}.png`,
    ),
  );
}
