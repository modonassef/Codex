import { api, EN, AR } from './i18n.js';
import { startRecorder } from './recorder.js';

const $ = selector => document.querySelector(selector);
const esc = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
let ar = navigator.language.startsWith('ar');
const t = (en, arabic) => ar ? arabic : en;
const local = pair => esc(t(...pair));
const labels = {
  patient: ['Patient','المريض'], provider: ['Provider','المختص'], appointments: ['My appointments','مواعيدي'],
  booked: ['Booked','محجوزة'], live: ['In call','المكالمة جارية'], review: ['Waiting for approval','بانتظار الاعتماد'], approved: ['Approved','معتمدة'],
  home: ['Home', 'الرئيسية'], find: ['Find a provider', 'البحث عن مختص'], sessions: ['My sessions', 'جلساتي'],
  therapist: ['Therapist', 'معالج نفسي'], coach: ['Life coach', 'مدرّب حياة'],
  en: ['English', 'الإنجليزية'], ar: ['Arabic', 'العربية'], fr: ['French', 'الفرنسية'],
  anxiety: ['Anxiety', 'القلق'], sleep: ['Sleep', 'النوم'], work: ['Work stress', 'ضغوط العمل'],
  confidence: ['Confidence', 'الثقة بالنفس'], relationships: ['Relationships', 'العلاقات'], stress: ['Stress', 'التوتر'],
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
  return `<div class="grid">${list.map(p => `<a href="#profile/${routeId(p.id)}" class="card person">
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
  const select = (key, name, items) => `<label>${name}<select id="${key}"><option value="">${t('All','الكل')}</option>${[...new Set(items)].map(value => `<option value="${esc(value)}" ${filters[key] === value ? 'selected' : ''}>${label(value)}</option>`).join('')}</select></label>`;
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
  const available = p.slots;
  const days = [...new Map(available.map(date => [dayKey(date), date])).values()];
  if (!days.length) return `<p class="card">${t('No openings this week.', 'لا توجد مواعيد هذا الأسبوع.')}</p>`;
  if (!days.some(date => dayKey(date) === selectedDay)) selectedDay = dayKey(days[0]);
  if (!available.includes(slot)) slot = null;
  return `<section class="card stack booking"><h2>${t('Book a session','احجز جلسة')}</h2>
    <small>${icon('video')}${t('50 min · Demo · Your local time','٥٠ دقيقة · تجربة · بتوقيتك المحلي')}</small>
    <div class="days">${days.map(date => `<button data-day="${esc(date)}" aria-pressed="${dayKey(date) === selectedDay}">${format(date,{weekday:'short'})}<b>${format(date,{day:'numeric'})}</b></button>`).join('')}</div>
    <div class="row">${available.filter(date => dayKey(date) === selectedDay).map(date => `<button class="time" data-time="${esc(date)}" aria-pressed="${slot === date}">${clock(date)}</button>`).join('')}</div>
    <p aria-live="polite">${slot ? dateTime(slot) : t('Choose a time to continue.','اختر وقتًا للمتابعة.')}</p>
    <button class="btn" id="book" ${slot ? '' : 'disabled'}>${t('Confirm booking','تأكيد الحجز')}${icon('calendar')}</button></section>`;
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
    const action = review ? t('Review summary','مراجعة الملخّص') : s.status === 'approved' ? t('View summary','عرض الملخّص') : t('Open room','فتح الغرفة');
    return `<article class="card between ${review ? 'pending' : ''}">${identity(s)}<div class="row">
      <strong class="badge">${label(s.status)}</strong>${link(url,action,review ? 'btn' : 'plain')}</div></article>`;
  }
  if (s.status === 'approved') return approvedCard(s);
  const action = s.status === 'review' ? label('review') : s.status === 'live' ? t('Resume call','استئناف المكالمة') : t('Join demo call','انضم للمكالمة التجريبية');
  return `<article class="card stack">${highlight && s.status === 'booked' ? `<strong class="row">${icon('check')}${t('Booking confirmed','تم تأكيد الحجز')}</strong>` : ''}
    <div class="between">${identity(s)}<a class="btn join" href="#${url}">${icon(s.status === 'review' ? 'lock' : 'video')}${action}</a></div></article>`;
}
function sessions(id) {
  if (pro) return `<h1>${label('appointments')}</h1><div class="stack section">${list.map(s => sessionCard(s)).join('') ||
    `<p class="card">${t('No appointments yet. Book a session in the Patient view to get started.','لا توجد مواعيد بعد. احجز جلسة في واجهة المريض للبدء.')}</p>`}</div>`;
  return `<div class="between"><h1>${label('sessions')}</h1>${link('find',label('find'),'plain')}</div>
    <div class="stack section">${list.map(s => sessionCard(s,s.id === id)).join('') || `<p class="card">${t('Your bookings and approved summaries will appear here.', 'ستظهر هنا حجوزاتك وملخّصاتك المعتمدة.')}</p>`}</div>`;
}

