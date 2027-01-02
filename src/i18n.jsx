import { createContext, useContext, useEffect, useState } from 'react';

const dict = {
  en: {
    nav: { about: 'About', skills: 'Skills', work: 'Work', blog: 'Blog', contact: 'Contact' },
    menu: 'Menu',
    role: 'Backend developer',
    pitch: 'I build the part of a product nobody sees and everybody relies on: APIs, databases and bots that stay up under load.',
    write: 'Write to me',
    about: [
      'My main stack is Java, Spring Boot, Node.js, TypeScript and NestJS. I care about clean structure, because the code that is easy to read is the code that is easy to fix.',
      'So far I’ve built authentication systems, REST APIs, CRM platforms, food delivery backends and Telegram bots.',
    ],
    statement: 'I build *clean, reliable* server-side applications that *scale* with the product.',
    facts: [['Focus', 'Backend, APIs'], ['Experience', '1+ year'], ['Projects', '20+'], ['Main tools', 'Node.js, Java']],
    hello: 'hello',
    sound: 'Sound',
    daytime: ['good morning', 'good afternoon', 'good evening'],
    buildAsk: 'What happens after the click?',
    // Each one describes something a project in data.js actually does
    build: [
      { when: 'an order comes in', then: 'THE COURIER KNOWS', how: 'The moment an order is created, couriers are notified in real time.', from: 'FastFood Delivery' },
      { when: 'someone books a room', then: 'THE ROOM IS YOURS', how: 'Free dates are checked in real time, while the booking is being made.', from: 'Hotel Booking' },
      { when: 'the connection drops', then: 'NOTHING IS LOST', how: 'Chat history lives in the database. Come back and it is all there.', from: 'Real-Time Chat' },
      { when: 'who changed this?', then: 'IT’S ON RECORD', how: 'Actions are kept in an audit log, so there is always an answer.', from: 'CRM System' },
    ],
    journeyTitle: 'The path of a request',
    journey: [['Request', 'a customer orders'], ['API', 'identity and role checked'], ['Database', 'order saved'], ['Response', 'courier notified']],
    journeyEnd: ['from one request', 'to a whole system'],
    scroll: 'Scroll to explore',
    badge: 'Let’s work together',
    skillsText: 'Tools I use to take an idea from a schema to a running service. Go ahead, drag them around.',
    workWord: 'WORK',
    skillsTitle: 'What I work with',
    cats: { Backend: 'Backend', Databases: 'Databases', DevOps: 'DevOps', Tools: 'Tools' },
    workTitle: 'Things I’ve built',
    details: 'Details',
    live: 'Open live site',
    code: 'GitHub',
    close: 'Close',
    blogTitle: 'Notes from the work',
    read: 'Read',
    min: 'min read',
    contactTitle: 'Have a project in mind?',
    contactText: 'Tell me what you’re building. Your message goes straight to my Telegram, so I’ll see it quickly.',
    phone: 'Phone',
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
    write: 'Menga yozing',
    about: [
      'Asosiy texnologiyalarim: Java, Spring Boot, Node.js, TypeScript va NestJS. Kod tuzilishi toza bo‘lishiga e’tibor beraman, chunki o‘qish oson bo‘lgan kodni tuzatish ham oson.',
      'Shu paytgacha autentifikatsiya tizimlari, REST API, CRM platformalar, ovqat yetkazib berish backendlari va Telegram botlar yaratdim.',
    ],
    statement: 'Mahsulot bilan birga *o‘sadigan*, *toza va ishonchli* server ilovalarini quraman.',
    facts: [['Yo‘nalish', 'Backend, API'], ['Tajriba', '1+ yil'], ['Loyihalar', '20+'], ['Asosiy vositalar', 'Node.js, Java']],
    hello: 'salom',
    sound: 'Ovoz',
    daytime: ['xayrli tong', 'xayrli kun', 'xayrli kech'],
    buildAsk: 'Tugma bosilgach nima bo‘ladi?',
    build: [
      { when: 'buyurtma berildi', then: 'KURER BILADI', how: 'Buyurtma yaratilishi bilan kurerlarga real vaqtda xabar boradi.', from: 'FastFood Delivery' },
      { when: 'xona band qilindi', then: 'XONA SIZNIKI', how: 'Bo‘sh kunlar bron qilinayotgan paytning o‘zida tekshiriladi.', from: 'Hotel Booking' },
      { when: 'internet uzildi', then: 'XABAR YO‘QOLMAYDI', how: 'Chat tarixi bazada saqlanadi. Qaytib kirsangiz, hammasi joyida.', from: 'Real-Time Chat' },
      { when: 'buni kim o‘zgartirdi?', then: 'HAMMASI YOZILGAN', how: 'Amallar audit jurnalida qoladi, shuning uchun javob doim topiladi.', from: 'CRM System' },
    ],
    journeyTitle: 'So‘rovning yo‘li',
    journey: [['So‘rov', 'mijoz buyurtma berdi'], ['API', 'kimligi va roli tekshirildi'], ['Baza', 'buyurtma saqlandi'], ['Javob', 'kurerga xabar ketdi']],
    journeyEnd: ['bitta so‘rovdan', 'butun tizimgacha'],
    scroll: 'Pastga suring',
    badge: 'Birga ishlaymiz',
    skillsText: 'G‘oyani sxemadan ishlaydigan servisgacha olib boradigan vositalarim. Ularni ushlab, surib ko‘ring.',
    workWord: 'LOYIHALAR',
    skillsTitle: 'Nimalar bilan ishlayman',
    cats: { Backend: 'Backend', Databases: 'Ma’lumotlar bazasi', DevOps: 'DevOps', Tools: 'Vositalar' },
    workTitle: 'Men qurgan loyihalar',
    details: 'Batafsil',
    live: 'Saytni ochish',
    code: 'GitHub',
    close: 'Yopish',
    blogTitle: 'Ish jarayonidan qaydlar',
    read: 'O‘qish',
    min: 'daqiqa',
    contactTitle: 'Loyihangiz bormi?',
    contactText: 'Nima qurayotganingizni yozing. Xabaringiz to‘g‘ri Telegramimga keladi, shuning uchun tez ko‘raman.',
    phone: 'Telefon',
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
