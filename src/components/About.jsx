import { useLang } from '../i18n';
import { accent, Reveal } from './Motion';
import Strand from './Strand';

export default function About() {
  const { t } = useLang();
  return (
    <section className="about" id="about">
      <div className="wrap">
        <Reveal as="h2">{t.nav.about}</Reveal>
        <Strand />
        <div className="columns">
          <Reveal as="p" className="statement">{accent(t.statement)}</Reveal>
          <div>
            {t.about.map((text, i) => <Reveal as="p" key={i} delay={i * 0.08}>{text}</Reveal>)}
            <Reveal as="dl" delay={0.16}>
              {t.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
