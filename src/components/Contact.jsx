import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLang } from '../i18n';
import { api } from '../lib/api';
import { EMAIL, PHONE, PHONE_TEXT } from '../links';
import { Reveal, Title } from './Motion';
import Rosette from './Rosette';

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
          <Title>{t.contactTitle}</Title>
          <Reveal as="p">{t.contactText}</Reveal>
          <Reveal className="direct" delay={0.1}>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href={`tel:${PHONE}`}>{PHONE_TEXT}</a>
          </Reveal>
        </div>

        <Reveal className="panel" delay={0.1}>
          <AnimatePresence mode="wait" initial={false}>
            {state === 'sent' ? (
              <motion.div className="sent" key="sent" role="status" {...swap}>
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 80, damping: 11 }}
                >
                  <Rosette full seed={0} />
                </motion.div>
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
