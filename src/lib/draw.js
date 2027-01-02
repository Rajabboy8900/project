// Shared canvas helpers for the animated scenes.
export const DARK = '#141414';
export const GREEN = '#2bee34';
export const PALE = '#eef2ee';
export const DIM = '#9ba09b';
export const SANS = "'Geist Variable'";
export const MONO = "'Geist Mono Variable'";

export const clamp = (v) => Math.min(1, Math.max(0, v));
/** How far `t` is through the stretch that starts at `from` and lasts `length`, 0 to 1. */
export const part = (t, from, length) => clamp((t - from) / length);
export const mix = (a, b, x) => a + (b - a) * x;
export const easeOut = (x) => 1 - (1 - x) ** 4;
export const easeIn = (x) => x ** 3;
export const easeBoth = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);
export const overshoot = (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;

export const loadFonts = () =>
  Promise.all(['100px Anton', '100px Borel', `600 50px ${SANS}`, `500 30px ${MONO}`].map((f) => document.fonts.load(f, 'Aa‘’')));

const ruler = document.createElement('canvas').getContext('2d');
const known = new Map();
/** Letter positions, width and cap height of a poster word at 100px. */
function measure(text) {
  if (!known.has(text)) {
    ruler.font = '100px Anton';
    known.set(text, {
      xs: [...text].map((_, i) => ruler.measureText(text.slice(0, i)).width),
      width: ruler.measureText(text).width,
      cap: ruler.measureText('H').actualBoundingBoxAscent,
    });
  }
  return known.get(text);
}
export function layout(text, size) {
  const { xs, width, cap } = measure(text);
  const k = size / 100;
  return { xs: xs.map((x) => x * k), width: width * k, cap: cap * k };
}
export const sizeToFit = (text, width) => (100 * width) / measure(text).width;

export function write(c, text, x, y, font, color, { align = 'left', alpha = 1 } = {}) {
  if (alpha <= 0) return;
  c.save();
  c.globalAlpha *= alpha;
  c.font = font;
  c.fillStyle = color;
  c.textAlign = align;
  c.fillText(text, x, y);
  c.restore();
}

export function glow(c, x, y, r, power = 1) {
  if (r <= 0 || power <= 0) return;
  const fill = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [stop, a] of [[0, 0.55], [0.2, 0.28], [0.5, 0.08], [1, 0]]) fill.addColorStop(stop, `rgba(43,238,52,${a * power})`);
  c.fillStyle = fill;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

export function disc(c, x, y, r, color) {
  if (r <= 0) return;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = color;
  c.fill();
}

export function box(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, r);
}
