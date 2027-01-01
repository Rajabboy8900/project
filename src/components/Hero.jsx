import { motion } from 'framer-motion';
import { useLang } from '../i18n';
import Badge from './Badge';
import LiquidWord from './LiquidWord';
import { ease } from './Motion';

export default function Hero({ ready }) {
  const { t } = useLang();
  const rise = (delay) => ({
    initial: { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : {},
    transition: { duration: 0.8, delay, ease },
  });

  return (
    <section className="hero" id="home">
      <h1 aria-label="Rajabboy"><LiquidWord text="RAJABBOY" ready={ready} /></h1>
      <motion.p className="role" {...rise(0.25)}>{t.role}</motion.p>
      <motion.p className="pitch" {...rise(0.35)}>{t.pitch}</motion.p>
      <motion.a className="scroll" href="#about" {...rise(0.5)}>{t.scroll}<i /></motion.a>
      <motion.a className="talk" href="#contact" aria-label={t.write} {...rise(0.6)}><Badge text={t.badge} /></motion.a>
    </section>
  );
}
