import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useLang } from '../i18n';
import Dialog from './Dialog';
import Flow from './Flow';
import { Reveal, spotlight, Title } from './Motion';

const splitTags = (tags) => tags.split(',').map((tag) => tag.trim()).filter(Boolean);
const isLink = (url) => Boolean(url) && url !== '#';

// "/icon.png" was the old placeholder, so it counts as "no screenshot".
function Cover({ project }) {
  const [broken, setBroken] = useState(false);
  const src = project.imageUrl;
  return (
    <div className="cover">
      {src && src !== '/icon.png' && !broken
        ? <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} />
        : <Flow tags={project.tags} />}
    </div>
  );
}

const Tags = ({ tags }) => <ul className="tags">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>;

export default function Work({ projects: raw }) {
  const { lang, t } = useLang();
  const [filter, setFilter] = useState(null);
  const [openId, setOpenId] = useState(null);

  const projects = useMemo(() => raw.map((p) => ({ ...p, tags: splitTags(p.tags) })), [raw]);
  const filters = useMemo(() => {
    const counts = {};
    projects.forEach((p) => p.tags.forEach((tag) => { counts[tag] = (counts[tag] ?? 0) + 1; }));
    return Object.keys(counts).filter((tag) => counts[tag] > 1).sort((a, b) => counts[b] - counts[a]).slice(0, 6);
  }, [projects]);

  const shown = filter ? projects.filter((p) => p.tags.includes(filter)) : projects;
  const open = projects.find((p) => p.id === openId);

  return (
    <section className="work" id="work">
      <div className="wrap">
        <Title>{t.workTitle}</Title>
        <div className="filters" role="group" aria-label={t.workTitle}>
          {[null, ...filters].map((tag) => (
            <button key={tag ?? 'all'} type="button" aria-pressed={filter === tag} onClick={() => setFilter(tag)}>
              {filter === tag && <motion.i layoutId="filter" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span>{tag ?? t.all}</span>
            </button>
          ))}
        </div>

        {/* Each card sticks a little lower than the last, so they pile up into a deck */}
        <div className="deck" key={filter ?? 'all'}>
          {shown.map((project, i) => (
            <div className="slot" key={project.id} style={{ '--i': i }}>
              <Reveal as="article" className="card" {...spotlight}>
                <div className="text">
                  <h3><button type="button" onClick={() => setOpenId(project.id)}>{project.title}</button></h3>
                  <p>{(lang === 'uz' && project.longDescription) || project.description}</p>
                  <Tags tags={project.tags} />
                  <span className="more" aria-hidden="true">{t.details}</span>
                </div>
                <Cover project={project} />
              </Reveal>
            </div>
          ))}
        </div>
      </div>

      {open && (
        <Dialog label={open.title} onClose={() => setOpenId(null)}>
          <Cover project={open} />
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
