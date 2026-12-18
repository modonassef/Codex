import { api, EN, DE } from './i18n.js';
import { startRecorder } from './recorder.js';

const $ = selector => document.querySelector(selector);
const esc = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
let de = navigator.language.startsWith('de');
const t = (english, german) => de ? german : english;
const local = pair => esc(t(...pair));
const labels = {
  patient: ['Patient','Patient:in'], provider: ['Provider','Fachperson'], appointments: ['My appointments','Meine Termine'],
  signin: ['Sign in','Anmelden'], signup: ['Sign up','Registrieren'], signout: ['Sign out','Abmelden'], checking: ['Being checked','In Prüfung'],
  booked: ['Booked','Gebucht'], live: ['In call','Im Gespräch'], review: ['Waiting for approval','Wartet auf Freigabe'], approved: ['Approved','Freigegeben'],
  home: ['Home', 'Start'], find: ['Find a provider', 'Fachperson finden'], sessions: ['My sessions', 'Meine Sitzungen'],
  therapist: ['Therapist', 'Therapeut:in'], coach: ['Life coach', 'Life-Coach'],
  en: ['English', 'Englisch'], de: ['German', 'Deutsch'], fr: ['French', 'Französisch'],
  anxiety: ['Anxiety', 'Angst'], sleep: ['Sleep', 'Schlaf'], work: ['Work stress', 'Arbeitsstress'],
  confidence: ['Confidence', 'Selbstvertrauen'], relationships: ['Relationships', 'Beziehungen'], stress: ['Stress', 'Stress'],
};
const label = key => Object.hasOwn(labels,key) ? local(labels[key]) : esc(key);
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
let people = [], list = [], current, config;
let pro = false;
try { pro = sessionStorage.getItem('sukoon.view') === 'provider'; } catch { /* Storage disabled */ }
const routeId = id => esc(encodeURIComponent(id));
const filters = { search: '', type: '', topic: '', language: '', price: '' };

