import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useLang } from '../i18n';
import { Reveal, Title } from './Motion';
import Rosette from './Rosette';

function Count({ to }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const still = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!seen || still) return;
    const run = animate(0, to, { duration: 1.4, ease: 'easeOut', onUpdate: (v) => setValue(Math.round(v)) });
    return () => run.stop();
  }, [seen, still, to]);

  return <b ref={ref}>{still ? to : value}+</b>;
}

export default function About() {
  const { t } = useLang();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-35, 35]);

  return (
    <section className="about" id="about" ref={ref}>
      <div className="wrap">
        <div className="portrait">
          <motion.div className="halo" style={{ rotate }}><Rosette full seed={0} /></motion.div>
          <motion.img
            src="/portrait.webp"
            alt={t.photoAlt}
            width="525"
            height="525"
            loading="lazy"
            initial={{ scale: 0.6, rotate: -25, opacity: 0 }}
            whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 90, damping: 14 }}
          />
        </div>
        <div>
          <Title>{t.aboutTitle}</Title>
          {t.about.map((text, i) => <Reveal as="p" key={i} delay={0.1 * i}>{text}</Reveal>)}
          <Reveal className="stats" delay={0.2}>
            <p><Count to={1} />{t.years}</p>
            <p><Count to={20} />{t.projects}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
