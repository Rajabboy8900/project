import { useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useLang } from '../i18n';
import { DARK, disc, easeBoth, easeIn, easeOut, glow, GREEN, layout, mix, overshoot, PALE, part, SANS, sizeToFit, write } from '../lib/draw';
import Scene from './Scene';

const LENGTH = 3.05;

const seen = () => {
  try {
    return sessionStorage.getItem('greeted') === '1';
  } catch {
    return false;
  }
};

/** Once per visit, and never for people who prefer less motion. */
export const shouldGreet = () =>
  !seen() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function pointer(c, x, y, press) {
  c.save();
  c.translate(x, y);
  c.scale(1 - press * 0.15, 1 - press * 0.15);
  c.beginPath();
  for (const [px, py] of [[0, 0], [0, 38], [10, 29], [17, 45], [24, 42], [17, 27], [30, 27]]) c.lineTo(px, py);
  c.closePath();
  c.fillStyle = PALE;
  c.fill();
  c.beginPath();
  c.roundRect(26, 46, 112, 38, 8);
  c.fillStyle = GREEN;
  c.fill();
  write(c, 'Rajabboy', 38, 72, `600 21px ${SANS}`, DARK);
  c.restore();
}

/** Index into the morning, afternoon and evening greetings. */
const timeOfDay = (hour = new Date().getHours()) => (hour >= 5 && hour < 11 ? 0 : hour >= 11 && hour < 18 ? 1 : 2);

function hello({ c, W, H, t }, word, daytime) {
  const size = Math.min(420, sizeToFit(word, W * 0.66));
  const { xs, width, cap } = layout(word, size);
  const left = W / 2 - width / 2 - 30;
  const base = H / 2 + cap / 2;
  const step = 0.8 / word.length;
  const fade = 1 - part(t, 2.5, 0.3);

  // A greeting for the visitor's own time of day, written in by hand
  c.save();
  c.font = '72px Borel';
  c.beginPath();
  c.rect(left - 12, base - cap - 190, (c.measureText(daytime).width + 24) * easeBoth(part(t, 0.5, 0.8)), 150);
  c.clip();
  write(c, daytime, left, base - cap - 78, '72px Borel', GREEN, { alpha: fade });
  c.restore();

  // The letters are typed in, and later fly off one after another
  const count = Math.floor((t - 0.3) / step) + 1;
  c.font = `${size}px Anton`;
  [...word].forEach((letter, i) => {
    const come = easeOut(part(t, 0.3 + i * step, step));
    const leave = easeIn(part(t, 2.55 + i * 0.035, 0.3));
    if (i >= count) return;
    c.fillStyle = PALE;
    c.globalAlpha = come * (1 - leave);
    c.fillText(letter, left + xs[i], base + (1 - come) * 24 - leave * 260);
  });
  c.globalAlpha = 1;
  if (t < 1.3) {
    c.fillStyle = GREEN;
    c.fillRect(left + (count < 1 ? 0 : xs[count] ?? width) + 12, base - cap - 14, 8, cap + 28);
  }

  // The full stop is the hero: it lights up, moves to the middle and floods the screen
  const pop = overshoot(part(t, 1.3, 0.3));
  const go = easeBoth(part(t, 2.5, 0.42));
  const x = mix(left + width + 52, W / 2, go);
  const y = mix(base - 36, H / 2, go) - Math.sin(go * Math.PI) * 90;
  if (t > 1.3) glow(c, x, y, 330 * pop, 0.9);

  const frame = easeOut(part(t, 1.9, 0.25)) * fade;
  if (frame > 0) {
    const [l, r, top, bottom] = [left - 34, left + width + 112, base - cap - 34, base + 34];
    c.globalAlpha = frame;
    c.strokeStyle = GREEN;
    c.fillStyle = PALE;
    c.lineWidth = 3;
    c.strokeRect(l, top, r - l, bottom - top);
    for (const [hx, hy] of [[l, top], [(l + r) / 2, top], [r, top], [l, H / 2], [r, H / 2], [l, bottom], [(l + r) / 2, bottom], [r, bottom]]) {
      c.fillRect(hx - 8, hy - 8, 16, 16);
      c.strokeRect(hx - 8, hy - 8, 16, 16);
    }
  }
  const come = easeOut(part(t, 1.4, 0.45));
  if (come && fade) {
    c.globalAlpha = come * fade;
    pointer(c, mix(W, left + width + 124, come), mix(H, base + 46, come), part(t, 1.85, 0.06) - part(t, 1.95, 0.1));
  }
  c.globalAlpha = 1;
  if (t > 1.3) disc(c, x, y, 38 * pop, GREEN);
  disc(c, W / 2, H / 2, easeIn(part(t, 2.78, 0.27)) * Math.hypot(W, H) * 0.52, GREEN);
}

/** The greeting whose full stop turns into the hero's background. A click skips it. */
export default function Loader({ onDone }) {
  const { t } = useLang();
  const ended = useRef(false);
  const word = t.hello.toUpperCase();
  const daytime = t.daytime[timeOfDay()];

  useEffect(() => {
    try {
      sessionStorage.setItem('greeted', '1');
    } catch {
      // It will simply greet again next time.
    }
    // In case the canvas never gets to run, such as in a background tab
    const timer = setTimeout(onDone, 6000);
    return () => clearTimeout(timer);
  }, [onDone]);

  const draw = useCallback((s) => {
    hello(s, word, daytime);
    if (s.t >= LENGTH && !ended.current) {
      ended.current = true;
      onDone();
    }
  }, [word, daytime, onDone]);

  return (
    <motion.div className="loader" aria-hidden="true" onClick={onDone} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <Scene draw={draw} still={0} />
    </motion.div>
  );
}
