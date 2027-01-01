import { useState } from 'react';
import { useLang } from '../i18n';
import { formatDate } from '../lib/date';
import Markdown from '../lib/markdown';
import Dialog from './Dialog';
import { Reveal, spotlight, Title } from './Motion';

export default function Blog({ blogs }) {
  const { lang, t } = useLang();
  const [open, setOpen] = useState(null);
  const date = (value) => formatDate(value, lang);
  const meta = (blog) => `${blog.category}, ${blog.readTime} ${t.min}`;

  return (
    <section className="blog" id="blog">
      <div className="wrap">
        <Title>{t.blogTitle}</Title>
        {blogs.map((blog) => (
          <Reveal as="article" className="card" key={blog.id} {...spotlight}>
            <p className="meta">{date(blog.createdAt)}<br />{meta(blog)}</p>
            <div>
              <h3><button type="button" onClick={() => setOpen(blog)}>{blog.title}</button></h3>
              <p>{blog.summary}</p>
            </div>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7" /></svg>
          </Reveal>
        ))}
      </div>

      {open && (
        <Dialog label={open.title} onClose={() => setOpen(null)}>
          <div className="body post">
            <h2>{open.title}</h2>
            <p className="tags">{date(open.createdAt)}, {meta(open)}</p>
            <Markdown text={open.content} />
          </div>
        </Dialog>
      )}
    </section>
  );
}
