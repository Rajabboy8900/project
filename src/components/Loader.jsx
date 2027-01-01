import { useEffect, useState } from 'react';
import { animate, motion } from 'framer-motion';
import { useLang } from '../i18n';
import { ease } from './Motion';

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

/** Counts to 100, writes a greeting, then lifts away. A click skips it. */
export default function Loader({ onDone }) {
  const { t } = useLang();
  const [count, setCount] = useState(0);

  useEffect(() => {
    try {
      sessionStorage.setItem('greeted', '1');
    } catch {
      // It will simply greet again next time.
    }
    const run = animate(0, 100, { duration: 1.1, ease: 'easeInOut', onUpdate: (v) => setCount(Math.round(v)) });
    const timer = setTimeout(onDone, 2500);
    return () => {
      run.stop();
      clearTimeout(timer);
    };
  }, [onDone]);

  return (
    <motion.div className="loader" aria-hidden="true" onClick={onDone} exit={{ y: '-100%' }} transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}>
      {count < 100 ? (
        <p>{count}%</p>
      ) : (
        <motion.span
          initial={{ clipPath: 'inset(-20% 100% -20% -5%)' }}
          animate={{ clipPath: 'inset(-20% -5% -20% -5%)' }}
          transition={{ duration: 0.9, ease }}
        >
          {t.hello}
        </motion.span>
      )}
    </motion.div>
  );
}
