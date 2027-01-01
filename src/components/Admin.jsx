import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { formatDateTime } from '../lib/date';
import '../styles/admin.css';

const COLLECTIONS = {
  projects: {
    label: 'Loyihalar',
    one: 'loyiha',
    empty: { title: '', tags: '', description: '', longDescription: '', link: '', githubLink: '', imageUrl: '' },
    fields: [
      { name: 'title', label: 'Nomi', required: true, max: 200 },
      { name: 'tags', label: 'Teglar (vergul bilan: NestJS,PostgreSQL)', required: true, max: 500 },
      { name: 'description', label: 'Qisqa tavsif (inglizcha)', rows: 3, required: true, max: 2000 },
      { name: 'longDescription', label: 'Batafsil tavsif (o‘zbekcha)', rows: 5, max: 10000 },
      { name: 'link', label: 'Sayt havolasi (https://…)', max: 2000 },
      { name: 'githubLink', label: 'GitHub havolasi (https://…)', max: 2000 },
      { name: 'imageUrl', label: 'Rasm havolasi (bo‘sh bo‘lsa, naqsh chiqadi)', max: 2000 },
    ],
    columns: ['title', 'tags'],
  },
  skills: {
    label: 'Ko‘nikmalar',
    one: 'ko‘nikma',
    empty: { name: '', category: 'Backend' },
    fields: [
      { name: 'name', label: 'Nomi', required: true, max: 100 },
      { name: 'category', label: 'Bo‘lim', options: ['Backend', 'Databases', 'DevOps', 'Tools'] },
    ],
    columns: ['name', 'category'],
  },
  blogs: {
    label: 'Blog',
    one: 'maqola',
    empty: { title: '', summary: '', content: '', category: 'Backend', readTime: 3 },
    fields: [
      { name: 'title', label: 'Sarlavha', required: true, max: 200 },
      { name: 'category', label: 'Bo‘lim', required: true, max: 50 },
      { name: 'readTime', label: 'O‘qish vaqti (daqiqa)', type: 'number', required: true },
      { name: 'summary', label: 'Qisqa mazmuni', rows: 2, required: true, max: 1000 },
      { name: 'content', label: 'Matn (Markdown: ### sarlavha, - ro‘yxat, **qalin**, ``` kod)', rows: 14, required: true, max: 100000 },
    ],
    columns: ['title', 'category'],
  },
};

const TABS = { ...Object.fromEntries(Object.entries(COLLECTIONS).map(([k, c]) => [k, c.label])), messages: 'Xabarlar', analytics: 'Statistika' };

const explain = (error) => {
  if (error.status === 400) return 'Maydonlar noto‘g‘ri to‘ldirilgan. Havolalar https:// bilan boshlanishi kerak.';
  if (error.status === 429) return 'Urinishlar juda ko‘p. 15 daqiqadan keyin qayta urinib ko‘ring.';
  if (error.status) return `Server xatosi (${error.status}).`;
  return 'Server bilan aloqa yo‘q.';
};

function Login({ onToken }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    try {
      onToken((await api('/admin/login', { method: 'POST', body })).token);
    } catch (err) {
      setError(err.status === 401 ? 'Login yoki parol noto‘g‘ri.' : explain(err));
      setBusy(false);
    }
  };

  return (
    <main className="admin login">
      <form onSubmit={submit}>
        <img src="/favicon.svg" alt="" width="64" height="64" />
        <h1>Admin panel</h1>
        <label>Login<input name="username" autoComplete="username" required /></label>
        <label>Parol<input name="password" type="password" autoComplete="current-password" required /></label>
        <button className="primary" disabled={busy}>{busy ? 'Kirilmoqda…' : 'Kirish'}</button>
        <p className="error" role="alert">{error}</p>
        <a href="#home">Saytga qaytish</a>
      </form>
    </main>
  );
}

