import { useCallback, useRef } from 'react';
import { useLang } from '../i18n';
import { DARK, disc, easeBoth, easeIn, easeOut, layout, MONO, PALE, part, SANS, sizeToFit, write } from '../lib/draw';
import { play } from '../lib/sound';
import Scene from './Scene';

// A left curly brace, 800 tall, centred on its tip
const OUTLINE = 'M200-400C90-400 50-360 50-260L50-120C50-60 20-45-40-45L-40 45C20 45 50 60 50 120L50 260C50 360 90 400 200 400L200 310C155 310 145 295 145 250L145 110C145 45 120 15 80 0C120-15 145-45 145-110L145-250C145-295 155-310 200-310Z';
const brace = new Path2D(OUTLINE);
const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path');
ruler.setAttribute('d', OUTLINE);
const LENGTH = ruler.getTotalLength();
const POINTS = Array.from({ length: 19 }, (_, i) => ruler.getPointAtLength((LENGTH * i) / 18));

const FIRST = 0.3; // where the words begin
const EACH = 0.15;

/** A poster word whose letters climb in from behind an edge, and leave the same way. */
function poster(c, word, x, y, size, come, leave) {
  const { xs, width, cap } = layout(word, size);
  const base = y + cap / 2;
  const n = word.length;
  c.save();
  c.beginPath();
  c.rect(x - width / 2 - 40, base - cap * 1.25, width + 80, cap * 1.28);
  c.clip();
  c.font = `${size}px Anton`;
  c.fillStyle = DARK;
  [...word].forEach((letter, i) => {
    const late = (i / n) * 0.5;
    const shift = (1 - easeOut(part(come, late, 0.5)) - easeIn(part(leave, late, 0.5))) * cap * 1.4;
    c.fillText(letter, x - width / 2 + xs[i], base + shift);
  });
  c.restore();
}

function fill(c, text, width) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (c.measureText(longer).width > width) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  return lines;
}

/** As few lines as fit in `width`, of about the same length. */
function wrap(c, text, width) {
  let lines = fill(c, text, width);
  for (let w = width * 0.95; w > width / 3; w *= 0.95) {
    const next = fill(c, text, w);
    if (next.length > lines.length) break;
    lines = next;
  }
  return lines;
}

