// Chrome ships no Uzbek month names ("2027 M01 1"), so they live here.
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

export function formatDate(value, lang) {
  const d = new Date(value);
  return lang === 'uz'
    ? `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export const formatDateTime = (value) =>
  `${formatDate(value, 'uz')}, ${new Date(value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
