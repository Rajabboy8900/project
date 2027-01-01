import { Fragment } from 'react';
import { motion } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1];

export function Reveal({ as = 'div', delay = 0, children, ...props }) {
  const Tag = motion[as];
  return (
    <Tag
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px' }}
      transition={{ duration: 0.8, delay, ease }}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** Words rise out of their own line, one after another. */
export function Title({ children }) {
  return (
    <motion.h2
      key={children}
      aria-label={children}
      initial="down"
      whileInView="up"
      viewport={{ once: true, margin: '0px 0px -60px' }}
      transition={{ staggerChildren: 0.07 }}
    >
      {children.split(' ').map((word, i) => (
        <Fragment key={i}>
          <span className="mask" aria-hidden="true">
            <motion.span
              variants={{ down: { y: '115%', rotate: 4 }, up: { y: 0, rotate: 0 } }}
              transition={{ duration: 0.9, ease }}
            >
              {word}
            </motion.span>
          </span>{' '}
        </Fragment>
      ))}
    </motion.h2>
  );
}