function portrait(person) {
  if (person.joined) {
    const initials = person.name[0].replace(/^((dr|mag|prof)\.\s*)+/i,'').split(/\s+/).map(word => word[0]).slice(0,2).join('').toUpperCase();
    return `<svg class="portrait" aria-hidden="true" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#cde4da"/><text x="50" y="62" text-anchor="middle" font-size="34" font-weight="600" fill="#21634f">${esc(initials)}</text></svg>`;
  }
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
    <path fill="${skin}" d="M41 66V72L34 74Q50 96 66 74L59 72V66Z"/>
    <path fill="${skin}" d="M30 40C30 9 70 9 70 40V48C67 76 33 76 30 48Z"/>
    <path fill="${hair}" d="${beard ? 'M30 49Q16 12 44 14Q74 6 73 32L69 48 63 30Q51 37 36 31ZM31 48Q40 59 50 56Q62 59 69 48C69 80 31 80 31 48' : 'M29 46Q22 16 47 16Q74 14 71 47L57 27Q47 38 32 39Z'}"/>
    <path stroke="#35251f" stroke-width="2.7" stroke-linecap="round" d="M41 44v1m18-1v1"/>
    <path d="M44 55q6 6 12 0" fill="none" stroke="${beard ? '#ffdbc0' : '#7b342d'}" stroke-width="1.7" stroke-linecap="round"/>
    ${scarf ? '<path fill="#976e91" d="M28 43Q31 66 69 75L54 97Q23 79 28 43"/>' : ''}
    ${[1,4,5].includes(n) ? '<g fill="none" stroke="#4c342e" stroke-width="1.5"><circle cx="41" cy="45" r="7"/><circle cx="59" cy="45" r="7"/><path d="M48 44h4"/></g>' : ''}
  </svg>`;
}
const languages = p => `${icon('globe')}${p.languages.map(label).join(', ')}`;
const euros = amount => new Intl.NumberFormat(t('en-US','de-AT'),{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(amount);
const price = p => p.price ? `<strong class="price">${euros(p.price)} <span>/ ${t('50 min','50 Min.')}</span></strong>` : '';
const tags = p => `<div class="helps">${t('Helps with','Hilft bei')}</div><div class="row tags">${p.topics.map(k => `<span>${label(k)}</span>`).join('')}</div>`;
function cards(list) {
  return `<div class="grid">${list.map(p => `<a href="#profile/${routeId(p.id)}" class="card person">
    <div class="row">${portrait(p)}<div><h3>${local(p.name)}</h3><p>${local(p.title)}</p></div></div>
    ${p.bio[0] ? `<p class="about">${local(p.bio)}</p>` : ''}<div>${tags(p)}</div><small>${languages(p)}</small>
    <div class="between">${price(p) || '<span></span>'}<span class="round">${icon('arrow')}</span></div>
  </a>`).join('')}</div>`;
}
function home() {
  return `<section class="hero">${$('#landscape').innerHTML}
    <div class="copy"><h1>${t('Be present.<br><em>Keep what matters.</em>', 'Ganz im Gespräch.<br><em>Das Wichtige bleibt.</em>')}</h1>
    <p>${t('Meet a therapist or life coach online. With your permission, AI takes notes and your provider reviews them before you see them.', 'Sprechen Sie online mit einer Therapeutin, einem Therapeuten oder Life-Coach. Mit Ihrer Zustimmung schreibt die KI mit. Ihre Fachperson prüft die Notizen, bevor Sie sie sehen.')}</p>
    ${link('find', label('find'))}</div></section>
    <div class="between section"><h2>${t('Meet our providers', 'Unsere Fachpersonen')}</h2>${link('find',t('View all', 'Alle anzeigen'),'plain')}</div>
    ${cards(people.slice(0,3))}
    <div class="card between section"><div><h3>${t('Are you a therapist or life coach?','Sind Sie Therapeut:in oder Life-Coach?')}</h3><p>${t('Join with your Austrian register entry.','Registrieren Sie sich mit Ihrem österreichischen Registereintrag.')}</p></div><button class="btn" id="join">${label('signup')}${icon('arrow')}</button></div>`;
}
function directory() {
  const select = (key, name, items) => `<label>${name}<select id="${key}"><option value="">${t('All','Alle')}</option>${[...new Set(items)].map(value => `<option value="${esc(value)}" ${filters[key] === value ? 'selected' : ''}>${label(value)}</option>`).join('')}</select></label>`;
  return `<h1>${label('find')}</h1><div class="filters">
    <label class="search">${t('Search','Suche')}<input id="search" type="search" autocomplete="off" maxlength="80" placeholder="${t('Name, topic or description','Name, Thema oder Beschreibung')}" value="${esc(filters.search)}"></label>
    ${select('type',t('Provider type','Art der Begleitung'),['therapist','coach'])}
    ${select('topic',t('Topic','Thema'),people.flatMap(p => p.topics))}
    ${select('language',t('Language','Sprache'),people.flatMap(p => p.languages))}
    <label>${t('Price per session','Preis pro Sitzung')}<select id="price"><option value="">${t('Any price','Alle Preise')}</option>${[75,85,95].map(max => `<option value="${max}" ${filters.price === String(max) ? 'selected' : ''}>${t('Up to','Bis')} ${euros(max)}</option>`).join('')}</select></label>
    <button id="reset" class="plain">${t('Clear filters','Filter zurücksetzen')}</button>
  </div><div id="results" aria-live="polite"></div>`;
}
function results() {
  const {type,topic,language,price:max} = filters;
  const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = p => {
    const all = [...p.name,...p.title,...p.bio,...[p.type,...p.topics,...p.languages].flatMap(k => labels[k] || k)].join(' ').toLowerCase();
    return words.every(word => all.includes(word));
  };
  const list = people.filter(p => (!type || p.type === type) && (!topic || p.topics.includes(topic)) && (!language || p.languages.includes(language)) && (!max || p.price <= Number(max)) && found(p));
  $('#results').innerHTML = list.length ? cards(list) : `<p class="card">${t('No matches. Try a different topic or language.', 'Keine Treffer. Versuchen Sie ein anderes Thema oder eine andere Sprache.')}</p>`;
}
function profile(p) {
  return `<a class="plain back" href="#find">${icon('arrow')}${label('find')}</a>
    <div class="split"><section class="stack intro">${portrait(p)}<h1>${local(p.name)}</h1><strong>${local(p.title)}</strong>
    <p>${local(p.bio)}</p><div>${tags(p)}</div>${price(p)}<small>${languages(p)}</small></section>${booking(p)}</div>`;
}
const format = (date, options) => new Date(date).toLocaleString(t('en-US','de-AT'), options);
const clock = date => format(date, {hour:'numeric', minute:'2-digit'});
const dateTime = date => `${format(date,{weekday:'short',month:'short',day:'numeric'})} · ${clock(date)}`;
const dayKey = date => new Date(date).toDateString();
const provider = s => people.find(p => p.id === s.providerId);
let selectedDay, slot;
function booking(p) {
  const available = p.slots;
  const days = [...new Map(available.map(date => [dayKey(date), date])).values()];
  if (!days.length) return `<p class="card">${t('No openings this week.', 'Diese Woche sind keine Termine frei.')}</p>`;
  if (!days.some(date => dayKey(date) === selectedDay)) selectedDay = dayKey(days[0]);
  if (!available.includes(slot)) slot = null;
  return `<section class="card stack booking"><h2>${t('Book a session','Sitzung buchen')}</h2>
    <small>${icon('video')}${t('50 min · Demo · Your local time','50 Min. · Demo · Ihre Ortszeit')}</small>
    <div class="days">${days.map(date => `<button data-day="${esc(date)}" aria-pressed="${dayKey(date) === selectedDay}">${format(date,{weekday:'short'})}<b>${format(date,{day:'numeric'})}</b></button>`).join('')}</div>
    <div class="row">${available.filter(date => dayKey(date) === selectedDay).map(date => `<button class="time" data-time="${esc(date)}" aria-pressed="${slot === date}">${clock(date)}</button>`).join('')}</div>
    <p aria-live="polite">${slot ? dateTime(slot) : t('Choose a time to continue.','Wählen Sie eine Uhrzeit.')}</p>
    <button class="btn" id="book" ${slot ? '' : 'disabled'}>${t('Confirm booking','Buchung bestätigen')}${icon('calendar')}</button></section>`;
}
function bindBooking(p) {
  if (!$('.booking')) return;
  $('.booking').onclick = ({target}) => {
    const button = target.closest('button');
    if (!button) return;
    if (button.id === 'book') {
      return act(() => api.book({providerId:p.id, start:slot}), booked => {
        selectedDay = slot = null;
        location.hash = `sessions/${encodeURIComponent(booked.id)}`;
      });
    }
    if (button.dataset.day) selectedDay = dayKey(button.dataset.day);
    slot = button.dataset.time;
    $('.booking').outerHTML = booking(p);
    bindBooking(p);
    $(slot ? '.time[aria-pressed=true]' : '.days [aria-pressed=true]').focus({preventScroll:true});
  };
}
function identity(s) {
  const p = provider(s);
  return `<div class="row">${portrait(p)}<div><h3>${local(p.name)}</h3><p>${dateTime(s.start)}</p></div></div>`;
}
function sessionCard(s, highlight) {
  const url = `call/${routeId(s.id)}`;
  if (pro) {
    const review = s.status === 'review';
    const action = review ? t('Review summary','Zusammenfassung prüfen') : s.status === 'approved' ? t('View summary','Zusammenfassung ansehen') : t('Open room','Raum öffnen');
    return `<article class="card between ${review ? 'pending' : ''}">${identity(s)}<div class="row">
      <strong class="badge">${label(s.status)}</strong>${link(url,action,review ? 'btn' : 'plain')}</div></article>`;
  }
  if (s.status === 'approved') return approvedCard(s);
  const action = s.status === 'review' ? label('review') : s.status === 'live' ? t('Resume call','Gespräch fortsetzen') : t('Join demo call','Demo-Gespräch beitreten');
  return `<article class="card stack">${highlight && s.status === 'booked' ? `<strong class="row">${icon('check')}${t('Booking confirmed','Buchung bestätigt')}</strong>` : ''}
    <div class="between">${identity(s)}<a class="btn join" href="#${url}">${icon(s.status === 'review' ? 'lock' : 'video')}${action}</a></div></article>`;
}
function sessions(id) {
  if (pro) return `<div class="between"><h1>${label('appointments')}</h1><div class="row"><strong>${local(account().name)}</strong><button class="plain" id="signout">${label('signout')}</button></div></div><div class="stack section">${list.map(s => sessionCard(s)).join('') ||
    `<p class="card">${t('No appointments yet. Book a session in the Patient view to get started.','Noch keine Termine. Buchen Sie zuerst eine Sitzung in der Patientenansicht.')}</p>`}</div>`;
  return `<div class="between"><h1>${label('sessions')}</h1>${link('find',label('find'),'plain')}</div>
    <div class="stack section">${list.map(s => sessionCard(s,s.id === id)).join('') || `<p class="card">${t('Your bookings and approved summaries will appear here.', 'Hier erscheinen Ihre Buchungen und freigegebenen Zusammenfassungen.')}</p>`}</div>`;
}

// Provider sign-up and demo sign-in. There are no passwords: this only shows the steps.
let accounts = [], me = null, shown;
try { me = sessionStorage.getItem('sukoon.provider'); } catch { /* Storage disabled */ }
const emptyForm = () => ({name:'', profession:'psychotherapist', number:'', price:'', bio:'', languages:['de'], topics:[], entry:false, confidential:false, insured:false});
let form = emptyForm();
const account = () => accounts.find(a => a.id === me);
const professions = {
  psychotherapist: ['Psychotherapist','Psychotherapeut:in'],
  psychologist: ['Clinical psychologist','Klinische:r Psycholog:in'],
  counsellor: ['Psychosocial counsellor / life coach','Psychosoziale:r Berater:in / Life-Coach'],
};
const register = profession => profession === 'counsellor' ? t('GISA number (trade register)','GISA-Zahl (Gewerbeinformationssystem)') :
  t('Entry number in the Ministry of Health’s professional list','Eintragungsnummer in der Berufsliste des Gesundheitsministeriums');
function signIn(id) {
  me = id;
  try { id ? sessionStorage.setItem('sukoon.provider',id) : sessionStorage.removeItem('sukoon.provider'); } catch { /* In memory only */ }
  history.replaceState(null,'',id ? '#sessions' : '#signin');
  navigate();
}
function signInScreen() {
  return `<div class="card stack narrow"><h1>${t('Provider sign-in','Anmeldung für Fachpersonen')}</h1>
    <p>${t('Demo sign-in without a password. Choose who you are. A real version would confirm your identity, for example with ID Austria.', 'Demo-Anmeldung ohne Passwort. Wählen Sie, wer Sie sind. Eine echte Version würde Ihre Identität bestätigen, zum Beispiel mit ID Austria.')}</p>
    <div class="stack accounts">${accounts.map(a => `<button class="account between" data-id="${esc(a.id)}"><span><strong>${local(a.name)}</strong> ${local(a.title)}</span>${a.status === 'checking' ? `<span class="badge">${label('checking')}</span>` : icon('arrow')}</button>`).join('')}</div>
    <div class="between"><p>${t('New to Sukoon?','Neu bei Sukoon?')}</p>${link('signup',label('signup'),'plain')}</div></div>`;
}
function signUpScreen() {
  const boxes = (key,values) => `<div class="row">${values.map(v => `<label class="check chip"><input type="checkbox" name="${key}" value="${v}" ${form[key].includes(v) ? 'checked' : ''}>${label(v)}</label>`).join('')}</div>`;
  const duty = (key,text) => `<label class="check"><input type="checkbox" name="${key}" ${form[key] ? 'checked' : ''}>${text}</label>`;
  return `<form id="signup" class="card stack narrow"><h1>${t('Join as a provider','Als Fachperson registrieren')}</h1>
    <p>${t('In Austria, these professions need an entry in an official register. We check it before patients can book you. Use made-up details in this demo.', 'In Österreich brauchen diese Berufe einen Eintrag in einem amtlichen Register. Wir prüfen ihn, bevor Sie gebucht werden können. Verwenden Sie in dieser Demo erfundene Angaben.')}</p>
    <label>${t('Name and title','Name und Titel')}<input name="name" maxlength="80" autocomplete="off" required value="${esc(form.name)}"></label>
    <label>${t('Profession','Beruf')}<select name="profession">${Object.entries(professions).map(([key,pair]) => `<option value="${key}" ${form.profession === key ? 'selected' : ''}>${local(pair)}</option>`).join('')}</select></label>
    <label><span id="register">${register(form.profession)}</span><input name="number" maxlength="30" autocomplete="off" required value="${esc(form.number)}"></label>
    <label>${t('Price per session (€)','Preis pro Sitzung (€)')}<input name="price" type="number" min="1" max="500" step="1" required value="${esc(form.price)}"></label>
    <div class="stack tight"><h3>${t('Languages','Sprachen')}</h3>${boxes('languages',['de','en','fr'])}</div>
    <div class="stack tight"><h3>${t('Topics','Themen')}</h3>${boxes('topics',['anxiety','sleep','work','confidence','relationships','stress'])}</div>
    <label>${t('About you (optional)','Über Sie und Ihre Arbeitsweise (optional)')}<textarea name="bio" rows="2" maxlength="300">${esc(form.bio)}</textarea></label>
    <div class="stack tight"><h3>${t('Please confirm','Bitte bestätigen')}</h3>
    ${duty('entry',t('My entry is valid and I may practise in Austria.','Mein Eintrag ist gültig und ich darf in Österreich tätig sein.'))}
    ${duty('confidential',t('I keep everything patients tell me confidential.','Ich behandle alles, was mir anvertraut wird, vertraulich.'))}
    ${duty('insured',t('I have professional liability insurance.','Ich habe eine Berufshaftpflichtversicherung.'))}</div>
    <div class="between"><button class="btn">${t('Submit for checking','Zur Prüfung senden')}</button><a class="plain" href="#signin">${t('I already have an account','Ich habe schon ein Konto')}</a></div></form>`;
}
function bindSignUp() {
  const node = $('#signup');
  node.oninput = node.onchange = () => {
    const data = new FormData(node);
    for (const key of ['name','profession','number','price','bio']) form[key] = data.get(key);
    for (const key of ['languages','topics']) form[key] = data.getAll(key);
    for (const key of ['entry','confidential','insured']) form[key] = data.has(key);
    $('#register').textContent = register(form.profession);
  };
  const submit = () => act(() => api.provider.signUp(form), created => {
    form = emptyForm();
    signIn(created.id);
  }, submit);
  node.onsubmit = event => { event.preventDefault(); submit(); };
}
function checkingScreen(a) {
  return `<div class="card stack narrow"><span class="badge">${label('checking')}</span><h1>${t('We’re checking your entry','Wir prüfen Ihren Eintrag')}</h1>
    <p><strong>${local(a.name)}</strong> · ${local(a.title)}<br>${register(a.profession)}: <bdi>${esc(a.number)}</bdi></p>
    <p>${t('Once your entry is confirmed, patients can find and book you.','Sobald Ihr Eintrag bestätigt ist, können Patient:innen Sie finden und buchen.')}</p>
    <small>${t('This demo doesn’t contact any official register. The button stands in for the person who would check it.', 'Diese Demo fragt kein amtliches Register ab. Der Knopf ersetzt die Person, die den Eintrag prüfen würde.')}</small>
    <div class="between"><button class="btn" id="verify">${t('Demo: confirm entry','Demo: Eintrag bestätigen')}</button><button class="plain" id="signout">${label('signout')}</button></div></div>`;
}
function bindAccount() {
  for (const button of document.querySelectorAll('.account')) button.onclick = () => signIn(button.dataset.id);
  if ($('#signup')) bindSignUp();
  if ($('#signout')) $('#signout').onclick = () => signIn(null);
  if ($('#verify')) $('#verify').onclick = () => act(() => api.provider.verify(me), navigate, () => $('#verify')?.click());
  if ($('#join')) $('#join').onclick = () => {
    setRole(true);
    me = null;
    location.hash = 'signup';
  };
}
function setRole(next) {
  pro = next;
  try { sessionStorage.setItem('sukoon.view', pro ? 'provider' : 'patient'); } catch { /* In memory only */ }
}

const groups = {
  complaints: ['Main concerns','Hauptbeschwerden'],
  client_said: ['Session summary','Zusammenfassung der Sitzung'],
  medication: ['Medication mentioned','Erwähnte Medikamente'],
  next_steps: ['Recommended exercises & next steps','Empfohlene Übungen & nächste Schritte'],
};
const noNotes = () => t('Only your provider can see the draft. You’ll get a summary after approval.', 'Den Entwurf sieht nur Ihre Fachperson. Nach der Freigabe erhalten Sie die Zusammenfassung.');
const sharedMic = () => t('This demo uses one shared microphone. It doesn’t connect two devices yet. Camera video stays on this device.', 'Diese Demo nutzt ein gemeinsames Mikrofon und verbindet noch keine zwei Geräte. Das Kamerabild bleibt auf diesem Gerät.');
const prepared = () => `<small class="badge">${t('Prepared notes · No AI used','Vorbereitete Notizen · Ohne KI')}</small>`;
const writing = () => `<p class="row writing" role="status">${icon('spark')}${t('Writing notes…','Notizen werden geschrieben…')}</p>`;
const retryText = () => t('Try again','Erneut versuchen');
function errorText(error) {
  return esc(de ? DE.errors[error.code] || DE.errors.internal : EN.errors[error.code] || error.error || error.message || 'Something went wrong.');
}
function noteStatus(s) {
  return `${s.prepared ? prepared() : ''}${s.working ? writing() : ''}${s.problem && !s.working ?
    `<div class="warning between" role="alert"><span>${errorText(s.problem)}</span><button class="plain" id="redraft">${retryText()}</button></div>` : ''}`;
}
function safety(notes) {
  if (!notes?.safety.length) return '';
  return `<section class="warning"><h3>${t('Safety mentions','Sicherheitsrelevante Aussagen')}</h3>
    <p>${t('Sukoon doesn’t judge risk and may miss things. Review these words in context.', 'Sukoon bewertet keine Risiken und kann etwas übersehen. Prüfen Sie diese Aussagen im Zusammenhang.')}</p>
    <ul>${notes.safety.map(text => `<li dir="auto">${esc(text)}</li>`).join('')}</ul></section>`;
}
const heard = words => words ? `<small class="quote">${t('Heard in the call:','Im Gespräch gehört:')} <bdi>${esc(words)}</bdi></small>` :
  `<small class="unverified">${t('No matching words found. Edit or remove this line.','Keine passende Stelle gefunden. Bearbeiten oder entfernen Sie diese Zeile.')}</small>`;
function liveNotes(s) {
  const sections = Object.entries(groups).map(([key,title]) => {
    const lines = s.notes?.sections[key];
    return lines?.length ? `<section><h3>${local(title)}</h3>${lines.map(line => `<p dir="auto">${esc(line.text)}</p>${heard(line.heard)}`).join('')}</section>` : '';
  }).join('');
  return noteStatus(s) + safety(s.notes) + (sections || `<p>${t('Notes will appear here as you speak.','Hier erscheinen die Notizen, während Sie sprechen.')}</p>`);
}
function callScreen(s) {
  const p = provider(s);
  if (s.status === 'booked') {
    if (pro) return `<div class="card stack narrow">${identity(s)}<h1>${t('Waiting for consent','Wartet auf Zustimmung')}</h1>
      <p>${t('The room will open when the patient agrees and starts the call in Patient view.', 'Der Raum öffnet sich, sobald in der Patientenansicht zugestimmt und das Gespräch gestartet wurde.')}</p></div>`;
    return `<div class="card stack narrow">${identity(s)}<h1>${t('Before we start','Bevor es losgeht')}</h1>
      <p>${t('If you use the microphone, audio goes to OpenAI for transcription. The app doesn’t store audio. It saves the transcript and notes for provider review. Use fictional details only.', 'Wenn Sie das Mikrofon nutzen, wird der Ton zur Umwandlung in Text an OpenAI gesendet. Die App speichert den Ton nicht. Text und Notizen werden für die Prüfung durch Ihre Fachperson gespeichert. Verwenden Sie nur erfundene Angaben.')}</p>
      <p>${sharedMic()}</p>
      <p>${noNotes()}</p>
      ${config.ai ? '' : prepared()}
      <label class="check"><input type="checkbox" id="consent">${t('I agree to transcription and AI note-taking for this session.', 'Ich stimme zu, dass diese Sitzung in Text umgewandelt wird und die KI Notizen schreibt.')}</label>
      <div class="row"><button id="start" class="btn" disabled>${t('Start demo call','Demo-Gespräch starten')}</button>
      <a href="#sessions" class="plain">${t('Not now','Nicht jetzt')}</a></div></div>`;
  }
  return `<div class="stack"><h1>${t('Session room','Sitzungsraum')}</h1><p>${sharedMic()}</p>
    <div class="split room${pro ? ' provider-room' : ''}"><div class="stack"><section class="stage stack">
      <div class="between"><span>${icon('video')} ${local(p.name)}</span><bdi id="clock"></bdi></div>
      ${portrait(p)}<video muted autoplay playsinline hidden></video>
      <div id="controls" class="stack"></div><button class="btn" id="end">${t('End call','Gespräch beenden')}</button></section>
      ${!config.ai ? `<small>${t('Microphone unavailable without an OpenAI key. Play the sample with prepared notes instead.', 'Ohne OpenAI-Schlüssel ist das Mikrofon nicht verfügbar. Spielen Sie das Beispiel mit vorbereiteten Notizen ab.')}</small>` : ''}</div>
      <div class="stack">
      ${pro ? `<section class="card stack"><small>${icon('lock')}${t('Provider only','Nur für die Fachperson')}</small><h2>${t('Live notes','Live-Notizen')}</h2><div class="stack" id="live" aria-live="polite"></div></section>` : ''}
      <section class="card stack"><h3>${t('Live captions','Live-Untertitel')}</h3><div id="captions" role="log" tabindex="0"></div></section>
      ${pro ? '' : `<small>${icon('lock')}${noNotes()}</small>`}</div></div></div>`;
}
function bindCall(s) {
  if (s.status === 'booked') {
    if (pro) return;
    $('#consent').onchange = () => { $('#start').disabled = !$('#consent').checked; };
    $('#start').onclick = () => act(() => api.begin(s.id,$('#consent').checked), showSession, () => $('#start')?.click());
    return;
  }
  if (!room) openRoom(s.id);
  updateRoom();
  controls();
  $('#end').onclick = endCall;
}
// Only the window running the source has the local camera. It relays live
// captions and controls to other open rooms, never provider API responses.
let room;
function openRoom(id) {
  const bus = 'BroadcastChannel' in window ? new BroadcastChannel(`sukoon.call.${id}`) : null;
  const r = room = { id, bus, lines: [], muted: false };
  if (bus) {
    bus.onmessage = ({data}) => {
      if (room !== r) return;
      if (data.ask && r.source) announce(r, true);
      if (data.end && r.source && !busy) endCall();
      if (data.mute && r.recorder) mute(r);
      if (r.source) return;
      if ('source' in data) {
        r.remote = data.source;
        r.muted = data.muted;
        r.last = Date.now();
        if (data.lines) r.lines = data.lines;
        controls();
      }
      if (data.line) r.lines.push(data.line);
      if (data.lines || data.line) captions();
      if ('level' in data && $('meter')) $('meter').value = data.level;
    };
    bus.postMessage({ ask:true });
  }
  r.timer = setInterval(() => {
    if (r.source) announce(r);
    if (r.remote && Date.now() - r.last > 5500) { r.remote = null; controls(); }
    tick();
  },1000);
}
function announce(r, sync = false) {
  r.bus?.postMessage({source:r.source, muted:r.muted, lines:sync ? r.lines : undefined});
}
function tick() {
  if (!$('#clock')) return;
  const seconds = Math.max(0,Math.floor((Date.now() - Date.parse(current.startedAt))/1000));
  $('#clock').textContent = [Math.floor(seconds/60),seconds%60].map(n => String(n).padStart(2,'0')).join(':');
}
const caption = line => `<p>${line.speaker ? `<strong>${label(line.speaker)}: </strong>` : ''}<bdi>${esc(line.text)}</bdi></p>`;
function captions() {
  const box = $('#captions');
  if (!box) return;
  const lines = pro && current.transcript?.length >= room.lines.length ? current.transcript : room.lines;
  const html = lines.map(caption).join('') || `<p>${t('Waiting for speech…','Warten auf Sprache…')}</p>`;
  if (box.content !== html) {
    box.innerHTML = box.content = html;
    box.scrollTop = box.scrollHeight;
  }
}
function updateRoom() {
  tick();
  captions();
  const live = $('#live');
  if (!pro || !live) return;
  const html = liveNotes(current);
  if (live.content !== html) {
    live.innerHTML = live.content = html;
    bindRedraft(current);
  }
}
function addCaption(r,line) {
  if (r !== room || !line.text) return;
  r.lines.push(line);
  r.bus?.postMessage({line});
  captions();
}
function mute(r) {
  r.muted = !r.muted;
  r.recorder.setMuted(r.muted);
  announce(r);
  controls();
}
function controls() {
  const r = room, box = $('#controls');
  if (!box || !r) return;
  const source = r.source || r.remote;
  const key = `${source}:${r.muted}:${!!r.recorder}`;
  if (box.state === key) return;
  box.state = key;
  const video = $('video');
  const stream = r.recorder?.stream;
  video.hidden = !stream?.getVideoTracks().length;
  $('.stage .portrait').toggleAttribute('hidden',!video.hidden);
  if (!video.hidden && video.srcObject !== stream) video.srcObject = stream;
  if (source === 'mic') {
    box.innerHTML = `<label>${t('Microphone level','Mikrofonpegel')} <meter min="0" max="1" value="0"></meter></label>
      <button class="btn" id="mute" aria-pressed="${r.muted}">${r.muted ? t('Unmute','Ton einschalten') : t('Mute','Stummschalten')}</button>`;
    $('#mute').onclick = () => r.recorder ? mute(r) : r.bus?.postMessage({mute:true});
  } else if (source) {
    box.textContent = source === 'done' ? t('Sample finished. End the call to continue.','Beispiel zu Ende. Beenden Sie das Gespräch, um fortzufahren.') :
      source === 'sample' ? t('Playing sample call… The provider’s voice is AI-generated.','Beispielgespräch läuft… Die Stimme der Fachperson ist KI-generiert.') : t('Connecting…','Verbindung wird hergestellt…');
  } else {
    box.innerHTML = `<button class="btn" id="mic" ${config.ai ? '' : 'disabled'}>${t('Use microphone','Mikrofon verwenden')}</button>
      <button class="btn" id="sample">${t('Play sample call','Beispielgespräch abspielen')}</button>`;
    $('#mic').onclick = () => startMic(r);
    $('#sample').onclick = () => playSample(r);
  }
}
function startMic(r) {
  if (!config.ai || room !== r || r.source || r.remote) return;
  act(async () => {
    r.source = 'connecting';
    announce(r);
    try {
      const recorder = await startRecorder(r.id, {
        onText: text => addCaption(r,{text}),
        onLevel(level) {
          if (room !== r) return;
          if ($('meter')) $('meter').value = level;
          r.bus?.postMessage({level});
        },
        onError(error) {
          if (room === r) notice(error, () => act(() => stopSource(r), () => startMic(r)));
        },
      });
      if (room !== r) return recorder.stop();
      r.recorder = recorder;
      r.source = 'mic';
      announce(r);
    } catch (error) {
      r.source = null;
      if (room === r) announce(r);
      throw error;
    }
  }, controls, () => startMic(r));
}
async function playSample(r) {
  if (room !== r || r.remote || r.source && r.source !== 'sample' || r.pending || r.ending) return;
  if (!r.source) notice();
  r.source = 'sample';
  announce(r);
  controls();
  try {
    r.pending = api.sample(r.id,t('en','de'));
    const {line} = await r.pending;
    if (r !== room || r.source !== 'sample') return;
    if (line) {
      addCaption(r,line);
      const next = delay => {
        if (room === r && r.source === 'sample') r.next = setTimeout(() => playSample(r),delay);
      };
      if (!line.voice) return next(2500);
      r.voice = new Audio(line.voice);
      r.voice.onended = () => next(400);
      // Without sound, keep going at reading speed.
      r.voice.play().catch(() => next(2500));
    } else {
      r.source = 'done';
      announce(r);
      controls();
    }
  } catch (error) {
    if (room !== r) return;
    r.source = null;
    announce(r);
    controls();
    notice(error, () => playSample(r));
  } finally { r.pending = null; }
}
async function stopSource(r) {
  clearTimeout(r.next);
  r.source = null;
  r.voice?.pause();
  try {
    await r.recorder?.stop();
    await r.pending;
  } finally {
    r.recorder = null;
    r.muted = false;
    if (room === r && !r.ending) { announce(r); controls(); }
  }
}
function closeRoom() {
  if (!room) return;
  const r = room;
  room = null;
  clearInterval(r.timer);
  if (r.source) r.bus?.postMessage({source:null});
  r.bus?.close();
  stopSource(r).catch(error => notice(error,refresh));
}
function endCall() {
  const r = room;
  if (!r || busy) return;
  // Let the recording window flush its last piece before ending the call.
  if (r.remote) {
    r.bus.postMessage({end:true});
    $('#end').disabled = true;
    setTimeout(() => { if (room === r && $('#end')) $('#end').disabled = false; },3500);
    return;
  }
  act(async () => {
    r.ending = true;
    await stopSource(r);
    return api.end(r.id);
  }, s => {
    closeRoom();
    if (!pro) return showSession(s);
    showSession({...s,working:true});
    refresh();
  }, endCall, () => {
    r.ending = false;
    announce(r);
    controls();
  });
}

const drafts = new Map();
function bindRedraft(s) {
  if (!pro || !$('#redraft')) return;
  $('#redraft').onclick = () => {
    if (drafts.get(s.id)?.dirty && !confirm(t('Replace your edits with a new draft?', 'Ihre Änderungen durch einen neuen Entwurf ersetzen?'))) return;
    act(() => api.provider.draft(s.id), result => {
      drafts.delete(s.id);
      showSession(result);
    }, () => $('#redraft')?.click());
  };
}
function reviewScreen(s) {
  if (!pro) return `<div class="narrow card stack">${identity(s)}<h1>${label('review')}</h1><p>${noNotes()}</p></div>`;
  if (s.working) return `<div class="narrow card stack">${identity(s)}${noteStatus(s)}</div>`;
  if (!drafts.has(s.id)) {
    const sections = {};
    for (const key of Object.keys(groups)) {
      sections[key] = (s.notes?.sections[key] || []).map(line => ({...line, original:line.text}));
    }
    drafts.set(s.id,{sections,checked:new Set()});
  }
  const {sections,checked} = drafts.get(s.id);
  const questions = s.notes?.questions || [];
  const editor = Object.entries(groups).map(([key,title]) => {
    if (key === 'medication' && provider(s).type === 'coach' && !sections[key].length) return '';
    return `<section class="editor"><h3>${local(title)}</h3>
      ${sections[key].map((line,i) => `<div class="entry">
        <textarea dir="auto" rows="2" maxlength="1500" aria-label="${local(title)} ${i+1}" data-key="${key}" data-index="${i}">${esc(line.text)}</textarea>
        <button class="remove" aria-label="${t('Remove line','Zeile entfernen')} ${i+1}">${icon('close')}</button>
        ${line.original === undefined ? `<small>${t('Added by provider','Von der Fachperson ergänzt')}</small>` : heard(line.heard)}</div>`).join('')}
      <button class="plain add" data-key="${key}" ${sections[key].length >= 50 ? 'disabled' : ''}>+ ${t('Add a line','Zeile hinzufügen')}</button></section>`;
  }).join('');
  return `<div class="review stack"><small>${icon('lock')}${t('Provider only · Unsent draft','Nur für die Fachperson · Nicht gesendeter Entwurf')}</small>
    <h1>${t('Review the patient summary','Zusammenfassung prüfen')}</h1>
    <p>${t('Check each detail against the session. Clear a line to remove it. Only the wording you approve will be shared.', 'Vergleichen Sie jedes Detail mit der Sitzung. Leeren Sie eine Zeile, um sie zu entfernen. Geteilt wird nur, was Sie freigeben.')}</p>
    <div class="card stack">${identity(s)}${noteStatus(s)}${safety(s.notes)}
    ${s.transcript?.length ? `<details><summary>${t('Read transcript','Gesprächstext lesen')}</summary>${s.transcript.map(caption).join('')}</details>` : ''}
    ${editor}
    ${questions.length ? `<section class="stack"><h3>${t('Check before sending','Vor dem Senden klären')}</h3>
      ${questions.map((q,i) => `<label class="check"><input type="checkbox" class="question" value="${i}" ${checked.has(i) ? 'checked' : ''}><bdi>${esc(q)}</bdi></label>`).join('')}</section>` : ''}
    <div class="between decision"><p id="reason" aria-live="polite"></p>
    <button id="approve" class="btn" aria-describedby="reason" disabled>${icon('check')}${t('Approve and send','Freigeben und senden')}</button></div></div></div>`;
}
function bindReview(s) {
  const draft = drafts.get(s.id);
  bindRedraft(s);
  const fields = [...document.querySelectorAll('.editor textarea')];
  const getLine = field => draft.sections[field.dataset.key][field.dataset.index];
  const sync = () => {
    const reasons = [];
    for (const field of fields) {
      const line = getLine(field);
      const warning = field.parentElement.querySelector('.unverified');
      if (!warning) continue;
      const invalid = !!line.text.trim() && line.text.trim() === line.original.trim();
      warning.textContent = invalid ? t('No matching words found. Edit or remove this line.','Keine passende Stelle gefunden. Bearbeiten oder entfernen Sie diese Zeile.') : t('Provider edit · No matching quote','Von der Fachperson bearbeitet · Keine passende Stelle');
      field.setAttribute('aria-invalid',String(invalid));
    }
    if (!fields.some(field => field.value.trim())) reasons.push(t('Add at least one line.','Fügen Sie mindestens eine Zeile hinzu.'));
    if ($('textarea[aria-invalid=true]')) reasons.push(t('Edit or remove unverified lines.','Bearbeiten oder entfernen Sie nicht belegte Zeilen.'));
    if ($('.question:not(:checked)')) reasons.push(t('Check off every question.','Haken Sie jede Frage ab.'));
    $('#reason').textContent = reasons.join(' ');
    $('#approve').disabled = !!reasons.length;
  };
  sync();
  for (const box of document.querySelectorAll('.question')) {
    box.onchange = () => {
      draft.checked[box.checked ? 'add' : 'delete'](Number(box.value));
      draft.dirty = true;
      sync();
    };
  }
  for (const field of fields) {
    field.oninput = () => {
      getLine(field).text = field.value;
      draft.dirty = true;
      sync();
    };
    field.nextElementSibling.onclick = () => {
      draft.sections[field.dataset.key].splice(Number(field.dataset.index),1);
      draft.dirty = true;
      render();
    };
  }
  for (const button of document.querySelectorAll('.add')) {
    button.onclick = () => {
      const key = button.dataset.key;
      const i = draft.sections[key].push({text:''}) - 1;
      draft.dirty = true;
      render();
      $(`textarea[data-key="${key}"][data-index="${i}"]`).focus();
    };
  }
  $('#approve').onclick = () => {
    const dialog = $('dialog');
    dialog.innerHTML = `<h2 id="dialog-title">${t('Share this summary?', 'Zusammenfassung teilen?')}</h2>
      <p>${t('Confirm you checked all details, including any medication. This version will be locked and visible in My sessions.', 'Bestätigen Sie, dass Sie alle Angaben geprüft haben, auch zu Medikamenten. Diese Fassung wird gesperrt und erscheint unter „Meine Sitzungen“.')}</p>
      <div class="between"><button class="plain" id="cancel">${t('Keep editing','Weiter bearbeiten')}</button>
      <button class="btn" id="send">${t('Approve and send','Freigeben und senden')}</button></div>`;
    $('#cancel').onclick = () => dialog.close();
    $('#send').onclick = () => {
      const sections = Object.fromEntries(Object.entries(draft.sections).map(([key,lines]) => [key,lines.map(line => line.text.trim()).filter(Boolean)]));
      dialog.close();
      if (!pro || $('#approve').disabled) return;
      act(() => api.provider.approve(s.id,sections), showSession, () => $('#approve')?.click());
    };
    dialog.showModal();
  };
}
function approvedCard(s) {
  const content = Object.entries(groups).map(([key,title]) => {
    const lines = s.summary[key];
    if (!lines.length) return '';
    if (pro || key !== 'next_steps') return `<section><h3>${local(title)}</h3>${lines.map(line => `<p dir="auto">${esc(line)}</p>`).join('')}</section>`;
    return `<section><div class="between"><h3>${local(title)}</h3><small dir="ltr" aria-live="polite">${s.completed.length} / ${lines.length}</small></div>
      ${lines.map((line,i) => `<label class="check"><input class="task" type="checkbox" data-id="${esc(s.id)}" value="${i}" ${s.completed.includes(i) ? 'checked' : ''}><span dir="auto">${esc(line)}</span></label>`).join('')}</section>`;
  }).join('');
  return `<article class="card stack approved"><div class="between">${identity(s)}<strong class="badge">${t('Approved summary','Freigegebene Zusammenfassung')}</strong></div><div class="summary">${content}</div></article>`;
}
function visit(s) {
  if (s.status === 'review') return reviewScreen(s);
  if (s.status === 'approved') return `<div class="review stack"><h1>${t('Approved summary','Freigegebene Zusammenfassung')}</h1>${approvedCard(s)}${link('sessions',label(pro ? 'appointments' : 'sessions'),'plain')}</div>`;
  return callScreen(s);
}

let page, id, busy = false, generation = 0, loading = false, fault;
function notice(error, retry = refresh) {
  fault = error ? {error,retry} : null;
  $('#notice').innerHTML = error ? `<div class="warning between"><span>${errorText(error)}</span><button class="plain" id="retry">${retryText()}</button></div>` : '';
  if (error) $('#retry').onclick = () => { notice(); retry(); };
}

// Discard GETs started before a mutation or a route/role change. Only one
// mutation can own the current screen; never resubmit a stale form on retry.
async function act(request, success, retry = refresh, rollback) {
  if (busy) return;
  const token = ++generation;
  busy = true;
  loading = false;
  notice();
  const inputs = document.querySelectorAll(':is(button,input,textarea):enabled');
  for (const input of inputs) input.disabled = true;
  let result, failure;
  try { result = await request(); } catch (error) { failure = error; }
  if (token !== generation) return;
  busy = false;
  for (const input of inputs) input.disabled = false;
  if (failure) {
    rollback?.();
    notice(failure, failure.code === 'wrong_state' ? refresh : retry);
  } else success(result);
}
function showSession(s) {
  if (s.status !== 'live') closeRoom();
  if (s.status === 'approved') {
    $('dialog').close();
    drafts.delete(s.id);
  }
  const previous = current;
  current = s;
  if (s.status === 'live' && previous?.status === 'live' && $('#clock')) updateRoom();
  else render();
}
async function refresh() {
  if (busy || loading) return;
  const token = generation;
  loading = true;
  try {
    const needsList = page === 'sessions' || page === 'call';
    const [known,providers,settings,data] = await Promise.all([
      pro ? api.provider.accounts() : [],
      api.providers(),
      config || api.config(),
      !needsList ? [] : !pro ? api.sessions() : page === 'call' ? api.provider.session(id) : api.provider.sessions(),
    ]);
    if (token !== generation) return;
    accounts = known;
    people = providers;
    if (pro && me && !account()) return signIn(null);
    config = settings;
    if (fault?.retry === refresh) notice();
    if (page === 'call') {
      const s = pro ? data : data.find(item => item.id === id);
      if (!s) throw {code:'not_found',message:'Session not found.'};
      if (current && current.status === s.status) {
        if (s.status === 'booked') return; // keep the consent checkbox
        if (s.status === 'review' && (!pro || $('#approve') || s.working === current.working)) return;
        if (s.status === 'approved' && JSON.stringify(current.completed) === JSON.stringify(s.completed)) return;
      }
      showSession(s);
    } else {
      const own = pro ? data.filter(s => s.providerId === me) : data;
      const next = JSON.stringify([own,account()]);
      if (page === 'sessions' && $('main h1') && shown === next) return;
      shown = next;
      list = own;
      render();
    }
  } catch (error) {
    if (token !== generation) return;
    if (!$('main h1') && !$('.card')) $('main').replaceChildren();
    notice(error,refresh);
  } finally {
    if (token === generation) loading = false;
  }
}
function header() {
  const active = page === 'profile' ? 'find' : page === 'call' ? 'sessions' : page;
  document.documentElement.lang = t('en','de');
  const brand = t('Sukoon','Sukoon');
  $('header').innerHTML = `<div class="wrap row"><a href="#${pro ? 'sessions' : 'home'}" class="brand"><img src="/icon.svg" alt="" width="37" height="37">${brand}</a>
    <nav>${(!pro ? ['home','find','sessions'] : me ? ['sessions'] : ['signin','signup']).map(k => `<a href="#${k}" ${active === k ? 'aria-current="page"' : ''}>${label(pro && k === 'sessions' ? 'appointments' : k)}</a>`).join('')}</nav>
    <div class="roles" role="group" aria-label="${t('Demo view','Demo-Ansicht')}"><button id="patient" aria-pressed="${!pro}">${label('patient')}</button><button id="provider" aria-pressed="${pro}">${label('provider')}</button></div>
    <button id="lang" lang="${t('de','en')}" class="plain">${icon('globe')}${t('Deutsch','English')}</button></div>`;
  $('footer').textContent = t('Demo only · Sign-in isn’t protected. Use fictional details only.', 'Nur eine Demo · Die Anmeldung ist nicht geschützt. Verwenden Sie nur erfundene Angaben.');
  $(pro ? '#patient' : '#provider').onclick = () => {
    setRole(!pro);
    if (page !== 'call') history.replaceState(null,'','#sessions');
    navigate();
  };
  $('#lang').onclick = () => {
    de = !de;
    header();
    if (fault) notice(fault.error,fault.retry);
    if (config && (page !== 'call' || current)) render();
    $('#lang').focus();
  };
}
function saveTask(task,checked) {
  const sid = task.dataset.id;
  act(() => api.toggle(sid,Number(task.value),checked), s => {
    if (current) current = s;
    else list = list.map(item => item.id === sid ? s : item);
    task.checked = checked;
    task.closest('section').querySelector('small').textContent = `${s.completed.length} / ${s.summary.next_steps.length}`;
  }, () => task.isConnected ? saveTask(task,checked) : refresh(), () => { task.checked = !checked; });
}
function render() {
  const selected = people.find(p => p.id === id);
  const session = current;
  let content;
  if (session) content = visit(session);
  else if (page === 'find') content = directory();
  else if (page === 'profile' && selected) content = profile(selected);
  else if (page === 'signin') content = signInScreen();
  else if (page === 'signup') content = signUpScreen();
  else if (page === 'sessions') content = pro && account().status === 'checking' ? checkingScreen(account()) : sessions(id);
  else content = home();
  $('main').innerHTML = content;
  bindAccount();
  if (session && $('#approve')) bindReview(session);
  for (const task of document.querySelectorAll('.task')) {
    task.onchange = () => saveTask(task,task.checked);
  }
  if (session && ['live','booked'].includes(session.status)) bindCall(session);

  if (page === 'profile' && selected) bindBooking(selected);
  if (page === 'find') {
    results();
    $('#search').oninput = ({target}) => { filters.search = target.value; results(); };
    $('.filters').onchange = ({target}) => { filters[target.id] = target.value; results(); };
    $('#reset').onclick = () => { for (const key in filters) filters[key] = ''; render(); };
  }
  document.title = `${$('h1')?.innerText.replaceAll('\n',' ') || label('home')} · ${t('Sukoon','Sukoon')}`;
}
function navigate() {
  generation++;
  busy = loading = false;
  [page,id] = (location.hash.slice(1) || 'home').split('/');
  if (!pro && ['signin','signup'].includes(page)) page = 'home';
  if (pro && !me && page !== 'signup') page = 'signin';
  if (pro && me && page !== 'call') page = 'sessions';
  if (room && (page !== 'call' || id !== room.id)) closeRoom();
  current = null;
  list = [];
  $('dialog').close();
  $('dialog').replaceChildren();
  notice();
  header();
  $('main').textContent = t('Loading…','Wird geladen…');
  refresh();
  $('main').focus({preventScroll:true});
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);
window.addEventListener('pagehide',closeRoom);
window.addEventListener('pageshow',event => { if (event.persisted) navigate(); });
setInterval(() => {
  if (page === 'call' || page === 'sessions') refresh();
},1500);
navigate();
