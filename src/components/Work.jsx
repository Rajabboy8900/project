import { useMemo, useState } from 'react';
import { useLang } from '../i18n';
import Badge from './Badge';
import Dialog from './Dialog';
import DripWord from './DripWord';
import Marquee from './Marquee';
import { Reveal } from './Motion';

const splitTags = (tags) => tags.split(',').map((tag) => tag.trim()).filter(Boolean);
const isLink = (url) => Boolean(url) && url !== '#';
// "/icon.png" was the old placeholder, so it counts as "no screenshot".
const shot = (project) => (project.imageUrl && project.imageUrl !== '/icon.png' ? project.imageUrl : null);

// The second layer opens as a circle from wherever the cursor came in.
const aim = (e) => {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
};

const Tags = ({ tags }) => <ul className="tags">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>;

export default function Work({ projects: raw, skills }) {
  const { lang, t } = useLang();
  const [openId, setOpenId] = useState(null);
  const projects = useMemo(() => raw.map((p) => ({ ...p, tags: splitTags(p.tags) })), [raw]);
  const open = projects.find((p) => p.id === openId);

  return (
    <section className="work" id="work">
      <div className="wrap">
        <h2 className="sr">{t.workTitle}</h2>
        <DripWord key={lang} text={t.workWord} />
      </div>
      <Marquee skills={skills} />
      <div className={`wrap cards ${projects.length % 2 ? 'odd' : ''}`}>
        {projects.map((project) => (
          <Reveal as="article" key={project.id} onPointerEnter={aim} onPointerLeave={aim}>
            <div className="front">
              {shot(project) && <img src={shot(project)} alt="" loading="lazy" onError={(e) => e.currentTarget.remove()} />}
              <h3><button type="button" onClick={() => setOpenId(project.id)}>{project.title}</button></h3>
              <p aria-hidden="true">{project.tags.join(', ')}</p>
              <span className="plus" aria-hidden="true" />
            </div>
            <div className="back">
              <b aria-hidden="true">{project.title}</b>
              <p>{(lang === 'uz' && project.longDescription) || project.description}</p>
              <Tags tags={project.tags} />
              <Badge text={t.details} />
            </div>
          </Reveal>
        ))}
      </div>

      {open && (
        <Dialog label={open.title} onClose={() => setOpenId(null)}>
          {shot(open) && <img className="shot" src={shot(open)} alt="" />}
          <div className="body">
            <h2>{open.title}</h2>
            <Tags tags={open.tags} />
            <p>{open.description}</p>
            {open.longDescription && <p>{open.longDescription}</p>}
            <div className="actions">
              {isLink(open.link) && <a className="btn" href={open.link} target="_blank" rel="noreferrer">{t.live}</a>}
              {isLink(open.githubLink) && <a className="btn line" href={open.githubLink} target="_blank" rel="noreferrer">{t.code}</a>}
            </div>
          </div>
        </Dialog>
      )}
    </section>
  );
}
