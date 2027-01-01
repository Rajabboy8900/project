import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { API_URL } from '../config';
import { useLang } from '../i18n';
import { ease } from './Motion';
import Orb from './Orb';

const NAME = 'Rajabboy';

export default function Hero() {
  const { t } = useLang();
  const section = useRef(null);
  const orb = useRef(null);
  const busy = useRef(false);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.5]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0]);
  const [ping, setPing] = useState({ state: 'idle' });

  const send = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setPing({ state: 'pending' });
    orb.current?.wave('request');
    // A sleeping free-tier server takes a while: say so and keep the sphere moving.
    const pulse = setInterval(() => {
      setPing({ state: 'waking' });
      orb.current?.wave('request');
    }, 2500);
    const started = performance.now();
    try {
      const res = await fetch(`${API_URL}/api/health`, { cache: 'no-store' });
      const ms = Math.round(performance.now() - started);
      // Let the outgoing wave cross the sphere before the answer leaves it.
      await new Promise((done) => setTimeout(done, Math.max(0, 850 - ms)));
      setPing({ state: res.ok ? 'ok' : 'error', status: res.status, ms });
      orb.current?.wave(res.ok ? 'ok' : 'error');
    } catch {
      setPing({ state: 'down' });
      orb.current?.wave('error');
    } finally {
      clearInterval(pulse);
      busy.current = false;
    }
  }, []);

  // First request on its own, once the intro has settled.
  useEffect(() => {
    const timer = setTimeout(send, 2200);
    return () => clearTimeout(timer);
  }, [send]);

  const status = {
    idle: t.pingHint,
    pending: t.pinging,
    waking: t.waking,
    down: t.pingFail,
  }[ping.state];

  const rise = (delay) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease },
  });

  return (
    <section className="hero" id="home" ref={section}>
      <motion.div className="stage" style={{ scale, opacity }}>
        <motion.button
          type="button"
          className="orb"
          onClick={send}
          aria-label={t.ping}
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.8, ease }}
          whileTap={{ scale: 0.97 }}
        >
          <Orb ref={orb} />
        </motion.button>
      </motion.div>

      <div className="wrap intro">
        <motion.p className="role" {...rise(0.3)}>{t.role}</motion.p>
        <h1 aria-label={NAME}>
          {[...NAME].map((letter, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={{ opacity: 0, y: '0.35em', filter: 'blur(18px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.1, delay: 0.4 + i * 0.06, ease }}
            >
              {letter}
            </motion.span>
          ))}
        </h1>
        <motion.p className="pitch" {...rise(0.9)}>{t.pitch}</motion.p>
        <motion.div className="actions" {...rise(1)}>
          <a className="btn" href="#work">{t.seeWork}</a>
          <a className="btn line" href="#contact">{t.write}</a>
        </motion.div>
        <motion.p className={`ping ${ping.state}`} role="status" {...rise(1.2)}>
          <i />
          {status ?? <span>GET /api/health <b>{ping.status}</b> {ping.ms} ms</span>}
        </motion.p>
      </div>
    </section>
  );
}
