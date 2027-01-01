import { useId } from 'react';

/** A ring of turning text around an arrow. Decorative: the link around it carries the label. */
export default function Badge({ text }) {
  const id = useId();
  return (
    <svg className="badge" viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id={id} d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" /></defs>
      <g><text><textPath href={`#${id}`} textLength="272">{`${text} • ${text} • `}</textPath></text></g>
      <path className="arrow" d="M50 70l20-20M54 50h16v16" />
    </svg>
  );
}