/** A pen draws a pair of braces; moments from real projects then pass through them. */
export default function Build() {
  const { t } = useLang();
  const layer = useRef(null);
  const last = useRef(-1);

  const draw = useCallback(({ c, W: w, H: h, p }) => {
    // Squarish windows are too narrow for the side-by-side layout and too short for the
    // stacked one, so there everything is drawn smaller
    const k = w > 1400 ? 1 : Math.min(1, h / 1500);
    const [W, H] = [w / k, h / k];
    c.scale(k, k);
    const wide = W > 1400;
    const reach = Math.min(860, W / 2 - 62);
    const side = (ctx, s, paint) => {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(s, 1);
      ctx.translate(-reach, 0);
      paint(ctx);
      ctx.restore();
    };

    // Braces and word share a layer where overlapping ink cancels out
    layer.current ??= document.createElement('canvas');
    const canvas = layer.current;
    const a = canvas.getContext('2d');
    if (canvas.width !== c.canvas.width || canvas.height !== c.canvas.height) Object.assign(canvas, { width: c.canvas.width, height: c.canvas.height });
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.clearRect(0, 0, canvas.width, canvas.height);
    a.setTransform(c.getTransform());
    const ink = easeBoth(part(p, 0.2, 0.09));
    if (ink) {
      a.save();
      a.beginPath();
      a.rect(0, H / 2 + 420 - ink * 840, W, 900);
      a.clip();
      for (const s of [1, -1]) side(a, s, (ctx) => { ctx.fillStyle = DARK; ctx.fill(brace); });
      a.restore();
    }
    a.globalCompositeOperation = 'xor';
    const now = Math.min(t.build.length - 1, Math.floor((p - FIRST + 0.02) / EACH));
    t.build.forEach(({ then: word }, i) => {
      if (Math.abs(i - now) > 1) return;
      const from = FIRST + i * EACH;
      const isLast = i === t.build.length - 1;
      poster(a, word, W / 2, H / 2, sizeToFit(word, wide ? 2 * (reach - 200) - 70 : W - 90), part(p, from - 0.02, 0.06), isLast ? 0 : part(p, from + EACH - 0.045, 0.05));
    });
    a.globalCompositeOperation = 'source-over';
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(canvas, 0, 0);
    c.restore();

    if (now !== last.current) {
      if (last.current !== -1 || now === 0) play('whoosh');
      last.current = now;
    }

    // The pen tool at work
    if (p < 0.29) {
      let pen = null;
      for (const [s, from] of [[1, 0], [-1, 0.1]]) {
        const q = part(p, from, 0.1);
        side(c, s, (ctx) => {
          ctx.strokeStyle = DARK;
          ctx.lineWidth = 5;
          ctx.setLineDash([LENGTH * q, LENGTH]);
          if (q) ctx.stroke(brace);
          ctx.setLineDash([]);
          ctx.lineWidth = 3;
          ctx.fillStyle = PALE;
          POINTS.slice(0, q ? Math.floor(18 * q) + 1 : 0).forEach(({ x, y }) => {
            ctx.fillRect(x - 7, y - 7, 14, 14);
            ctx.strokeRect(x - 7, y - 7, 14, 14);
          });
        });
        if (q || !pen) {
          const at = ruler.getPointAtLength(LENGTH * q);
          pen = [W / 2 + s * (at.x - reach), H / 2 + at.y];
        }
      }
      const alpha = 1 - part(p, 0.2, 0.02);
      c.globalAlpha = alpha;
      c.strokeStyle = DARK;
      c.beginPath();
      c.arc(pen[0], pen[1], 16, 0, 7);
      c.lineWidth = 3;
      c.stroke();
      c.globalAlpha = 1;
      // The question is written out while the pen works; the words that follow answer it
      const font = `${wide ? 80 : 70}px Borel`;
      c.font = font;
      const lines = wrap(c, t.buildAsk, wide ? 1040 : W - 80);
      const top = wide ? H / 2 + 30 - (lines.length - 1) * 60 : H / 2 - 400 - lines.length * 110;
      lines.forEach((line, i) => {
        const width = c.measureText(line).width;
        const y = top + i * 120;
        c.save();
        c.beginPath();
        c.rect(W / 2 - width / 2 - 14, y - 100, (width + 28) * part(p, 0.01 + (i * 0.15) / lines.length, 0.15 / lines.length), 160);
        c.clip();
        write(c, line, W / 2, y, font, DARK, { align: 'center', alpha: 1 - part(p, 0.24, 0.03) });
        c.restore();
      });
    }
    // What happened above the poster, how it is handled below
    const moment = t.build[now];
    if (moment) {
      const from = FIRST + now * EACH;
      const alpha = part(p, from + 0.005, 0.03) * (1 - part(p, from + EACH - 0.045, 0.025));
      write(c, moment.when, W / 2, H / 2 - (wide ? 290 : 470), '76px Borel', DARK, { align: 'center', alpha });
      const font = `550 ${wide ? 40 : 46}px ${SANS}`;
      c.font = font;
      const lines = wrap(c, moment.how, wide ? 980 : W - 110);
      const y = H / 2 + (wide ? 265 : 500);
      lines.forEach((line, i) => write(c, line, W / 2, y + i * 56, font, DARK, { align: 'center', alpha }));
      write(c, moment.from, W / 2, y + lines.length * 56 + 18, `500 ${wide ? 26 : 32}px ${MONO}`, DARK, { align: 'center', alpha });
    }

    // Ends as one dot that takes the page back to dark
    disc(c, W / 2, H / 2, easeIn(part(p, 0.9, 0.1)) * Math.hypot(W, H) * 0.55, DARK);
  }, [t]);

  return (
    <section className="scene build">
      <h2 className="sr">{t.buildAsk}</h2>
      <ul className="sr">{t.build.map((m) => <li key={m.then}>{m.when}: {m.then}. {m.how} ({m.from})</li>)}</ul>
      <Scene draw={draw} still={0.4} />
    </section>
  );
}
