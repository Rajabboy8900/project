import { useEffect, useRef } from 'react';
import { loadFonts } from '../lib/draw';

const MIN_WIDTH = 900;

/**
 * A full-screen canvas. `draw({ c, W, H, t, p })` works in a space 1080 units tall
 * (taller on narrow screens, which are always at least 900 wide); `t` is seconds and
 * `p` is how far its section has been scrolled through.
 */
export default function Scene({ draw, still, ...props }) {
  const ref = useRef(null);
  const latest = useRef(draw);
  latest.current = draw;

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas.getContext('2d');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0, shown = null, before = 0, begin = null, ready = false, visible = false;

    const paint = (now) => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const [pw, ph] = [Math.round(w * dpr), Math.round(h * dpr)];
      if (canvas.width !== pw || canvas.height !== ph) Object.assign(canvas, { width: pw, height: ph });
      begin ??= now;
      const track = canvas.parentElement.getBoundingClientRect();
      const target = calm ? still : Math.min(1, Math.max(0, -track.top / Math.max(1, track.height - h)));
      // Trails the scroll a little, so a stepping mouse wheel still looks smooth
      shown = shown === null || calm ? target : shown + (target - shown) * (1 - Math.exp(-(now - before) / 90));
      before = now;
      const k = Math.min(h / 1080, w / MIN_WIDTH) * dpr;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, pw, ph);
      c.setTransform(k, 0, 0, k, 0, 0);
      c.globalAlpha = 1;
      latest.current({ c, W: pw / k, H: ph / k, t: (now - begin) / 1000, p: shown });
    };
    const loop = (now) => {
      paint(now);
      frame = visible && !calm ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (ready && visible && !frame) {
        before = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    const resize = new ResizeObserver(() => calm && wake());
    let gone = false;
    loadFonts().finally(() => {
      if (gone) return;
      ready = true;
      watch.observe(canvas);
      resize.observe(canvas);
    });
    return () => {
      gone = true;
      visible = false;
      cancelAnimationFrame(frame);
      watch.disconnect();
      resize.disconnect();
    };
  }, [still]);

  return <canvas ref={ref} aria-hidden="true" {...props} />;
}
