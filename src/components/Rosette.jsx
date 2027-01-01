import { useMemo } from 'react';
import { buildDome, inset, PALETTES } from '../lib/girih';

const toPoints = (points) => points.map((p) => p.map((n) => n.toFixed(3)).join(',')).join(' ');

/** A still dome. The seed picks its symmetry, colours and crop, so each project gets its own. */
export default function Rosette({ seed = 0, full = false, className = '' }) {
  const sides = [16, 12, 20, 10, 14][seed % 5];
  const tiles = useMemo(
    () => buildDome({ sides, rings: full ? 7 : 9, palette: PALETTES[seed % PALETTES.length] }),
    [sides, seed, full]
  );
  const box = full
    ? '-1 -1 2 2'
    : ['-.95 -.5 1.6 1', '-.5 -.72 1.6 1', '-.8 -.2 1.6 1', '-1 -.75 1.6 1'][(seed * 3 + 1) % 4];

  return (
    <svg className={`rosette ${className}`} viewBox={box} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g>
        {tiles.map((t) => (
          <g key={`${t.k}-${t.i}`}>
            <polygon points={toPoints(inset(t, 0.93))} fill={t.color} />
            {t.inlay && <polygon points={toPoints(inset(t, 0.4))} fill={t.inlay} />}
          </g>
        ))}
      </g>
    </svg>
  );
}
