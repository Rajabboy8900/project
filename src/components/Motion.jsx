import { motion } from 'framer-motion';

export const ease = [0.16, 1, 0.3, 1];

export function Reveal({ as = 'div', delay = 0, children, ...props }) {
  const Tag = motion[as];
  return (
    <Tag
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -50px' }}
      transition={{ duration: 0.7, delay, ease }}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** *Starred* parts of a text take the accent colour. */
export const accent = (text) =>
  text.split('*').map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));
