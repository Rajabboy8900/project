import { useCallback, useRef } from 'react';
import { useLang } from '../i18n';
import { clamp, DARK, DIM, disc, easeBoth, easeIn, easeOut, glow, GREEN, mix, MONO, box, PALE, part, SANS, write } from '../lib/draw';
import { play } from '../lib/sound';
import Scene from './Scene';

const BURST = 0.64;
const RINGS = [[5, 290], [8, 520], [13, 790]];
const TURN = Math.PI * 2;

const nodeY = (i) => (i % 2 ? -75 : 75);
/** A point on the winding line between the stops. */
function along(s, gap) {
  const i = Math.min(2, Math.floor(s));
  const q = s - i;
  return [(i + q) * gap, mix(nodeY(i), nodeY(i + 1), (1 - Math.cos(q * Math.PI)) / 2)];
}

function journey({ c, W, H, p }, t, heard) {
  const gap = Math.min(780, W * 0.62);
  // Rests at each stop before moving on
  let s = 0;
  for (let i = 0; i < 3; i++) s += easeBoth(part(p, 0.08 + i * 0.16, 0.12));
  const [sx, sy] = along(s, gap);
  const leave = part(p, BURST - 0.06, 0.06);
  const zoom = 1 + easeIn(leave) * 1.6;

  const stop = Math.round(s);
  if (Math.abs(s - stop) < 0.06 && stop !== heard.current) {
    if (heard.current !== null) play('note', stop);
    heard.current = stop;
  }

  write(c, t.journeyTitle, W / 2, H / 2 - 270, '76px Borel', PALE, { align: 'center', alpha: 1 - leave });
  c.save();
  c.translate(W / 2, H / 2 + 40);
  c.scale(zoom, zoom);
  c.translate(-sx, -sy * 0.5);
  const line = (to, color, width) => {
    c.beginPath();
    for (let q = 0; q < to; q += 0.02) c.lineTo(...along(q, gap));
    c.lineTo(...along(to, gap));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  };
  line(3, '#3a3d3a', 3);
  line(s, GREEN, 5);

  t.journey.forEach(([label, note], i) => {
    const near = clamp(1 - Math.abs(s - i) * 4);
    const past = s > i;
    c.save();
    c.translate(i * gap, nodeY(i));
    c.scale(1 + near * 0.1, 1 + near * 0.1);
    glow(c, 0, 0, 330, near * 0.8);
    box(c, 0, 0, 300, 116, 58);
    c.fillStyle = DARK;
    c.fill();
    c.strokeStyle = past || near ? GREEN : '#5a5e5a';
    c.lineWidth = 3;
    c.stroke();
    c.globalAlpha = near;
    c.fillStyle = GREEN;
    c.fill();
    c.globalAlpha = 1;
    write(c, label, 0, 17, `600 50px ${SANS}`, near > 0.5 ? DARK : past ? PALE : DIM, { align: 'center' });
    write(c, note, 0, 120, `400 28px ${MONO}`, i === 3 ? GREEN : DIM, { align: 'center', alpha: clamp((s - i) * 5 + 1) });
    c.restore();
  });
  const moving = clamp(Math.abs(s - stop) * 12);
  glow(c, sx, sy, 190, moving);
  disc(c, sx, sy, 15 * moving, PALE);
  c.restore();
}