const groups = {
  client_said: ['Key points','النقاط المهمة'],
  medication: ['Medication mentioned','الأدوية المذكورة'],
  next_steps: ['Exercises & next steps','التمارين والخطوات التالية'],
};
const noNotes = () => t('Only your provider can see the draft. You’ll get a summary after approval.', 'المسودة متاحة للمختص فقط. سيصلك الملخّص بعد اعتماده.');
const sharedMic = () => t('This demo uses one shared microphone. It doesn’t connect two devices yet. Camera video stays on this device.', 'تستخدم هذه التجربة ميكروفونًا واحدًا مشتركًا ولا تربط جهازين بعد. تبقى صورة الكاميرا على هذا الجهاز.');
const prepared = () => `<small class="badge">${t('Prepared notes · No AI used','ملاحظات معدّة مسبقًا دون ذكاء اصطناعي')}</small>`;
const writing = () => `<p class="row writing" role="status">${icon('spark')}${t('Writing notes…','جارٍ تدوين الملاحظات…')}</p>`;
const retryText = () => t('Try again','حاول مجددًا');
function errorText(error) {
  return esc(ar ? AR.errors[error.code] || AR.errors.internal : EN.errors[error.code] || error.error || error.message || 'Something went wrong.');
}
function noteStatus(s) {
  return `${s.prepared ? prepared() : ''}${s.working ? writing() : ''}${s.problem && !s.working ?
    `<div class="warning between" role="alert"><span>${errorText(s.problem)}</span><button class="plain" id="redraft">${retryText()}</button></div>` : ''}`;
}
function safety(notes) {
  if (!notes?.safety.length) return '';
  return `<section class="warning"><h3>${t('Safety mentions','عبارات تتعلق بالسلامة')}</h3>
    <p>${t('Sukoon doesn’t judge risk and may miss things. Review these words in context.', 'لا يقيّم سكون المخاطر وقد تفوته بعض الأمور. راجع هذه العبارات في سياقها.')}</p>
    <ul>${notes.safety.map(text => `<li dir="auto">${esc(text)}</li>`).join('')}</ul></section>`;
}
const heard = words => words ? `<small class="quote">${t('Heard in the call:','ما سُمع في المكالمة:')} <bdi>${esc(words)}</bdi></small>` :
  `<small class="unverified">${t('No matching words found. Edit or remove this line.','لم نجد كلمات مطابقة. عدّل هذا السطر أو احذفه.')}</small>`;
