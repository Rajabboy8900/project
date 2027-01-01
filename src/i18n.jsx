import { createContext, useContext, useEffect, useState } from 'react';

const dict = {
  en: {
    nav: { about: 'About', skills: 'Skills', work: 'Work', blog: 'Blog', contact: 'Contact' },
    menu: 'Menu',
    role: 'Backend developer',
    pitch: 'I build the part of a product nobody sees and everybody relies on: APIs, databases and bots that stay up under load.',
    seeWork: 'See my work',
    write: 'Write to me',
    ping: 'Send a request to my server',
    pingHint: 'Tap the dome. It sends a real request to my server.',
    pinging: 'Request sent, waiting',
    waking: 'The server was asleep, waking it up',
    pingFail: 'No answer from the server right now',
    aboutTitle: 'Clean code, calm servers',
    about: [
      'I’m a backend developer who builds clean, reliable and scalable server-side applications. My main stack is Java, Spring Boot, Node.js, TypeScript and NestJS.',
      'So far I’ve built authentication systems, REST APIs, CRM platforms, food delivery backends and Telegram bots. I like hard backend problems and efficient data flows.',
    ],
    years: 'year of experience',
    projects: 'projects completed',
    photoAlt: 'Portrait of Rajabboy',
    skillsTitle: 'What I work with',
    cats: { Backend: 'Backend', Databases: 'Databases', DevOps: 'DevOps', Tools: 'Tools' },
    workTitle: 'Things I’ve built',
    all: 'All',
    details: 'Details',
    live: 'Open live site',
    code: 'GitHub',
    close: 'Close',
    blogTitle: 'Notes from the work',
    read: 'Read',
    min: 'min read',
    contactTitle: 'Have a project in mind?',
    contactText: 'Tell me what you’re building. Your message goes straight to my Telegram, so I’ll see it quickly.',
    name: 'Your name',
    email: 'Your email',
    message: 'Your message',
    send: 'Send message',
    sending: 'Sending…',
    sentTitle: 'Your message is in',
    sentText: 'Thank you. I’ll reply by email soon.',
    again: 'Write another',
    sendFail: 'The message didn’t go through. Try again, or write to me on Telegram.',
    tooMany: 'Too many messages in a short time. Please try again later.',
    top: 'Back to top',
  },
  uz: {
    nav: { about: 'Men haqimda', skills: 'Ko‘nikmalar', work: 'Loyihalar', blog: 'Blog', contact: 'Aloqa' },
    menu: 'Menyu',
    role: 'Backend dasturchi',
    pitch: 'Mahsulotning ko‘zga ko‘rinmaydigan, lekin hamma suyanadigan qismini quraman: yuklama ostida ham to‘xtamaydigan API, ma’lumotlar bazasi va botlar.',
    seeWork: 'Loyihalarni ko‘rish',
    write: 'Menga yozing',
    ping: 'Serverimga so‘rov yuborish',
    pingHint: 'Gumbazni bosing. U serverimga haqiqiy so‘rov yuboradi.',
    pinging: 'So‘rov ketdi, javob kutilmoqda',
    waking: 'Server uxlab qolgan ekan, uyg‘onmoqda',
    pingFail: 'Server hozir javob bermayapti',
    aboutTitle: 'Toza kod, xotirjam server',
    about: [
      'Men toza, ishonchli va kengayadigan server ilovalarini yaratadigan backend dasturchiman. Asosiy texnologiyalarim: Java, Spring Boot, Node.js, TypeScript va NestJS.',
      'Shu paytgacha autentifikatsiya tizimlari, REST API, CRM platformalar, ovqat yetkazib berish backendlari va Telegram botlar yaratdim. Murakkab backend masalalari va samarali ma’lumot oqimlarini yaxshi ko‘raman.',
    ],
    years: 'yillik tajriba',
    projects: 'yakunlangan loyiha',
    photoAlt: 'Rajabboy portreti',
    skillsTitle: 'Nimalar bilan ishlayman',
    cats: { Backend: 'Backend', Databases: 'Ma’lumotlar bazasi', DevOps: 'DevOps', Tools: 'Vositalar' },
    workTitle: 'Men qurgan loyihalar',
    all: 'Hammasi',
    details: 'Batafsil',
    live: 'Saytni ochish',
    code: 'GitHub',
    close: 'Yopish',
    blogTitle: 'Ish jarayonidan qaydlar',
    read: 'O‘qish',
    min: 'daqiqa',
    contactTitle: 'Loyihangiz bormi?',
    contactText: 'Nima qurayotganingizni yozing. Xabaringiz to‘g‘ri Telegramimga keladi, shuning uchun tez ko‘raman.',
    name: 'Ismingiz',
    email: 'Emailingiz',
    message: 'Xabaringiz',
    send: 'Xabarni yuborish',
    sending: 'Yuborilmoqda…',
    sentTitle: 'Xabaringiz yetib keldi',
    sentText: 'Rahmat. Tez orada email orqali javob beraman.',
    again: 'Yana yozish',
    sendFail: 'Xabar yuborilmadi. Qayta urinib ko‘ring yoki Telegramda yozing.',
    tooMany: 'Qisqa vaqtda juda ko‘p xabar yuborildi. Birozdan keyin urinib ko‘ring.',
    top: 'Yuqoriga',
  },
};

const LangContext = createContext(null);

function initialLang() {
  try {
    const saved = localStorage.getItem('lang');
    if (saved in dict) return saved;
  } catch {
    // Storage can be blocked; fall through to the browser language.
  }
  return navigator.language?.toLowerCase().startsWith('uz') ? 'uz' : 'en';
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('lang', lang);
    } catch {
      // The choice simply won't be remembered.
    }
  }, [lang]);

  return <LangContext.Provider value={{ lang, setLang, t: dict[lang] }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