function system({ c, W, H, t: time, p }, t) {
  const fit = Math.min(1, W / 1750);
  const zoom = mix(4, 1, easeOut(part(p, BURST, 0.2))) * fit;
  const tall = W < 1100 ? 1.05 : 0.36; // a ring seen from above on phones, from the side on desktop
  const [x0, y0] = [W / 2, H / 2 - 70];
  const spot = (k, j) => {
    const [n, r] = RINGS[k];
    const angle = (j / n) * TURN + k * 0.35 + time * 0.09;
    return [x0 + Math.cos(angle) * r * zoom, y0 + Math.sin(angle) * r * tall * zoom, Math.sin(angle)];
  };
  glow(c, x0, y0, 640 * zoom, 0.75);
  c.lineWidth = 2;
  for (const [, r] of RINGS) {
    c.beginPath();
    c.ellipse(x0, y0, r * zoom, r * tall * zoom, 0, 0, TURN);
    c.strokeStyle = 'rgba(43,238,52,.16)';
    c.stroke();
  }

  const servers = [];
  RINGS.forEach(([n], k) => {
    for (let j = 0; j < n; j++) {
      const grow = easeOut(part(p, BURST + 0.03 + k * 0.05 + j * 0.002, 0.09));
      if (!grow) continue;
      // Each server hangs off the nearest one on the ring inside it
      const parent = k ? Math.round((j / n + 0.35 / TURN) * RINGS[k - 1][0]) % RINGS[k - 1][0] : 0;
      const [fx, fy] = k ? spot(k - 1, parent) : [x0, y0];
      const [tx, ty, depth] = spot(k, j);
      const [x, y] = [mix(fx, tx, grow), mix(fy, ty, grow)];
      c.beginPath();
      c.moveTo(fx, fy);
      c.lineTo(x, y);
      c.strokeStyle = 'rgba(43,238,52,.38)';
      c.stroke();
      const q = (time * 0.7 + j * 0.37 + k * 0.2) % 1;
      if (grow === 1) disc(c, mix(fx, tx, q), mix(fy, ty, q), 4.5, PALE);
      servers.push({ x, y, depth, grow, j });
    }
  });
  disc(c, x0, y0, 54 * Math.min(zoom / fit, 2), GREEN);
  servers.sort((a, b) => a.depth - b.depth).forEach(({ x, y, depth, grow, j }) => {
    const size = (0.85 + depth * 0.25) * grow;
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    box(c, 0, 0, 62, 46, 9);
    c.fillStyle = DARK;
    c.fill();
    c.strokeStyle = GREEN;
    c.lineWidth = 3;
    c.stroke();
    for (const row of [-9, 9]) {
      c.fillStyle = PALE;
      c.fillRect(-4, row - 2, 22, 4);
      disc(c, -17, row, 4, Math.sin(time * 5 + j * 2 + row) > -0.4 ? GREEN : '#3a3d3a');
    }
    c.restore();
  });

  const [from, to] = t.journeyEnd;
  c.font = '72px Borel';
  const [w1, w2] = [c.measureText(`${from} `).width, c.measureText(to).width];
  const stacked = w1 + w2 > W - 60;
  const y = H - (stacked ? 210 : 90);
  const left = W / 2 - (w1 + w2) / 2;
  [[from, stacked ? W / 2 - w1 / 2 : left, y, w1, PALE, 0.8], [to, stacked ? W / 2 - w2 / 2 : left + w1, stacked ? y + 110 : y, w2, GREEN, 0.87]].forEach(([text, x, ty, width, color, start]) => {
    c.save();
    c.beginPath();
    c.rect(x - 12, ty - 90, (width + 24) * easeBoth(part(p, start, 0.07)), 150);
    c.clip();
    write(c, text, x, ty, '72px Borel', color);
    c.restore();
  });

  const flash = (1 - part(p, BURST, 0.06)) ** 2;
  c.globalAlpha = flash;
  c.fillStyle = GREEN;
  c.fillRect(0, 0, W, H);
  c.globalAlpha = 1;
}

/** Follows one request from client to database and back, then pulls out to the whole system. */
export default function Journey() {
  const { t } = useLang();
  const heard = useRef(null);
  const burst = useRef(null);

  const draw = useCallback((s) => {
    const after = s.p >= BURST;
    if (after && burst.current === false) play('boom');
    burst.current = after;
    if (after) system(s, t);
    else journey(s, t, heard);
  }, [t]);

  return (
    <section className="scene journey">
      <h2 className="sr">{t.journeyTitle}</h2>
      <ol className="sr">{t.journey.map(([label, note]) => <li key={label}>{label}: {note}</li>)}</ol>
      <Scene draw={draw} still={1} />
    </section>
  );
}
