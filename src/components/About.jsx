import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useLang } from '../i18n';
import { Reveal, spotlight, Title } from './Motion';

function Count({ to }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const still = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!seen || still) return;
    const run = animate(0, to, { duration: 1.6, ease: 'easeOut', onUpdate: (v) => setValue(Math.round(v)) });
    return () => run.stop();
  }, [seen, still, to]);

  return <b ref={ref}>{still ? to : value}+</b>;
}

function Word({ progress, from, to, children }) {
  const opacity = useTransform(progress, [from, to], [0.2, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

/** The statement lights up word by word as it is scrolled through. */
function Statement({ text }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] });
  const words = text.split(' ');
  return (
    <p className="statement" ref={ref}>
      {still
        ? text
        : words.map((word, i) => (
            <Word key={i} progress={scrollYProgress} from={i / words.length} to={(i + 1) / words.length}>{word}</Word>
          ))}
    </p>
  );
}

export default function About() {
  const { lang, t } = useLang();
  return (
    <section className="about" id="about">
      <div className="wrap">
        <Title>{t.aboutTitle}</Title>
        <Statement key={lang} text={t.about[0]} />
        <div className="facts">
          <Reveal className="card" {...spotlight}><p>{t.about[1]}</p></Reveal>
          <Reveal className="card stat" delay={0.1} {...spotlight}><Count to={1} /><p>{t.years}</p></Reveal>
          <Reveal className="card stat" delay={0.2} {...spotlight}><Count to={20} /><p>{t.projects}</p></Reveal>
        </div>
      </div>
    </section>
  );
}
