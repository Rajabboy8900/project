import { Fragment } from 'react';
import { motion } from 'framer-motion';

export const ease = [0.16, 1, 0.3, 1];

export function Reveal({ as = 'div', delay = 0, children, ...props }) {
  const Tag = motion[as];
  return (
    <Tag
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px' }}
      transition={{ duration: 0.8, delay, ease }}
      {...props}
    >
      {children}
    </Tag>
  );
}

const word = {
  off: { opacity: 0, y: '0.5em', filter: 'blur(14px)' },
  on: { opacity: 1, y: 0, filter: 'blur(0px)' },
};

/** Words come into focus one after another. */
export function Title({ children }) {
  return (
    <motion.h2
      key={children}
      aria-label={children}
      initial="off"
      whileInView="on"
      viewport={{ once: true, margin: '0px 0px -60px' }}
      transition={{ staggerChildren: 0.08 }}
    >
      {children.split(' ').map((text, i) => (
        <Fragment key={i}>
          <motion.span className="word" aria-hidden="true" variants={word} transition={{ duration: 0.9, ease }}>{text}</motion.span>{' '}
        </Fragment>
      ))}
    </motion.h2>
  );
}

/** Tells the card where the cursor is; the light itself is drawn in CSS. */
export const spotlight = {
  onPointerMove(e) {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
  },
};
