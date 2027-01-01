import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { buildDome, inset } from '../lib/girih';

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const clamp = (v) => Math.min(1, Math.max(0, v));
const easeOutBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

const WHITE = [255, 255, 255];
const SHADE = [8, 22, 96];
const WAVE_COLORS = { request: WHITE, ok: hex('#ffd98a'), error: hex('#ff5a4d') };
const WAVE_MS = 900;

const TILES = buildDome({ sides: 20, rings: 13 }).map((t) => {
  // Light falls from the upper left, so the far inner wall of the dome is the bright one.
  const light = Math.cos(t.a - Math.PI * 0.25) * t.r;
  const tone = (c) => (light > 0 ? mix(c, WHITE, light * 0.18) : mix(c, SHADE, -light * 0.2));
  return {
    ...t,
    base: tone(hex(t.color)),
    inlayBase: t.inlay && tone(hex(t.inlay)),
    shape: inset(t, 0.93),
    inlayShape: inset(t, 0.4),
    delay: t.k * 75 + ((t.i * 7919) % 11) * 22,
  };
});

/**
 * The living dome. `wave('request')` runs from the rim to the centre,
 * `wave('ok' | 'error')` runs back out: a request and its response.
 */
const Dome = forwardRef(function Dome(_props, ref) {
  const canvasRef = useRef(null);
  const waves = useRef([]);
  const wake = useRef(() => {});

  useImperativeHandle(ref, () => ({
    wave(type) {
      waves.current.push({ type, start: performance.now() });
      wake.current();
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const energy = new Float32Array(TILES.length);
    const target = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };
    const born = performance.now();
    let pointer = null;
    let size = 0;
    let visible = true;
    let frame = 0;

    const trace = (shape, t, cx, cy, scale, R) => {
      ctx.beginPath();
      shape.forEach(([x, y], n) => {
        const px = cx + (t.cx + (x - t.cx) * scale) * R;
        const py = cy + (t.cy + (y - t.cy) * scale) * R;
        n ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      });
      ctx.closePath();
    };

    const draw = (now) => {
      const R = size / 2;
      const spin = still ? 0 : now * 0.000025 + window.scrollY * 0.0004;
      const cos = Math.cos(spin);
      const sin = Math.sin(spin);
      tilt.x += (target.x - tilt.x) * 0.07;
      tilt.y += (target.y - tilt.y) * 0.07;
      waves.current = waves.current.filter((w) => now - w.start < WAVE_MS + 300);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const dpr = canvas.width / size;

      TILES.forEach((t, n) => {
        const age = still ? 1 : clamp((now - born - t.delay) / 750);
        if (age === 0) return;

        let glow = 0;
        let glowColor = WHITE;
        for (const w of waves.current) {
          const p = (now - w.start) / WAVE_MS;
          const front = w.type === 'request' ? 1.1 - p * 1.2 : p * 1.2 - 0.1;
          const g = Math.exp(-(((t.r - front) / 0.09) ** 2));
          if (g > glow) {
            glow = g;
            glowColor = WAVE_COLORS[w.type];
          }
        }

        // Deeper tiles shift further with the pointer, which reads as depth.
        const depth = (1 - t.r) * 0.13 * R;
        const ox = tilt.x * depth;
        const oy = tilt.y * depth;
        if (pointer) {
          const wx = R + ox + (t.cx * cos - t.cy * sin) * R;
          const wy = R + oy + (t.cx * sin + t.cy * cos) * R;
          const d2 = ((wx - pointer.x) ** 2 + (wy - pointer.y) ** 2) / (R * 0.17) ** 2;
          energy[n] = Math.max(energy[n], Math.exp(-d2) * 0.75);
        }
        energy[n] *= 0.955;

        const lift = Math.max(glow, energy[n]);
        const scale = (age === 1 ? 1 : Math.max(0, easeOutBack(age))) * (1 + lift * 0.14);
        const fly = 1 + (1 - age) ** 3 * 0.5;

        ctx.setTransform(cos * dpr, sin * dpr, -sin * dpr, cos * dpr, (R + ox) * dpr, (R + oy) * dpr);
        ctx.globalAlpha = clamp(age * 2);
        const cx = (t.cx * fly - t.cx) * R;
        const cy = (t.cy * fly - t.cy) * R;
        trace(t.shape, t, cx, cy, scale, R);
        ctx.fillStyle = rgb(mix(t.base, glow >= energy[n] ? glowColor : WHITE, lift * 0.8));
        ctx.fill();
        if (t.inlayBase) {
          trace(t.inlayShape, t, cx, cy, scale, R);
          ctx.fillStyle = rgb(t.inlayBase);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    };

    const loop = (now) => {
      draw(now);
      frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (still) draw(performance.now());
      else if (!frame && visible && !document.hidden) frame = requestAnimationFrame(loop);
    };
    // With reduced motion the status text carries the news; waves are dropped.
    wake.current = () => {
      if (still) waves.current = [];
      else start();
    };

    const resize = new ResizeObserver(() => {
      size = canvas.clientWidth;
      if (!size) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.height = Math.round(size * dpr);
      draw(performance.now());
    });
    resize.observe(canvas);

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    seen.observe(canvas);

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
      target.x = clamp((e.clientX / window.innerWidth + 1) / 2) * 4 - 3;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onLeave = () => {
      pointer = null;
      target.x = target.y = 0;
    };
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    document.addEventListener('visibilitychange', start);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', start);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" />;
});

export default Dome;