function liveNotes(s) {
  const sections = Object.entries(groups).map(([key,title]) => {
    const lines = s.notes?.sections[key];
    return lines?.length ? `<section><h3>${local(title)}</h3>${lines.map(line => `<p dir="auto">${esc(line.text)}</p>${heard(line.heard)}`).join('')}</section>` : '';
  }).join('');
  return noteStatus(s) + safety(s.notes) + (sections || `<p>${t('Notes will appear here as you speak.','ستظهر الملاحظات هنا أثناء الحديث.')}</p>`);
}
function callScreen(s) {
  const p = provider(s);
  if (s.status === 'booked') {
    if (pro) return `<div class="card stack narrow">${identity(s)}<h1>${t('Waiting for consent','بانتظار الموافقة')}</h1>
      <p>${t('The room will open when the patient agrees and starts the call in Patient view.', 'ستفتح الغرفة عندما يوافق المريض ويبدأ المكالمة من واجهة المريض.')}</p></div>`;
    return `<div class="card stack narrow">${identity(s)}<h1>${t('Before we start','قبل أن نبدأ')}</h1>
      <p>${t('If you use the microphone, audio goes to OpenAI for transcription. The app doesn’t store audio. It saves the transcript and notes for provider review. Use fictional details only.', 'عند استخدام الميكروفون يُرسَل الصوت إلى OpenAI لتحويله إلى نص. لا يخزّن التطبيق الصوت، لكنه يحفظ النص والملاحظات ليراجعها المختص. استخدم معلومات خيالية فقط.')}</p>
      <p>${sharedMic()}</p>
      <p>${noNotes()}</p>
      ${config.ai ? '' : prepared()}
      <label class="check"><input type="checkbox" id="consent">${t('I agree to transcription and AI note-taking for this session.', 'أوافق على تحويل الحديث إلى نص وتدوين الملاحظات بالذكاء الاصطناعي لهذه الجلسة.')}</label>
      <div class="row"><button id="start" class="btn" disabled>${t('Start demo call','ابدأ المكالمة التجريبية')}</button>
      <a href="#sessions" class="plain">${t('Not now','ليس الآن')}</a></div></div>`;
  }
  return `<div class="stack"><h1>${t('Session room','غرفة الجلسة')}</h1><p>${sharedMic()}</p>
    <div class="split room${pro ? ' provider-room' : ''}"><div class="stack"><section class="stage stack">
      <div class="between"><span>${icon('video')} ${local(p.name)}</span><bdi id="clock"></bdi></div>
      ${portrait(p)}<video muted autoplay playsinline hidden></video>
      <div id="controls" class="stack"></div><button class="btn" id="end">${t('End call','إنهاء المكالمة')}</button></section>
      ${!config.ai ? `<small>${t('Microphone unavailable without an OpenAI key. Play the sample with prepared notes instead.', 'يتطلّب الميكروفون مفتاح OpenAI. شغّل النموذج مع ملاحظات معدّة مسبقًا.')}</small>` : ''}</div>
      <div class="stack">
      ${pro ? `<section class="card stack"><small>${icon('lock')}${t('Provider only','للمختص فقط')}</small><h2>${t('Live notes','ملاحظات مباشرة')}</h2><div class="stack" id="live" aria-live="polite"></div></section>` : ''}
      <section class="card stack"><h3>${t('Live captions','نص المكالمة المباشر')}</h3><div id="captions" role="log" tabindex="0"></div></section>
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
  const html = lines.map(caption).join('') || `<p>${t('Waiting for speech…','بانتظار الحديث…')}</p>`;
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
    box.innerHTML = `<label>${t('Microphone level','مستوى الميكروفون')} <meter min="0" max="1" value="0"></meter></label>
      <button class="btn" id="mute" aria-pressed="${r.muted}">${r.muted ? t('Unmute','تشغيل الصوت') : t('Mute','كتم الصوت')}</button>`;
    $('#mute').onclick = () => r.recorder ? mute(r) : r.bus?.postMessage({mute:true});
  } else if (source) {
    box.textContent = source === 'done' ? t('Sample finished. End the call to continue.','انتهى النموذج. أنهِ المكالمة للمتابعة.') :
      source === 'sample' ? t('Playing sample call…','جارٍ تشغيل المكالمة النموذجية…') : t('Connecting…','جارٍ الاتصال…');
  } else {
    box.innerHTML = `<button class="btn" id="mic" ${config.ai ? '' : 'disabled'}>${t('Use microphone','استخدام الميكروفون')}</button>
      <button class="btn" id="sample">${t('Play sample call','تشغيل مكالمة نموذجية')}</button>`;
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
    r.pending = api.sample(r.id,t('en','ar'));
    const {line} = await r.pending;
    if (r !== room || r.source !== 'sample') return;
    if (line) {
      addCaption(r,line);
      r.next = setTimeout(() => playSample(r),2500);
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
    if (drafts.get(s.id)?.dirty && !confirm(t('Replace your edits with a new draft?', 'هل تريد استبدال تعديلاتك بمسودة جديدة؟'))) return;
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
        <button class="remove" aria-label="${t('Remove line','حذف السطر')} ${i+1}">${icon('close')}</button>
        ${line.original === undefined ? `<small>${t('Added by provider','أضافه المختص')}</small>` : heard(line.heard)}</div>`).join('')}
      <button class="plain add" data-key="${key}" ${sections[key].length >= 50 ? 'disabled' : ''}>+ ${t('Add a line','أضف سطرًا')}</button></section>`;
  }).join('');
  return `<div class="review stack"><small>${icon('lock')}${t('Provider only · Unsent draft','للمختص فقط · مسودة لم تُرسل')}</small>
    <h1>${t('Review the patient summary','راجع ملخّص المريض')}</h1>
    <p>${t('Check each detail against the session. Clear a line to remove it. Only the wording you approve will be shared.', 'تحقّق من كل تفصيل بالمقارنة مع الجلسة. امسح محتوى السطر لحذفه. لن يُشارَك إلا النص الذي تعتمده.')}</p>
    <div class="card stack">${identity(s)}${noteStatus(s)}${safety(s.notes)}
    ${s.transcript?.length ? `<details><summary>${t('Read transcript','قراءة نص المكالمة')}</summary>${s.transcript.map(caption).join('')}</details>` : ''}
    ${editor}
    ${questions.length ? `<section class="stack"><h3>${t('Check before sending','تحقّق قبل الإرسال')}</h3>
      ${questions.map((q,i) => `<label class="check"><input type="checkbox" class="question" value="${i}" ${checked.has(i) ? 'checked' : ''}><bdi>${esc(q)}</bdi></label>`).join('')}</section>` : ''}
    <div class="between decision"><p id="reason" aria-live="polite"></p>
    <button id="approve" class="btn" aria-describedby="reason" disabled>${icon('check')}${t('Approve and send','اعتماد وإرسال')}</button></div></div></div>`;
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
      warning.textContent = invalid ? t('No matching words found. Edit or remove this line.','لم نجد كلمات مطابقة. عدّل هذا السطر أو احذفه.') : t('Provider edit · No matching quote','تعديل المختص · لا يوجد اقتباس مطابق');
      field.setAttribute('aria-invalid',String(invalid));
    }
    if (!fields.some(field => field.value.trim())) reasons.push(t('Add at least one line.','أضف سطرًا واحدًا على الأقل.'));
    if ($('textarea[aria-invalid=true]')) reasons.push(t('Edit or remove unverified lines.','عدّل السطور غير الموثّقة أو احذفها.'));
    if ($('.question:not(:checked)')) reasons.push(t('Check off every question.','ضع علامة على كل سؤال بعد التحقّق منه.'));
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
    dialog.innerHTML = `<h2 id="dialog-title">${t('Share this summary?', 'هل تريد مشاركة الملخّص؟')}</h2>
      <p>${t('Confirm you checked all details, including any medication. This version will be locked and visible in My sessions.', 'أكّد أنك تحقّقت من كل التفاصيل، بما فيها أي أدوية. سيُقفل هذا الإصدار ويظهر للمريض في «جلساتي».')}</p>
      <div class="between"><button class="plain" id="cancel">${t('Keep editing','متابعة التحرير')}</button>
      <button class="btn" id="send">${t('Approve and send','اعتماد وإرسال')}</button></div>`;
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
  return `<article class="card stack approved"><div class="between">${identity(s)}<strong class="badge">${t('Approved summary','ملخّص معتمد')}</strong></div><div class="summary">${content}</div></article>`;
}
function visit(s) {
  if (s.status === 'review') return reviewScreen(s);
  if (s.status === 'approved') return `<div class="review stack"><h1>${t('Approved summary','ملخّص معتمد')}</h1>${approvedCard(s)}${link('sessions',label(pro ? 'appointments' : 'sessions'),'plain')}</div>`;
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
    const [providers,settings,data] = await Promise.all([
      !people.length || page === 'profile' ? api.providers() : people,
      config || api.config(),
      !needsList ? [] : !pro ? api.sessions() : page === 'call' ? api.provider.session(id) : api.provider.sessions(),
    ]);
    if (token !== generation) return;
    people = providers;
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
      if (page === 'sessions' && $('main h1') && JSON.stringify(list) === JSON.stringify(data)) return;
      list = data;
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
  document.documentElement.lang = t('en','ar');
  document.documentElement.dir = t('ltr','rtl');
  const brand = t('Sukoon','سكون');
  $('header').innerHTML = `<div class="wrap row"><a href="#${pro ? 'sessions' : 'home'}" class="brand"><img src="/icon.svg" alt="" width="37" height="37">${brand}</a>
    <nav>${(pro ? ['sessions'] : ['home','find','sessions']).map(k => `<a href="#${k}" ${active === k ? 'aria-current="page"' : ''}>${label(pro ? 'appointments' : k)}</a>`).join('')}</nav>
    <div class="roles" role="group" aria-label="${t('Demo view','واجهة التجربة')}"><button id="patient" aria-pressed="${!pro}">${label('patient')}</button><button id="provider" aria-pressed="${pro}">${label('provider')}</button></div>
    <button id="lang" lang="${t('ar','en')}" class="plain">${icon('globe')}${t('العربية','English')}</button></div>`;
  $('footer').textContent = t('Demo only · No accounts or private access. Use fictional details only.', 'للتجربة فقط · لا توجد حسابات أو قيود على الوصول. استخدم بيانات خيالية فقط.');
  $(pro ? '#patient' : '#provider').onclick = () => {
    pro = !pro;
    try { sessionStorage.setItem('sukoon.view', pro ? 'provider' : 'patient'); } catch { /* In memory only */ }
    if (page !== 'call') history.replaceState(null,'','#sessions');
    navigate();
  };
  $('#lang').onclick = () => {
    ar = !ar;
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
  else if (page === 'sessions') content = sessions(id);
  else content = home();
  $('main').innerHTML = content;
  if (session && $('#approve')) bindReview(session);
  for (const task of document.querySelectorAll('.task')) {
    task.onchange = () => saveTask(task,task.checked);
  }
  if (session && ['live','booked'].includes(session.status)) bindCall(session);

  if (page === 'profile' && selected) bindBooking(selected);
  if (page === 'find') {
    results();
    $('.filters').onchange = ({target}) => { filters[target.id] = target.value; results(); };
    $('#reset').onclick = () => { for (const key in filters) filters[key] = ''; render(); };
  }
  document.title = `${$('h1')?.innerText.replaceAll('\n',' ') || label('home')} · ${t('Sukoon','سكون')}`;
}
function navigate() {
  generation++;
  busy = loading = false;
  [page,id] = (location.hash.slice(1) || 'home').split('/');
  if (pro && page !== 'call') page = 'sessions';
  if (room && (page !== 'call' || id !== room.id)) closeRoom();
  current = null;
  list = [];
  $('dialog').close();
  $('dialog').replaceChildren();
  notice();
  header();
  $('main').textContent = t('Loading…','جارٍ التحميل…');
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