function Collection({ type, call, notify }) {
  const { one, empty, fields, columns } = COLLECTIONS[type];
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    call(`/${type}`).then(setItems).catch((e) => notify(explain(e), true));
  }, [type, call, notify]);

  const submit = async (e) => {
    e.preventDefault();
    const { id, ...body } = form;
    setBusy(true);
    try {
      const saved = await call(id ? `/${type}/${id}` : `/${type}`, { method: id ? 'PUT' : 'POST', body });
      setItems((list) => (id ? list.map((x) => (x.id === id ? saved : x)) : [...(list ?? []), saved]));
      setForm(empty);
      notify('Saqlandi.');
    } catch (err) {
      notify(explain(err), true);
    } finally {
      setBusy(false);
    }
  };

  const edit = (item) => {
    const values = Object.keys(empty).map((key) => [key, item[key] ?? '']);
    setForm({ id: item.id, ...Object.fromEntries(values) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (item) => {
    if (!window.confirm(`“${item[columns[0]]}” o‘chirilsinmi? Buni qaytarib bo‘lmaydi.`)) return;
    try {
      await call(`/${type}/${item.id}`, { method: 'DELETE' });
      setItems((list) => list.filter((x) => x.id !== item.id));
      if (form.id === item.id) setForm(empty);
      notify('O‘chirildi.');
    } catch (err) {
      notify(explain(err), true);
    }
  };

  return (
    <div className="split">
      <form onSubmit={submit}>
        <h2>{form.id ? `Tahrirlash: ${one}` : `Yangi ${one}`}</h2>
        {fields.map(({ name, label, rows, options, max, type: inputType = 'text', required }) => {
          const props = {
            name,
            required,
            value: form[name],
            onChange: (e) => setForm({ ...form, [name]: e.target.value }),
          };
          return (
            <label key={name}>
              {label}
              {options ? (
                <select {...props}>
                  {[...new Set([...options, form[name]])].map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : rows ? (
                <textarea {...props} rows={rows} maxLength={max} />
              ) : (
                <input {...props} type={inputType} maxLength={max} {...(inputType === 'number' ? { min: 1, max: 120 } : {})} />
              )}
            </label>
          );
        })}
        <div className="row">
          <button className="primary" disabled={busy}>{busy ? 'Saqlanmoqda…' : 'Saqlash'}</button>
          {form.id && <button type="button" onClick={() => setForm(empty)}>Bekor qilish</button>}
        </div>
      </form>

      <ul className="list">
        {items === null && <li>Yuklanmoqda…</li>}
        {items?.length === 0 && <li>Hozircha bo‘sh. Birinchi yozuvni formadan qo‘shing.</li>}
        {items?.map((item) => (
          <li key={item.id}>
            <p><b>{item[columns[0]]}</b><br />{item[columns[1]]}</p>
            <button onClick={() => edit(item)}>Tahrirlash</button>
            <button className="danger" onClick={() => remove(item)}>O‘chirish</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Messages({ call, notify }) {
  const [items, setItems] = useState(null);

  useEffect(() => {
    call('/messages').then(setItems).catch((e) => notify(explain(e), true));
  }, [call, notify]);

  const remove = async (id) => {
    if (!window.confirm('Xabar o‘chirilsinmi? Buni qaytarib bo‘lmaydi.')) return;
    try {
      await call(`/messages/${id}`, { method: 'DELETE' });
      setItems((list) => list.filter((m) => m.id !== id));
    } catch (err) {
      notify(explain(err), true);
    }
  };

  return (
    <ul className="list">
      {items === null && <li>Yuklanmoqda…</li>}
      {items?.length === 0 && <li>Hali xabar kelmagan.</li>}
      {items?.map((m) => (
        <li key={m.id}>
          <div>
            <p><b>{m.name}</b>, <a href={`mailto:${m.email}`}>{m.email}</a><br /><small>{formatDateTime(m.createdAt)}</small></p>
            <p className="message">{m.message}</p>
          </div>
          <button className="danger" onClick={() => remove(m.id)}>O‘chirish</button>
        </li>
      ))}
    </ul>
  );
}

const countBy = (logs, key) =>
  Object.entries(logs.reduce((acc, log) => ({ ...acc, [log[key]]: (acc[log[key]] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);

function Analytics({ call, notify }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([call('/analytics'), call('/analytics/logs')])
      .then(([stats, logs]) => setData({ stats, logs }))
      .catch((e) => notify(explain(e), true));
  }, [call, notify]);

  if (!data) return <p>Yuklanmoqda…</p>;
  const { stats, logs } = data;
  const totals = [
    ['Sahifa ko‘rishlari', stats.pageViews],
    ['Telegram', stats.telegramClicks],
    ['GitHub', stats.githubClicks],
    ['LinkedIn', stats.linkedinClicks],
  ];

  return (
    <>
      <dl className="totals">
        {totals.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <h2>Oxirgi {logs.length} ta tashrif</h2>
      <div className="shares">
        {[['Qurilma', 'device'], ['Tizim', 'os'], ['Brauzer', 'browser']].map(([label, key]) => (
          <div key={key}>
            <h3>{label}</h3>
            {countBy(logs, key).map(([name, count]) => (
              <p key={name}><span>{name}</span><span>{count}</span><i style={{ width: `${(count / logs.length) * 100}%` }} /></p>
            ))}
          </div>
        ))}
      </div>
      <div className="scroll">
        <table>
          <thead><tr><th>Vaqt</th><th>Qurilma</th><th>Tizim</th><th>Brauzer</th><th>IP</th></tr></thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}><td>{formatDateTime(log.createdAt)}</td><td>{log.device}</td><td>{log.os}</td><td>{log.browser}</td><td>{log.ip}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function Admin() {
  const [token, setToken] = useState(() => localStorage.getItem('token') ?? '');
  const [tab, setTab] = useState('projects');
  const [toast, setToast] = useState(null);

  const signIn = (value) => {
    localStorage.setItem('token', value);
    setToken(value);
  };
  const signOut = useCallback(() => {
    localStorage.removeItem('token');
    setToken('');
  }, []);

  const call = useCallback(
    (path, options) =>
      api(path, { ...options, token }).catch((error) => {
        if (error.status === 401) signOut();
        throw error;
      }),
    [token, signOut]
  );
  const notify = useCallback((text, bad = false) => setToast({ text, bad }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!token) return <Login onToken={signIn} />;

  return (
    <div className="admin">
      <header>
        <h1>Admin panel</h1>
        <a href="#home">Saytni ko‘rish</a>
        <button onClick={signOut}>Chiqish</button>
      </header>
      <nav>
        {Object.entries(TABS).map(([key, label]) => (
          <button key={key} aria-current={tab === key ? 'page' : undefined} onClick={() => setTab(key)}>{label}</button>
        ))}
      </nav>
      <main>
        {tab in COLLECTIONS && <Collection key={tab} type={tab} call={call} notify={notify} />}
        {tab === 'messages' && <Messages call={call} notify={notify} />}
        {tab === 'analytics' && <Analytics call={call} notify={notify} />}
      </main>
      <p className={`toast ${toast ? 'on' : ''} ${toast?.bad ? 'bad' : ''}`} role="status">{toast?.text}</p>
    </div>
  );
}
