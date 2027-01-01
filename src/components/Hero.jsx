import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { API_URL } from '../config';
import { useLang } from '../i18n';
import { socials } from '../links';
import { track } from '../lib/api';
import Dome from './Dome';

const ease = [0.16, 1, 0.3, 1];
const NAME = 'Rajabboy';

export default function Hero() {
  const { t } = useLang();
  const dome = useRef(null);
  const busy = useRef(false);
  const [ping, setPing] = useState({ state: 'idle' });

  const send = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setPing({ state: 'pending' });
    dome.current?.wave('request');
    // A sleeping free-tier server takes a while: say so and keep the dome moving.
    const pulse = setInterval(() => {
      setPing({ state: 'waking' });
      dome.current?.wave('request');
    }, 2500);
    const started = performance.now();
    try {
      const res = await fetch(`${API_URL}/api/health`, { cache: 'no-store' });
      const ms = Math.round(performance.now() - started);
      // Let the outgoing wave reach the centre before the answer leaves it.
      await new Promise((done) => setTimeout(done, Math.max(0, 850 - ms)));
      setPing({ state: res.ok ? 'ok' : 'error', status: res.status, ms });
      dome.current?.wave(res.ok ? 'ok' : 'error');
    } catch {
      setPing({ state: 'down' });
      dome.current?.wave('error');
    } finally {
      clearInterval(pulse);
      busy.current = false;
    }
  }, []);

  // First request on its own, once the tiles have landed.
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
    <section className="hero" id="home">
      <motion.button type="button" className="dome" onClick={send} aria-label={t.ping} whileTap={{ scale: 0.985 }}>
        <Dome ref={dome} />
      </motion.button>

      <div className="wrap">
        <div className="intro">
          <h1 aria-label={NAME}>
            {[...NAME].map((letter, i) => (
              <span className="mask" key={i} aria-hidden="true">
                <motion.span
                  initial={{ y: '110%', rotate: 10 }}
                  animate={{ y: 0, rotate: 0 }}
                  transition={{ duration: 1, delay: 0.25 + i * 0.05, ease }}
                >
                  {letter}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="role" {...rise(0.7)}>{t.role}</motion.p>
          <motion.p className="pitch" {...rise(0.8)}>{t.pitch}</motion.p>
          <motion.div className="actions" {...rise(0.9)}>
            <a className="btn" href="#work">{t.seeWork}</a>
            <a className="btn line" href="#contact">{t.write}</a>
          </motion.div>
          <motion.p className={`ping ${ping.state}`} role="status" {...rise(1.1)}>
            <i />
            {status ?? (
              <span>GET /api/health <b>{ping.status}</b> {ping.ms} ms</span>
            )}
          </motion.p>
          <motion.div className="socials" {...rise(1.2)}>
            {socials.map(({ type, label, href }) => (
              <a key={type} href={href} target="_blank" rel="noreferrer" onClick={() => track('click', { type })}>
                {label}
              </a>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
