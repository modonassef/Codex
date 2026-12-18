import { api } from './i18n.js';

const $ = selector => document.querySelector(selector);
const esc = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
let ar = navigator.language.startsWith('ar');
const t = (en, arabic) => ar ? arabic : en;
const local = pair => esc(t(...pair));
const labels = {
  home: ['Home', 'الرئيسية'], find: ['Find a provider', 'البحث عن مختص'], sessions: ['My sessions', 'جلساتي'],
  therapist: ['Therapist', 'معالج نفسي'], coach: ['Life coach', 'مدرّب حياة'],
  en: ['English', 'الإنجليزية'], ar: ['Arabic', 'العربية'], fr: ['French', 'الفرنسية'],
  anxiety: ['Anxiety', 'القلق'], sleep: ['Sleep', 'النوم'], work: ['Work stress', 'ضغوط العمل'],
  confidence: ['Confidence', 'الثقة بالنفس'], relationships: ['Relationships', 'العلاقات'], stress: ['Stress', 'التوتر'],
};
const label = key => labels[key] ? local(labels[key]) : esc(key);
const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
  calendar: 'M3 7q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2ZM3 10h18M8 3v4m8-4v4',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  video: 'M3 6h12v12H3zm12 4 6-3v10l-6-3',
  check: 'm4 12 5 5L20 6',
  spark: 'M10 3Q9 11 2 12q7 1 8 9 1-8 8-9-7-1-8-9Zm9-1v6m-3-3h6',
  close: 'M6 6l12 12M6 18 18 6',
};
const icon = name => `<svg aria-hidden="true" class="icon ${name}" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
const link = (path, text, cls = 'btn') => `<a class="${cls}" href="#${path}">${text}${icon('arrow')}</a>`;
const people = api.providers();
const filters = { type: '', topic: '', language: '' };

function portrait(person) {
  const n = people.indexOf(person);
  const [bg, skin, shirt, hair] = [
    ['#f5d9bb','#c88158','#327364','#392824'], ['#cde4da','#df9f71','#254961','#312729'],
    ['#e4dcee','#b96d48','#6e5077','#302128'], ['#f1d8c5','#9e5738','#935339','#261e1c'],
    ['#f9e3ac','#efb382','#306659','#703f30'], ['#cbdfed','#b6774f','#4e6260','#332723'],
  ][n % 6];
  const beard = n % 2, scarf = n === 2;
  return `<svg class="portrait" aria-hidden="true" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill="${bg}"/>
    ${beard ? '' : `<path fill="${scarf ? shirt : hair}" d="M18 89Q24 70 23 40C21-2 77-3 77 36Q76 57 85 88Z"/>`}
    <path fill="${shirt}" d="M7 104Q11 73 41 71H59Q89 73 93 104"/>
    <path fill="${skin}" d="M41 60V72L34 74Q50 96 66 74L59 72V60M30 40C30 9 70 9 70 40V48C67 79 33 79 30 48"/>
    <path fill="${hair}" d="${beard ? 'M30 49Q16 12 44 14Q74 6 73 32L69 48 63 30Q51 37 36 31ZM31 48Q40 59 50 56Q62 59 69 48C69 80 31 80 31 48' : 'M29 46Q22 16 47 16Q74 14 71 47L57 27Q47 38 32 39Z'}"/>
    <path stroke="#35251f" stroke-width="2.7" stroke-linecap="round" d="M41 44v1m18-1v1"/>
    <path d="M44 55q6 6 12 0" fill="none" stroke="${beard ? '#ffdbc0' : '#7b342d'}" stroke-width="1.7" stroke-linecap="round"/>
    ${scarf ? '<path fill="#976e91" d="M28 43Q31 66 69 75L54 97Q23 79 28 43"/>' : ''}
    ${[1,4,5].includes(n) ? '<g fill="none" stroke="#4c342e" stroke-width="1.5"><circle cx="41" cy="45" r="7"/><circle cx="59" cy="45" r="7"/><path d="M48 44h4"/></g>' : ''}
  </svg>`;
}
const languages = p => `${icon('globe')}${p.languages.map(label).join(t(', ', '، '))}`;
const tags = p => `<div class="row tags">${p.topics.map(k => `<span>${label(k)}</span>`).join('')}</div>`;
function cards(list) {
  return `<div class="grid">${list.map(p => `<a href="#profile/${p.id}" class="card person">
    <div class="row">${portrait(p)}<div><h3>${local(p.name)}</h3><p>${label(p.type)}</p></div></div>
    ${tags(p)}<div class="between"><small>${languages(p)}</small><span class="round">${icon('arrow')}</span></div>
  </a>`).join('')}</div>`;
}
function home() {
  return `<section class="hero">${$('#landscape').innerHTML}
    <div class="copy"><h1>${t('Be present.<br><em>Keep what matters.</em>', 'عِش اللحظة.<br><em>واحتفظ بما يهمّك.</em>')}</h1>
    <p>${t('Meet a therapist or life coach online. With your permission, AI takes notes and your provider reviews them before you see them.', 'قابل معالجًا نفسيًا أو مدرّب حياة عبر الإنترنت. بإذنك، يدوّن الذكاء الاصطناعي الملاحظات ويراجعها المختص قبل أن تصلك.')}</p>
    ${link('find', label('find'))}</div></section>
    <div class="between section"><h2>${t('Meet our providers', 'تعرّف على مختصّينا')}</h2>${link('find',t('View all', 'عرض الكل'),'plain')}</div>
    ${cards(people.slice(0,3))}`;
}
function directory() {
  const select = (key, name, items) => `<label>${name}<select id="${key}"><option value="">${t('All','الكل')}</option>${[...new Set(items)].map(value => `<option value="${value}" ${filters[key] === value ? 'selected' : ''}>${label(value)}</option>`).join('')}</select></label>`;
  return `<h1>${label('find')}</h1><div class="filters">
    ${select('type',t('Provider type','نوع المختص'),['therapist','coach'])}
    ${select('topic',t('Topic','الموضوع'),people.flatMap(p => p.topics))}
    ${select('language',t('Language','اللغة'),people.flatMap(p => p.languages))}
    <button id="reset" class="plain">${t('Clear filters','مسح الفلاتر')}</button>
  </div><div id="results" aria-live="polite"></div>`;
}
function results() {
  const {type,topic,language} = filters;
  const list = people.filter(p => (!type || p.type === type) && (!topic || p.topics.includes(topic)) && (!language || p.languages.includes(language)));
  $('#results').innerHTML = list.length ? cards(list) : `<p class="card">${t('No matches. Try a different topic or language.', 'لا توجد نتائج. جرّب موضوعًا أو لغة أخرى.')}</p>`;
}
function profile(p) {
  return `<a class="plain back" href="#find">${icon('arrow')}${label('find')}</a>
    <div class="split"><section class="stack intro">${portrait(p)}<h1>${local(p.name)}</h1><strong>${local(p.title)}</strong>
    <p>${local(p.bio)}</p>${tags(p)}<small>${languages(p)}</small></section>${booking(p)}</div>`;
}
function booking() { return ''; }
function sessions() { return `<h1>${label('sessions')}</h1><div class="section">${link('find',label('find'))}</div>`; }

function render() {
  const [page = 'home', id] = (location.hash.slice(1) || 'home').split('/');
  const selected = people.find(p => p.id === id);
  const active = page === 'profile' ? 'find' : page;
  document.documentElement.lang = t('en','ar');
  document.documentElement.dir = t('ltr','rtl');
  const brand = t('Sukoon','سكون');
  $('header').innerHTML = `<div class="wrap row"><a href="#home" class="brand"><img src="/icon.svg" alt="" width="37" height="37">${brand}</a>
    <nav>${['home','find','sessions'].map(k => `<a href="#${k}" ${active === k ? 'aria-current="page"' : ''}>${label(k)}</a>`).join('')}</nav>
    <button id="lang" lang="${t('ar','en')}" class="plain">${icon('globe')}${t('العربية','English')}</button></div>`;
  $('footer').textContent = t('Interactive demo · Fictional people and sessions only', 'نسخة تجريبية تفاعلية · جميع الأشخاص والجلسات خيالية');
  $('main').innerHTML = page === 'find' ? directory() : page === 'profile' && selected ? profile(selected) : page === 'sessions' ? sessions() : home();
  if (page === 'find') {
    results();
    $('.filters').onchange = ({target}) => { filters[target.id] = target.value; results(); };
    $('#reset').onclick = () => { for (const key in filters) filters[key] = ''; render(); };
  }
  $('#lang').onclick = () => { ar = !ar; render(); $('#lang').focus(); };
  document.title = `${$('h1')?.innerText.replaceAll('\\n',' ') || label('home')} · ${brand}`;
}
window.addEventListener('hashchange', () => {
  $('dialog').close();
  render();
  $('main').focus({preventScroll:true});
  window.scrollTo(0,0);
});
render();
