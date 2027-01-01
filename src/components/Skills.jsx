import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useLang } from '../i18n';
import { Reveal } from './Motion';

const ORDER = ['Backend', 'Databases', 'DevOps', 'Tools'];
// name, left %, top %, tilt
const TOYS = [['Node.js', 2, 8, -8], ['NestJS', 44, 0, 6], ['Java', 74, 30, -5], ['TypeScript', 12, 44, 5], ['PostgreSQL', 50, 58, -7], ['Docker', 4, 76, 9]];

export default function Skills({ skills }) {
  const { t } = useLang();
  const pen = useRef(null);
  const groups = [...new Set([...ORDER, ...skills.map((s) => s.category)])]
    .map((name) => ({ name, items: skills.filter((s) => s.category === name) }))
    .filter((group) => group.items.length > 0);

  return (
    <section className="skills" id="skills">
      <div className="wrap columns">
        <div>
          <Reveal as="h2">{t.skillsTitle}</Reveal>
          <Reveal as="p">{t.skillsText}</Reveal>
          <div className="toys" ref={pen} aria-hidden="true">
            {TOYS.map(([name, left, top, rotate], i) => (
              <motion.span
                key={name}
                className="toy"
                drag
                dragConstraints={pen}
                dragElastic={0.25}
                style={{ left: `${left}%`, top: `${top}%` }}
                initial={{ opacity: 0, y: -90, rotate: rotate * 4 }}
                whileInView={{ opacity: 1, y: 0, rotate }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.06 }}
                whileDrag={{ scale: 1.12, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 170, damping: 13, delay: i * 0.06 }}
              >
                {name}
              </motion.span>
            ))}
          </div>
        </div>
        <ul className="rows">
          {groups.map(({ name, items }, i) => (
            <Reveal as="li" key={name} delay={i * 0.06}>
              <h3>{t.cats[name] ?? name}</h3>
              <p>{items.map((s) => s.name.trim()).join(', ')}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
