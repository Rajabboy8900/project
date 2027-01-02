import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const spring = { stiffness: 420, damping: 34, mass: 0.6 };

// Surfaces painted in the light colour, where the dot has to be dark
const LIGHT = '.hero, .build, .nav:not(.solid), .cards article, .rows li, .btn:not(.line), .toy:nth-child(odd), .close, footer';

/** A dot that trails the real cursor and swells over anything clickable. */
export default function Cursor() {
  const [enabled] = useState(
    () => window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [active, setActive] = useState(false);
  const [dark, setDark] = useState(false);
  const [shown, setShown] = useState(false);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, spring);
  const y = useSpring(py, spring);

  useEffect(() => {
    if (!enabled) return;
    const move = (e) => {
      px.set(e.clientX);
      py.set(e.clientY);
      setShown(true);
      setDark(Boolean(e.target.closest?.(LIGHT)));
      setActive(Boolean(e.target.closest?.('a, button, .toy')));
    };
    const leave = () => setShown(false);
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [enabled, px, py]);

  if (!enabled) return null;
  return (
    <motion.div
      className={`cursor ${dark ? 'dark' : ''}`}
      aria-hidden="true"
      style={{ x, y }}
      animate={{ scale: !shown ? 0 : active ? 1 : 0.3, opacity: active ? 0.28 : 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
    />
  );
}
