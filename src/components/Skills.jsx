import { motion } from 'framer-motion';
import { useLang } from '../i18n';
import { Reveal, Title } from './Motion';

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
        {groups.map(({ name, items }) => (
          <div className="group" key={name}>
            <Reveal as="h3">{t.cats[name] ?? name}</Reveal>
            <motion.ul
              initial="off"
              whileInView="on"
              viewport={{ once: true, margin: '0px 0px -40px' }}
              transition={{ staggerChildren: 0.045 }}
            >
              {items.map((skill) => (
                <motion.li
                  key={skill.id ?? skill.name}
                  variants={{ off: { opacity: 0, scale: 0.4, rotate: -14 }, on: { opacity: 1, scale: 1, rotate: 0 } }}
                  transition={{ type: 'spring', stiffness: 260, damping: 17 }}
                  whileHover={{ y: -6, rotate: -2 }}
                >
                  <span>{skill.name}</span>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        ))}
      </div>
    </section>
  );
}
