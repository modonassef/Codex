export const EN = {
  sections: {
    client_said: "What the client said",
    observations: "Your observations",
    assessment: "Your assessment",
    medication: "Medication",
    next_steps: "Exercises and next steps",
  },
  samples: { clear: "Clear notes", unclear: "Unclear notes", arabic: "Arabic notes" },
  errors: {
    mic_blocked: "Microphone access is blocked. Allow it in your browser and try again.",
    mic_missing: "No microphone is available. Connect one or play the sample call.",
    stopped: "Can’t reach the app. Check that the server is running and try again.",
  },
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
    ai_failed: "تعذّر على OpenAI إكمال الطلب. حاول مجددًا.",
    refused: "رفض النموذج تدوين الملاحظات. يمكنك كتابتها بنفسك.",
    incomplete: "وصلت المسودة ناقصة. حاول مجددًا.",
    no_client: "أضف رمز العميل أولًا.",
    no_date: "اختر تاريخ الجلسة.",
    empty_note: "الملاحظة فارغة.",
    too_long: "تجاوزت الحد الأقصى للطول في هذه النسخة التجريبية.",
    bad_request: "الطلب غير صالح.",
    no_key: "لم يُضبط مفتاح OpenAI. يمكنك تشغيل المكالمة النموذجية دون الميكروفون.",
    not_found: "غير موجود.",
    internal: "حدث خطأ في التطبيق.",
    no_consent: "يجب الحصول أولًا على موافقة المريض على تدوين الملاحظات بالذكاء الاصطناعي.",
    slot_taken: "لم يعد هذا الموعد متاحًا. اختر موعدًا آخر.",
    wrong_state: "تغيّرت حالة الجلسة. حدّث الصفحة لمعرفة حالتها الآن.",
    mic_blocked: "الوصول إلى الميكروفون محظور. اسمح به في المتصفّح وحاول مجددًا.",
    mic_missing: "لا يوجد ميكروفون متاح. وصّل ميكروفونًا أو شغّل المكالمة النموذجية.",
    stopped: "تعذّر الاتصال بالتطبيق. تأكّد من تشغيل الخادم وحاول مجددًا.",
    empty_summary: "الملخّص فارغ. أضف سطرًا واحدًا على الأقل.",
  },
};

async function request(path, body) {
  let response, data;
  try {
    response = await fetch(`/api/${path}`, body === undefined ? {} : {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    data = await response.json();
  } catch {
    throw Object.assign(new Error(EN.errors.stopped), { code: 'stopped' });
  }
  if (!response.ok) throw Object.assign(new Error(data.error), { code: data.code });
  return data;
}

const session = id => `sessions/${encodeURIComponent(id)}`;
export const api = {
  config: () => request('config'),
  providers: () => request('providers'),
  sessions: () => request('sessions'),
  book: ({ providerId, start }) => request('sessions', { providerId, start }),
  begin: (id, consent) => request(`${session(id)}/begin`, { consent }),
  sample: (id, locale) => request(`${session(id)}/sample`, { locale }),
  end: id => request(`${session(id)}/end`, {}),
  toggle: (id, index, checked) => request(`${session(id)}/tasks`, { index, checked }),
  provider: {
    sessions: () => request('provider/sessions'),
    session: id => request(`provider/${session(id)}`),
    draft: id => request(`provider/${session(id)}/draft`, {}),
    approve: (id, sections) => request(`provider/${session(id)}/approve`, { sections }),
  },
};