import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLang } from '../i18n';
import { api } from '../lib/api';
import { EMAIL, PHONE, PHONE_TEXT, socials } from '../links';
import { Reveal } from './Motion';

const telegram = socials.find((s) => s.type === 'telegram');
const EMPTY = { name: '', email: '', message: '' };
const swap = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -24 },
  transition: { duration: 0.35 },
};

export default function Contact() {
  const { t } = useLang();
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState('idle'); // idle | sending | sent | error | limited

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setState('sending');
    try {
      await api('/contact', { method: 'POST', body: form });
      setForm(EMPTY);
      setState('sent');
    } catch (error) {
      setState(error.status === 429 ? 'limited' : 'error');
    }
  };

  return (
    <section className="contact" id="contact">
      <div className="wrap">
        <div>
          <Reveal as="h2">{t.contactTitle}</Reveal>
          <Reveal as="p">{t.contactText}</Reveal>
          <Reveal className="direct" delay={0.1}>
            {[
              ['Email', `mailto:${EMAIL}`, EMAIL],
              [t.phone, `tel:${PHONE}`, PHONE_TEXT],
              ['Telegram', telegram.href, telegram.href.replace('https://t.me/', '@')],
            ].map(([label, href, text]) => (
              <a key={label} href={href}>
                <span>{label}</span>{text}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>
              </a>
            ))}
          </Reveal>
        </div>

        <Reveal className="panel" delay={0.1}>
          <AnimatePresence mode="wait" initial={false}>
            {state === 'sent' ? (
              <motion.div className="sent" key="sent" role="status" {...swap}>
                <svg viewBox="0 0 96 96" aria-hidden="true">
                  <motion.circle cx="48" cy="48" r="44" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, ease: 'easeInOut' }} />
                  <motion.path d="M30 49l13 13 24-27" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.7, ease: 'easeOut' }} />
                </svg>
                <h3>{t.sentTitle}</h3>
                <p>{t.sentText}</p>
                <button type="button" className="btn line" onClick={() => setState('idle')}>{t.again}</button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} {...swap}>
                <label htmlFor="name">{t.name}</label>
                <input id="name" name="name" autoComplete="name" maxLength={100} required value={form.name} onChange={change} />
                <label htmlFor="email">{t.email}</label>
                <input id="email" name="email" type="email" autoComplete="email" maxLength={200} required value={form.email} onChange={change} />
                <label htmlFor="message">{t.message}</label>
                <textarea id="message" name="message" rows={5} maxLength={5000} required value={form.message} onChange={change} />
                <button type="submit" className="btn" disabled={state === 'sending'}>
                  {state === 'sending' ? t.sending : t.send}
                </button>
                <p className="error" role="alert">
                  {state === 'error' && t.sendFail}
                  {state === 'limited' && t.tooMany}
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
