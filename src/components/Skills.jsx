import { motion } from 'framer-motion';
import { useLang } from '../i18n';
import { Reveal, spotlight, Title } from './Motion';

const ORDER = ['Backend', 'Databases', 'DevOps', 'Tools'];

export default function Skills({ skills }) {
  const { t } = useLang();
  const groups = [...new Set([...ORDER, ...skills.map((s) => s.category)])]
    .map((name) => ({ name, items: skills.filter((s) => s.category === name) }))
    .filter((group) => group.items.length > 0);

  return (
    <section className="skills" id="skills">
      <div className="wrap">
        <Title>{t.skillsTitle}</Title>
        <div className="bento">
          {groups.map(({ name, items }, n) => (
            <Reveal className="card" key={name} delay={n * 0.08} {...spotlight}>
              <h3>{t.cats[name] ?? name}</h3>
              <motion.ul
                initial="off"
                whileInView="on"
                viewport={{ once: true }}
                transition={{ staggerChildren: 0.04, delayChildren: 0.2 }}
              >
                {items.map((skill) => (
                  <motion.li
                    key={skill.id ?? skill.name}
                    variants={{ off: { opacity: 0, y: 14, scale: 0.9 }, on: { opacity: 1, y: 0, scale: 1 } }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    whileHover={{ y: -4 }}
                  >
                    {skill.name}
                  </motion.li>
                ))}
              </motion.ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
