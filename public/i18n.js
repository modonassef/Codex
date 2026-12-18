// Keep the section and error labels used by the existing notes service.
export const EN = {
  sections: {
    client_said: "What the client said",
    observations: "Your observations",
    assessment: "Your assessment",
    medication: "Medication",
    next_steps: "Exercises and next steps",
  },
  samples: { clear: "Clear notes", unclear: "Unclear notes", arabic: "Arabic notes" },
};
export const AR = {
  sections: {
    client_said: "ما قاله العميل",
    observations: "مشاهداتك",
    assessment: "تقييمك",
    medication: "الدواء",
    next_steps: "التمارين والخطوات التالية",
  },
  samples: { clear: "ملاحظات واضحة", unclear: "ملاحظات غامضة", arabic: "ملاحظات بالعربية" },
  errors: {
    offline: "تعذّر الاتصال بـ OpenAI. تحقق من الإنترنت وحاول مجددًا.",
    bad_key: "رفض OpenAI المفتاح. تحقق من OPENAI_API_KEY في ملف .env ثم أعد تشغيل التطبيق.",
    rate_limit: "بلغت حد استخدام OpenAI أو نفد رصيد الحساب.",
    model_access: "لا يتيح هذا المفتاح استخدام النموذج المحدد. تحقق من OPENAI_MODEL في ملف .env.",
    ai_failed: "تعذّر إنشاء المسودة. ملاحظاتك ما زالت هنا، ويمكنك المحاولة مجددًا.",
    refused: "رفض النموذج تنظيم هذه الملاحظات. لم تُنشأ أي مسودة.",
    incomplete: "وصلت المسودة ناقصة. ملاحظاتك ما زالت هنا، ويمكنك المحاولة مجددًا.",
    no_client: "أضف رمز العميل أولًا.",
    no_date: "اختر تاريخ الجلسة.",
    empty_note: "الملاحظة فارغة.",
    too_long: "الملاحظات طويلة جدًا.",
    bad_request: "الطلب غير صالح.",
    no_key: "لم يُضبط مفتاح OpenAI، لذلك تعمل الأمثلة غير المعدّلة فقط. أضف OPENAI_API_KEY إلى ملف .env ثم أعد التشغيل.",
    not_found: "غير موجود.",
    internal: "حدث خطأ في التطبيق.",
  },
};

// Demo API. All fictional people, bookings and session content live in this module.
const providers = [
  {
    id: 'nour', type: 'therapist', languages: ['ar', 'en'], topics: ['anxiety', 'sleep'],
    name: ['Dr. Nour Farid', 'د. نور فريد'], title: ['Clinical psychologist', 'أخصائية علم النفس الإكلينيكي'],
    bio: ['We’ll explore the patterns behind anxious thoughts and build small routines that make rest easier.', 'سنستكشف معًا ما وراء أفكار القلق ونبني عادات بسيطة تساعدك على الراحة.'],
    times: [10, 14, 17],
  }, {
    id: 'sami', type: 'coach', languages: ['en', 'ar'], topics: ['work', 'confidence'],
    name: ['Sami Younes', 'سامي يونس'], title: ['Career & life coach', 'مدرّب حياة ومسار مهني'],
    bio: ['We’ll turn the changes you want at work into a plan that leaves room for the rest of your life.', 'سنحوّل ما تريده من تغييرات في العمل إلى خطة تترك مساحة لباقي حياتك.'],
    times: [9, 13, 16],
  }, {
    id: 'leila', type: 'therapist', languages: ['ar', 'fr'], topics: ['relationships', 'stress'],
    name: ['Leila Adel', 'ليلى عادل'], title: ['Family therapist', 'معالجة أسرية'],
    bio: ['We’ll look at how you communicate with the people closest to you and practise setting boundaries.', 'سنتأمل طريقة تواصلك مع المقرّبين منك ونتدرّب على وضع حدود صحية.'],
    times: [11, 15, 19],
  }, {
    id: 'karim', type: 'therapist', languages: ['ar'], topics: ['work', 'anxiety', 'stress'],
    name: ['Karim Talaat', 'كريم طلعت'], title: ['Counselling psychologist', 'أخصائي إرشاد نفسي'],
    bio: ['I help people spot early signs of burnout and find a pace that feels sustainable.', 'أساعدك على اكتشاف علامات الإرهاق المبكرة وإيجاد وتيرة تناسبك.'],
    times: [10, 12, 18],
  }, {
    id: 'maya', type: 'coach', languages: ['en', 'fr'], topics: ['confidence', 'relationships'],
    name: ['Maya Karam', 'مايا كرم'], title: ['Life coach', 'مدرّبة حياة'],
    bio: ['Bring a conversation you’ve been avoiding. Together we’ll practise how to start it.', 'اختر محادثة تتجنبها وسنتدرّب معًا على كيفية بدئها.'],
    times: [8, 14, 15],
  }, {
    id: 'adam', type: 'therapist', languages: ['en'], topics: ['sleep', 'stress'],
    name: ['Dr. Adam Zaki', 'د. آدم زكي'], title: ['Clinical psychologist', 'أخصائي علم النفس الإكلينيكي'],
    bio: ['We’ll explore how your days affect your nights, starting with a typical week.', 'سنستكشف أثر تفاصيل يومك على نومك، بدءًا بأسبوعك المعتاد.'],
    times: [9, 12, 17],
  },
];
// Keep fictional data in this demo tab, never in URLs or the server's clinical notes.
const key = 'sukoon.sessions.v1';
let records = [];
try { records = JSON.parse(sessionStorage.getItem(key) || '[]'); } catch { /* Storage unavailable */ }
function save() {
  try { sessionStorage.setItem(key, JSON.stringify(records)); } catch { /* In-memory demo */ }
}
function slots(providerId) {
  const provider = providers.find(p => p.id === providerId);
  const dates = [];
  for (let day = 1; day <= 5; day++) {
    for (const hour of provider.times) {
      const date = new Date();
      date.setDate(date.getDate() + day);
      date.setHours(hour, 0, 0, 0);
      const start = date.toISOString();
      if (!records.some(s => s.start === start)) dates.push(start);
    }
  }
  return dates;
}
function patientSession({ id, providerId, start, status, approvedAt, summary, completed }) {
  const info = { id, providerId, start, status };
  if (status !== 'approved' || !approvedAt) return info;
  return structuredClone({ ...info, approvedAt, summary, completed });
}
export const api = {
  providers: () => providers,
  slots,
  sessions: () => records.map(patientSession),
  book({ providerId, start }) {
    if (!slots(providerId).includes(start)) return null;
    const session = { id: crypto.randomUUID(), providerId, start, status: 'booked' };
    records.unshift(session);
    save();
    return patientSession(session);
  },
};
