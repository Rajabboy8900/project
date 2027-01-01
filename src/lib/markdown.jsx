import { Fragment } from 'react';

const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;

// Plain text goes through React, so post content can never inject HTML.
function inline(text) {
  return text.split(INLINE).map((part, i) => {
    if (/^`[^`]+`$/.test(part)) return <code key={i}>{part.slice(1, -1)}</code>;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{inline(part.slice(2, -2))}</strong>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

const ITEM = /^\s*(?:[-*]|(\d+)\.)\s+(.*)$/;

/** The subset the admin editor promises: headings, lists, code blocks, bold, code and links. */
export default function Markdown({ text }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const heading = line.match(/^(#{1,6})\s+(.*)$/);

    if (!line.trim()) {
      i++;
    } else if (line.startsWith('```')) {
      const code = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) code.push(lines[i]);
      i++;
      out.push(<pre key={out.length} tabIndex={0}><code>{code.join('\n')}</code></pre>);
    } else if (heading) {
      const Tag = heading[1].length > 3 ? 'h4' : 'h3';
      out.push(<Tag key={out.length}>{inline(heading[2])}</Tag>);
      i++;
    } else if (ITEM.test(line)) {
      const List = line.match(ITEM)[1] ? 'ol' : 'ul';
      const items = [];
      for (; i < lines.length && ITEM.test(lines[i]); i++) items.push(lines[i].match(ITEM)[2]);
      out.push(<List key={out.length}>{items.map((item, n) => <li key={n}>{inline(item)}</li>)}</List>);
    } else {
      const words = [line];
      for (i++; i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```)/.test(lines[i]) && !ITEM.test(lines[i]); i++) {
        words.push(lines[i]);
      }
      out.push(<p key={out.length}>{inline(words.join(' '))}</p>);
    }
  }
  return <>{out}</>;
}
