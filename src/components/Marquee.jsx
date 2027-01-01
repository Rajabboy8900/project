/** Decorative: the same names are listed properly in the skills section. */
export default function Marquee({ skills }) {
  const names = skills.map((s) => s.name.replace(/\s*\(.*\)/, ''));
  return (
    <div className="marquee" aria-hidden="true">
      <div>
        {[0, 1].map((copy) => (
          <p key={copy}>{names.map((name, i) => <span key={i}>{name}</span>)}</p>
        ))}
      </div>
    </div>
  );
}
