import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useLang } from '../i18n';

export default function Navigation({ hasBlog }) {
  const { lang, setLang, t } = useLang();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const [solid, setSolid] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });
  const items = ['about', 'skills', 'work', ...(hasBlog ? ['blog'] : []), 'contact'];

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50%' }
    );
    document.querySelectorAll('main section[id]').forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [hasBlog]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`nav ${solid || open ? 'solid' : ''}`}>
      <motion.div className="progress" style={{ scaleX: progress }} />
      <div className="wrap">
        <a className="logo" href="#home" onClick={() => setOpen(false)}>
          <img src="/favicon.svg" alt="" width="30" height="30" />
          RajabboyDev
        </a>
        <nav id="menu" className={open ? 'open' : ''}>
          {items.map((id) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}>
              {active === id && <motion.i layoutId="here" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
              <span>{t.nav[id]}</span>
            </a>
          ))}
        </nav>
        <div className="langs" role="group" aria-label="Language / Til">
          {['uz', 'en'].map((code) => (
            <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLang(code)}>
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="burger"
          aria-label={t.menu}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
        >
          <i /><i />
        </button>
      </div>
    </header>
  );
}
