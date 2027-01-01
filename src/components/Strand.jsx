import { useEffect, useRef } from 'react';

const REST = 'M0 40Q500 40 1000 40';

/** A taut line: pull it with the cursor and it rings until it settles. */
export default function Strand() {
  const box = useRef(null);
  const path = useRef(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const bend = (x, y) => path.current.setAttribute('d', `M0 40Q${x} ${y} 1000 40`);
  const pull = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cancelAnimationFrame(frame.current);
    const r = box.current.getBoundingClientRect();
    box.current.pulled = [((e.clientX - r.left) / r.width) * 1000, ((e.clientY - r.top) / r.height) * 80];
    // A quadratic curve reaches half way to its control point
    bend(box.current.pulled[0], 40 + (box.current.pulled[1] - 40) * 2);
  };
  const release = () => {
    if (!box.current.pulled) return;
    const [x, y] = box.current.pulled;
    const start = performance.now();
    box.current.pulled = null;
    const ring = (now) => {
      const s = (now - start) / 1000;
      const swing = (y - 40) * 2 * Math.exp(-s * 3.2) * Math.cos(s * 34);
      if (s > 1.8) return path.current.setAttribute('d', REST);
      bend(x, 40 + swing);
      frame.current = requestAnimationFrame(ring);
    };
    frame.current = requestAnimationFrame(ring);
  };

  return (
    <svg ref={box} className="strand" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true" onPointerMove={pull} onPointerLeave={release}>
      <rect width="1000" height="80" fill="transparent" />
      <path ref={path} d={REST} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
