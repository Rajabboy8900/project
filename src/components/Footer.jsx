import { useLang } from '../i18n';
import { socials } from '../links';
import { track } from '../lib/api';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer>
      <div className="wrap">
        <p>© {new Date().getFullYear()} Rajabboy</p>
        {socials.map(({ type, label, href }) => (
          <a key={type} href={href} target="_blank" rel="noreferrer" onClick={() => track('click', { type })}>{label}</a>
        ))}
        <a href="#home">{t.top}</a>
      </div>
    </footer>
  );
}
