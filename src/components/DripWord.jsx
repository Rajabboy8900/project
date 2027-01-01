import { useId, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

// x, radius, how far it falls
const DROPS = [[92, 13, 62], [150, 8, 104], [263, 15, 46], [338, 9, 92], [452, 12, 70], [520, 7, 116], [610, 14, 54], [702, 9, 98], [789, 13, 76], [872, 8, 110], [925, 11, 58]];

function Drop({ progress, x, r, fall }) {
  const cy = useTransform(progress, [0, 1], [222, 222 + fall]);
  return <motion.circle cx={x} cy={cy} r={r} />;
}

/** The word drips as it is scrolled past; the filter fuses nearby shapes like liquid. */
export default function DripWord({ text }) {
  const id = useId();
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.25'] });

  return (
    <svg ref={ref} className="drip" viewBox="0 0 1000 350" aria-hidden="true">
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
        <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
        <feMerge><feMergeNode in="goo" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <g filter={`url(#${id})`}>
        <text x="20" y="235" textLength="960" lengthAdjust="spacingAndGlyphs">{text}</text>
        {!still && DROPS.map(([x, r, fall]) => <Drop key={x} progress={scrollYProgress} x={x} r={r} fall={fall} />)}
      </g>
    </svg>
  );
}
