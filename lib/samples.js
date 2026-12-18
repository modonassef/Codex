// Made-up sample calls. "note" is the prepared note shown when no OpenAI key is set: [section, text, words it came from].
export const SAMPLE_CALLS = {
  therapist: {
    en: {
      lines: [
        { speaker: "provider", text: "Good to see you again. How have the last two weeks been?" },
        {
          speaker: "patient", text: "Mixed. Work is stressful, and I lie awake worrying about the next day. I sleep maybe five hours.",
          note: ["client_said", "Work stress and worrying about the next day keep you awake. You sleep about five hours.", "I lie awake worrying about the next day. I sleep maybe five hours"],
        },
        {
          speaker: "provider", text: "And was there a night that went better?" },
        {
          speaker: "patient", text: "Yes, on Sunday. I left my phone in the kitchen and read a book, and I fell asleep quickly.",
          note: ["client_said", "On Sunday you left your phone in the kitchen, read a book and fell asleep quickly.", "I left my phone in the kitchen and read a book, and I fell asleep quickly"],
        },
        { speaker: "provider", text: "That's a useful clue. Are you still taking the sertraline your doctor prescribed?" },
        {
          speaker: "patient", text: "Yes, every morning. I think it's 50 milligrams, but she may have changed it to 75 last month.",
          note: ["medication", "You take sertraline every morning, prescribed by your doctor.", "Yes, every morning"],
        },
        {
          speaker: "provider", text: "Please check the box tonight, and don't change anything without talking to your doctor first.",
          note: ["medication", "Check the dose on the box, and talk to your doctor before changing anything.", "Please check the box tonight, and don't change anything without talking to your doctor first"],
        },
        {
          speaker: "provider", text: "For this week, keep the phone out of the bedroom, and write down one worry on paper before bed, every night.",
          note: ["next_steps", "Every night, keep your phone out of the bedroom and write down one worry before bed.", "keep the phone out of the bedroom, and write down one worry on paper before bed, every night"],
        },
        {
          speaker: "provider", text: "And when your heart races, try the breathing exercise: in for four seconds, out for six, for five minutes.",
          note: ["next_steps", "When your heart races, breathe in for four seconds and out for six, for five minutes.", "in for four seconds, out for six, for five minutes"],
        },
        { speaker: "patient", text: "Okay, I can do that." },
        {
          speaker: "provider", text: "Great. Let's talk again next Thursday at five.",
          note: ["next_steps", "Your next session is next Thursday at five.", "next Thursday at five"],
        },
      ],
      questions: ["Is the sertraline dose 50 mg or 75 mg?"],
    },
    ar: {
      lines: [
        { speaker: "provider", text: "أهلًا بيك تاني. عامل إيه الأسبوعين اللي فاتوا؟" },
        {
          speaker: "patient", text: "يعني. الشغل ضاغط عليا وبفضل صاحي أفكر في بكرة، وبنام خمس ساعات بالكتير.",
          note: ["client_said", "يُبقيك ضغط العمل والتفكير في الغد مستيقظًا، وتنام خمس ساعات على الأكثر.", "الشغل ضاغط عليا وبفضل صاحي أفكر في بكرة"],
        },
        { speaker: "provider", text: "وكان فيه ليلة نمت فيها أحسن؟" },
        {
          speaker: "patient", text: "أيوه، يوم الحد سبت الموبايل في المطبخ وقريت كتاب ونمت بسرعة.",
          note: ["client_said", "يوم الأحد تركت الهاتف في المطبخ وقرأت كتابًا ونمت بسرعة.", "سبت الموبايل في المطبخ وقريت كتاب ونمت بسرعة"],
        },
        { speaker: "provider", text: "دي معلومة مفيدة. لسه بتاخد السيرترالين اللي الدكتورة كتبته؟" },
        {
          speaker: "patient", text: "أيوه، كل يوم الصبح. تقريبًا خمسين مليجرام، بس يمكن تكون خلته خمسة وسبعين الشهر اللي فات.",
          note: ["medication", "تتناول السيرترالين كل صباح كما وصفته طبيبتك.", "كل يوم الصبح"],
        },
        {
          speaker: "provider", text: "بص على العلبة النهارده، ومتغيرش أي حاجة قبل ما تكلم الدكتورة.",
          note: ["medication", "تحقّق من الجرعة على العلبة، ولا تغيّر شيئًا قبل التحدث مع طبيبتك.", "بص على العلبة النهارده، ومتغيرش أي حاجة قبل ما تكلم الدكتورة"],
        },
        {
          speaker: "provider", text: "الأسبوع ده سيب الموبايل بره أوضة النوم، واكتب حاجة واحدة قلقاك على ورقة كل ليلة قبل النوم.",
          note: ["next_steps", "كل ليلة، اترك الهاتف خارج غرفة النوم واكتب أمرًا واحدًا يقلقك قبل النوم.", "واكتب حاجة واحدة قلقاك على ورقة كل ليلة قبل النوم"],
        },
        {
          speaker: "provider", text: "ولما قلبك يدق بسرعة جرب تمرين التنفس: شهيق أربع ثواني وزفير ست ثواني لمدة خمس دقايق.",
          note: ["next_steps", "عندما يتسارع نبضك، خذ شهيقًا لأربع ثوانٍ وزفيرًا لست ثوانٍ لمدة خمس دقائق.", "شهيق أربع ثواني وزفير ست ثواني لمدة خمس دقايق"],
        },
        { speaker: "patient", text: "تمام، هعمل كده." },
        {
          speaker: "provider", text: "ممتاز. نتكلم تاني الخميس الجاي الساعة خمسة.",
          note: ["next_steps", "موعد جلستك القادمة يوم الخميس الساعة الخامسة.", "الخميس الجاي الساعة خمسة"],
        },
      ],
      questions: ["هل جرعة السيرترالين ٥٠ أم ٧٥ مليجرامًا؟"],
    },
  },
  coach: {
    en: {
      lines: [
        { speaker: "provider", text: "Welcome back. What would you like to work on today?" },
        {
          speaker: "patient", text: "I have good ideas, but I stay quiet in our team meetings and regret it afterwards.",
          note: ["client_said", "You have good ideas but stay quiet in team meetings and regret it afterwards.", "I stay quiet in our team meetings and regret it afterwards"],
        },
        { speaker: "provider", text: "Was there a meeting where you did speak up?" },
        {
          speaker: "patient", text: "Last Tuesday. I had written one point down beforehand, and it went fine.",
          note: ["client_said", "Last Tuesday you wrote one point down beforehand, spoke up, and it went fine.", "I had written one point down beforehand, and it went fine"],
        },
        {
          speaker: "provider", text: "Then let's build on that. Before each meeting this week, write down one question you want to ask.",
          note: ["next_steps", "Before each meeting this week, write down one question you want to ask.", "Before each meeting this week, write down one question you want to ask"],
        },
        {
          speaker: "provider", text: "Afterwards, take two minutes to note what went well.",
          note: ["next_steps", "After each meeting, take two minutes to note what went well.", "take two minutes to note what went well"],
        },
        { speaker: "patient", text: "That sounds doable." },
        {
          speaker: "provider", text: "Good. We'll look at your notes together next Monday at ten.",
          note: ["next_steps", "Your next session is next Monday at ten. Bring your notes.", "We'll look at your notes together next Monday at ten"],
        },
      ],
      questions: [],
    },
    ar: {
      lines: [
        { speaker: "provider", text: "أهلًا بيك. تحب نشتغل على إيه النهارده؟" },
        {
          speaker: "patient", text: "عندي أفكار كويسة، بس بسكت في اجتماعات الفريق وبندم بعدها.",
          note: ["client_said", "لديك أفكار جيدة لكنك تصمت في اجتماعات الفريق وتندم بعدها.", "بسكت في اجتماعات الفريق وبندم بعدها"],
        },
        { speaker: "provider", text: "كان فيه اجتماع اتكلمت فيه؟" },
        {
          speaker: "patient", text: "يوم التلات اللي فات. كنت كاتب نقطة واحدة قبلها، والموضوع عدى كويس.",
          note: ["client_said", "يوم الثلاثاء الماضي كتبت نقطة واحدة قبل الاجتماع وسار الأمر جيدًا.", "كنت كاتب نقطة واحدة قبلها، والموضوع عدى كويس"],
        },
        {
          speaker: "provider", text: "نبني على ده. قبل كل اجتماع الأسبوع ده اكتب سؤال واحد عايز تسأله.",
          note: ["next_steps", "قبل كل اجتماع هذا الأسبوع، اكتب سؤالًا واحدًا تريد طرحه.", "قبل كل اجتماع الأسبوع ده اكتب سؤال واحد عايز تسأله"],
        },
        {
          speaker: "provider", text: "وبعد الاجتماع خد دقيقتين واكتب إيه اللي مشي كويس.",
          note: ["next_steps", "بعد كل اجتماع، خذ دقيقتين لكتابة ما سار جيدًا.", "خد دقيقتين واكتب إيه اللي مشي كويس"],
        },
        { speaker: "patient", text: "ده ممكن أعمله." },
        {
          speaker: "provider", text: "حلو. نراجع اللي كتبته سوا الاتنين الجاي الساعة عشرة.",
          note: ["next_steps", "موعد جلستك القادمة يوم الاثنين الساعة العاشرة. أحضر ما كتبته.", "الاتنين الجاي الساعة عشرة"],
        },
      ],
      questions: [],
    },
  },
};

// Builds the prepared notes for the part of a sample call that has been played.
export function preparedDraft({ lines, questions }, count) {
  const draft = { client_said: [], medication: [], next_steps: [], questions: count >= lines.length ? questions : [], safety_mentions: [] };
  for (const { note } of lines.slice(0, count)) {
    if (note) draft[note[0]].push({ text: note[1], quote: note[2] });
  }
  return draft;
}
