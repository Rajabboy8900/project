import { useId } from 'react';

const SPOTS = [[24, 52], [150, 150], [262, 58], [286, 208], [52, 226]];

/** A small live diagram of the project's own stack, with packets moving between its parts. */
export default function Flow({ tags }) {
  const id = useId();
  const nodes = tags.slice(0, SPOTS.length).map((label, i) => {
    const width = label.length * 8.6 + 42;
    const [x, y] = SPOTS[i];
    return { label, width, x: Math.min(x, 408 - width), y };
  });
  const centre = (n) => [n.x + n.width / 2, n.y + 20];
  const links = nodes.slice(1).map((node, i) => {
    const [x1, y1] = centre(nodes[i]);
    const [x2, y2] = centre(node);
    return `M${x1} ${y1} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`;
  });

  return (
    <svg className="flow" viewBox="0 0 420 300" aria-hidden="true">
      <defs>
        <pattern id={`${id}dots`} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" />
        </pattern>
      </defs>
      <rect width="420" height="300" fill={`url(#${id}dots)`} className="dots" />
      {links.map((d, i) => (
        <g key={d}>
          <path d={d} className="wire" />
          <path d={d} className="packet" pathLength="100" style={{ animationDelay: `${i * 0.7}s` }} />
        </g>
      ))}
      {nodes.map((n) => (
        <g key={n.label} transform={`translate(${n.x} ${n.y})`}>
          <rect width={n.width} height="40" rx="12" className="node" />
          <circle cx="19" cy="20" r="4" className="led" />
          <text x="32" y="25">{n.label}</text>
        </g>
      ))}
    </svg>
  );
}
