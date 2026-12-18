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
    <path fill="${skin}" d="M41 66V72L34 74Q50 96 66 74L59 72V66Z"/>
    <path fill="${skin}" d="M30 40C30 9 70 9 70 40V48C67 76 33 76 30 48Z"/>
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
const format = (date, options) => new Date(date).toLocaleString(t('en-US','ar-EG'), options);
const clock = date => format(date, {hour:'numeric', minute:'2-digit'});
const dateTime = date => `${format(date,{weekday:'short',month:'short',day:'numeric'})} · ${clock(date)}`;
const dayKey = date => new Date(date).toDateString();
const provider = s => people.find(p => p.id === s.providerId);
let selectedDay, slot;
function booking(p) {
  const available = api.slots(p.id);
  const days = [...new Map(available.map(date => [dayKey(date), date])).values()];
  if (!days.length) return `<p class="card">${t('No openings this week.', 'لا توجد مواعيد هذا الأسبوع.')}</p>`;
  if (!days.some(date => dayKey(date) === selectedDay)) selectedDay = dayKey(days[0]);
  if (!available.includes(slot)) slot = null;
  return `<section class="card stack booking"><h2>${t('Book a session','احجز جلسة')}</h2>
    <small>${icon('video')}${t('50 min · Online · Your local time','٥٠ دقيقة · عبر الإنترنت · بتوقيتك المحلي')}</small>
    <div class="days">${days.map(date => `<button data-day="${date}" aria-pressed="${dayKey(date) === selectedDay}">${format(date,{weekday:'short'})}<b>${format(date,{day:'numeric'})}</b></button>`).join('')}</div>
    <div class="row">${available.filter(date => dayKey(date) === selectedDay).map(date => `<button class="time" data-time="${date}" aria-pressed="${slot === date}">${clock(date)}</button>`).join('')}</div>
    <p aria-live="polite">${slot ? dateTime(slot) : t('Choose a time to continue.','اختر وقتًا للمتابعة.')}</p>
    <button class="btn" id="book" ${slot ? '' : 'disabled'}>${t('Confirm booking','تأكيد الحجز')}${icon('calendar')}</button></section>`;
}
function bindBooking(p) {
  if (!$('.booking')) return;
  $('.booking').onclick = ({target}) => {
    const button = target.closest('button');
    if (!button) return;
    if (button.id === 'book') {
      const booked = api.book({providerId:p.id, start:slot});
      selectedDay = slot = null;
      if (booked) location.hash = `sessions/${booked.id}`;
      else render();
      return;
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
  if (s.status === 'approved' && s.approvedAt && s.summary) return approvedCard(s);
  const action = s.status === 'review' ? t('Waiting for approval','بانتظار الاعتماد') : s.status === 'live' ? t('Resume demo call','استئناف المكالمة') : t('Join demo call','انضم للمكالمة التجريبية');
  return `<article class="card stack">${highlight && s.status === 'booked' ? `<strong class="row">${icon('check')}${t('Booking confirmed','تم تأكيد الحجز')}</strong>` : ''}
    <div class="between">${identity(s)}<a class="btn join" href="#call/${s.id}">${icon(s.status === 'review' ? 'lock' : 'video')}${action}</a></div></article>`;
}
function sessions(id) {
  const list = api.sessions();
  return `<div class="between"><h1>${label('sessions')}</h1>${link('find',label('find'),'plain')}</div>
    <div class="stack section">${list.map(s => sessionCard(s,s.id === id)).join('') || `<p class="card">${t('Your bookings and approved summaries will appear here.', 'ستظهر هنا حجوزاتك وملخّصاتك المعتمدة.')}</p>`}</div>`;
}

// A role switch is for the fictional demo only. Never select provider mode from a URL.
let role = 'patient';
let timer;
const groups = {
  client_said: ['Key points','النقاط المهمة'],
  medication: ['Medication mentioned','الأدوية المذكورة'],
  next_steps: ['Exercises & next steps','التمارين والخطوات التالية'],
};
const noNotes = () => t('Only your provider can see the draft. You’ll get a summary after approval.', 'المسودة متاحة للمختص فقط. سيصلك الملخّص بعد اعتماده.');
function switchRole() {
  const patient = role === 'patient';
  return `<button class="plain" id="${patient ? 'provider' : 'patient'}">${patient ? t('Demo: switch to provider','تجربة: التبديل إلى المختص') : t('Demo: switch to patient','تجربة: التبديل إلى المريض')}</button>`;
}
function callScreen(s) {
  const p = provider(s);
  if (s.status === 'booked') {
    return `<div class="card stack narrow">${identity(s)}<h1>${t('Before we start','قبل أن نبدأ')}</h1>
      <p>${t('With your permission, AI will draft key points, medication mentions and exercises for your provider to review.', 'بإذنك، سيُعدّ الذكاء الاصطناعي مسودة بالنقاط المهمة والأدوية المذكورة والتمارين ليراجعها المختص.')}</p>
      <p>${noNotes()}</p>
      <small>${icon('video')}${t('Simulated call. No audio or video is captured. The fictional provider has agreed.', 'مكالمة تجريبية دون تسجيل صوت أو فيديو. وافق المختص الافتراضي مسبقًا.')}</small>
      <label class="check"><input type="checkbox" id="consent">${t('I agree to AI note-taking for this session.', 'أوافق على تدوين الملاحظات بالذكاء الاصطناعي لهذه الجلسة.')}</label>
      <div class="row"><button id="start" class="btn" disabled>${t('Start demo call','ابدأ المكالمة التجريبية')}</button>
      <a href="#sessions" class="plain">${t('Not now','ليس الآن')}</a></div></div>`;
  }
  return `<div class="between"><h1>${t('Session room','غرفة الجلسة')}</h1>${switchRole()}</div>
    <div class="split section"><section class="stage stack">
      <div class="between"><span>${icon('video')} ${t('Demo call','مكالمة تجريبية')}</span><bdi id="clock"></bdi></div>
      ${portrait(p)}<h2>${local(p.name)}</h2><button class="btn" id="end">${t('End call','إنهاء المكالمة')}</button></section>
      <div class="card stack">${role === 'patient' ? `<h3 class="row">${icon('lock')}${t('Patient view','واجهة المريض')}</h3><p>${noNotes()}</p>` :
        `<small>${icon('lock')}${t('Provider only · Simulated AI','للمختص فقط · محاكاة الذكاء الاصطناعي')}</small><h2>${t('Live notes','ملاحظات مباشرة')}</h2><div class="stack" id="live" aria-live="polite"></div>`}
      </div></div>`;
}
function bindCall(s) {
  if (s.status === 'booked') {
    $('#consent').onchange = () => { $('#start').disabled = !$('#consent').checked; };
    $('#start').onclick = () => { if (api.begin(s.id, $('#consent').checked)) render(); };
    return;
  }
  let previous = '';
  function tick() {
    const live = api.live(s.id,role);
    if (!live || !$('#clock')) return clearInterval(timer);
    $('#clock').textContent = [Math.floor(live.seconds/60),live.seconds%60].map(n => String(n).padStart(2,'0')).join(':');
    if (!live.sections || !$('#live')) return;
    const html = Object.entries(groups).map(([key,title]) => `<section><h3>${local(title)}</h3>
      ${live.sections[key].map(line => `<p>${local(line)}</p>`).join('') || `<p>${t('Nothing noted yet','لا توجد ملاحظات بعد')}</p>`}</section>`).join('');
    if (previous !== html) $('#live').innerHTML = previous = html;
  }
  tick();
  timer = setInterval(tick,1000);
  $('#end').onclick = () => { api.end(s.id); render(); };
}
const drafts = new Map();
function reviewScreen(s) {
  const draft = api.draft(s.id,role);
  if (!draft) return `<div class="narrow card stack">${identity(s)}<h1>${t('Waiting for approval','بانتظار الاعتماد')}</h1><p>${noNotes()}</p>${switchRole()}</div>`;
  if (!drafts.has(s.id)) drafts.set(s.id,draft);
  const sections = drafts.get(s.id);
  const editor = Object.entries(groups).map(([key,title]) => {
    if (key === 'medication' && provider(s).type === 'coach') return '';
    return `<section class="editor"><h3>${local(title)}</h3>
      ${sections[key].map((pair,i) => `<textarea dir="auto" rows="2" maxlength="1500" aria-label="${local(title)} ${i+1}" data-key="${key}" data-index="${i}">${local(pair)}</textarea>`).join('')}
      <button class="plain add" data-key="${key}">+ ${t('Add a line','أضف سطرًا')}</button></section>`;
  }).join('');
  return `<div class="review stack"><div class="between"><small>${icon('lock')}${t('Provider only · Unsent draft','للمختص فقط · مسودة لم تُرسل')}</small>${switchRole()}</div>
    <h1>${t('Review the patient summary','راجع ملخّص المريض')}</h1>
    <p>${t('Check each detail against the session. Clear a line to remove it. Only the wording you approve will be shared.', 'تحقّق من كل تفصيل بالمقارنة مع الجلسة. امسح محتوى السطر لحذفه. لن يُشارَك إلا النص الذي تعتمده.')}</p>
    <div class="card stack">${identity(s)}${editor}
    <button id="approve" class="btn">${icon('check')}${t('Approve and send','اعتماد وإرسال')}</button></div></div>`;
}
function bindReview(s) {
  const draft = drafts.get(s.id);
  const sync = () => {
    $('#approve').disabled = !Object.values(draft).flat().some(pair => t(...pair).trim());
  };
  sync();
  for (const field of document.querySelectorAll('.editor textarea')) {
    field.oninput = () => {
      // Never silently translate or replace provider edits on language change.
      draft[field.dataset.key][field.dataset.index] = [field.value,field.value];
      sync();
    };
  }
  for (const button of document.querySelectorAll('.add')) {
    button.onclick = () => {
      const key = button.dataset.key;
      const i = draft[key].push(['','']) - 1;
      render();
      $(`textarea[data-key="${key}"][data-index="${i}"]`).focus();
    };
  }
  $('#approve').onclick = () => {
    const dialog = $('dialog');
    dialog.innerHTML = `<h2 id="dialog-title">${t('Share this summary?', 'هل تريد مشاركة الملخّص؟')}</h2>
      <p>${t('Confirm you checked all details, including any medication. This version will be locked and visible in My sessions.', 'أكّد أنك تحقّقت من كل التفاصيل، بما فيها أي أدوية. سيُقفل هذا الإصدار ويظهر للمريض في «جلساتي».')}</p>
      <div class="between"><button class="plain" id="cancel">${t('Keep editing','متابعة التحرير')}</button>
      <button class="btn" id="send">${t('Approve and send','اعتماد وإرسال')}</button></div>`;
    $('#cancel').onclick = () => dialog.close();
    $('#send').onclick = () => {
      const sections = Object.fromEntries(Object.entries(draft).map(([key,lines]) => [key,lines.map(pair => t(...pair))]));
      dialog.close();
      if (!api.approve(s.id,role,sections)) return;
      drafts.delete(s.id);
      role = 'patient';
      location.hash = `sessions/${s.id}`;
    };
    dialog.showModal();
  };
}
function approvedCard(s) {
  const content = Object.entries(groups).map(([key,title]) => {
    const lines = s.summary[key];
    if (!lines.length) return '';
    if (key !== 'next_steps') return `<section><h3>${local(title)}</h3>${lines.map(line => `<p dir="auto">${esc(line)}</p>`).join('')}</section>`;
    return `<section><div class="between"><h3>${local(title)}</h3><small dir="ltr" aria-live="polite">${s.completed.length} / ${lines.length}</small></div>
      ${lines.map((line,i) => `<label class="check"><input class="task" type="checkbox" data-id="${esc(s.id)}" value="${i}" ${s.completed.includes(i) ? 'checked' : ''}><span dir="auto">${esc(line)}</span></label>`).join('')}</section>`;
  }).join('');
  return `<article class="card stack approved"><div class="between">${identity(s)}<strong class="badge">${t('Approved summary','ملخّص معتمد')}</strong></div><div class="summary">${content}</div></article>`;
}
function visit(s) {
  if (s.status === 'review') return reviewScreen(s);
  if (s.status === 'approved') return sessions();
  return callScreen(s);
}

function render() {
  clearInterval(timer);
  const [page = 'home', id] = (location.hash.slice(1) || 'home').split('/');
  const session = page === 'call' && api.sessions().find(s => s.id === id);
  const selected = people.find(p => p.id === id);
  const active = page === 'profile' ? 'find' : session ? 'sessions' : page;
  document.documentElement.lang = t('en','ar');
  document.documentElement.dir = t('ltr','rtl');
  const brand = t('Sukoon','سكون');
  $('header').innerHTML = `<div class="wrap row"><a href="#home" class="brand"><img src="/icon.svg" alt="" width="37" height="37">${brand}</a>
    <nav>${['home','find','sessions'].map(k => `<a href="#${k}" ${active === k ? 'aria-current="page"' : ''}>${label(k)}</a>`).join('')}</nav>
    <button id="lang" lang="${t('ar','en')}" class="plain">${icon('globe')}${t('العربية','English')}</button></div>`;
  $('footer').textContent = t('Interactive demo · Fictional people and sessions only', 'نسخة تجريبية تفاعلية · جميع الأشخاص والجلسات خيالية');
  let content;
  if (session) content = visit(session);
  else if (page === 'find') content = directory();
  else if (page === 'profile' && selected) content = profile(selected);
  else if (page === 'sessions') content = sessions(id);
  else content = home();
  $('main').innerHTML = content;
  if (session && $('#approve')) bindReview(session);
  for (const task of document.querySelectorAll('.task')) {
    task.onchange = () => {
      api.toggle(task.dataset.id,Number(task.value),task.checked);
      const section = task.closest('section');
      section.querySelector('small').textContent = `${section.querySelectorAll(':checked').length} / ${section.querySelectorAll('.task').length}`;
    };
  }
  if (session && ['live','booked'].includes(session.status)) bindCall(session);
  if ($('#provider')) $('#provider').onclick = () => { role = 'provider'; render(); };
  if ($('#patient')) $('#patient').onclick = () => { role = 'patient'; render(); };
  if (page === 'profile' && selected) bindBooking(selected);
  if (page === 'find') {
    results();
    $('.filters').onchange = ({target}) => { filters[target.id] = target.value; results(); };
    $('#reset').onclick = () => { for (const key in filters) filters[key] = ''; render(); };
  }
  $('#lang').onclick = () => { ar = !ar; render(); $('#lang').focus(); };
  document.title = `${$('h1')?.innerText.replaceAll('\\n',' ') || label('home')} · ${brand}`;
}
window.addEventListener('hashchange', () => {
  role = 'patient';
  $('dialog').close();
  render();
  $('main').focus({preventScroll:true});
  window.scrollTo(0,0);
});
render();
