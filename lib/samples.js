// Made-up clients only. The prepared drafts are used when no API key is set.
export const SAMPLES = [
  {
    id: "clear",
    text: `Session 4, 50 min. Client slept better this week, about 6 hrs most nights. Still dreads Monday team meetings, says "my chest gets tight before I even open the laptop". Used the breathing exercise twice, it helped once.
Arrived on time, more eye contact than last week, spoke quickly when talking about her manager.
I think the avoidance of meetings is keeping the anxiety going.
Asked about suicidal thoughts, she denied any.
Homework: attend one meeting with camera on, note anxiety 0-10 before and after. Next appt 8 January, 10:00.`,
    draft: {
      enough_information: true,
      client_said: [
        { text: "Slept better this week, about 6 hours most nights.", quote: "slept better this week, about 6 hrs most nights" },
        { text: "Still dreads Monday team meetings and feels chest tightness beforehand.", quote: `Still dreads Monday team meetings, says "my chest gets tight before I even open the laptop"` },
        { text: "Used the breathing exercise twice; it helped once.", quote: "Used the breathing exercise twice, it helped once" },
        { text: "Denied suicidal thoughts when asked.", quote: "Asked about suicidal thoughts, she denied any" },
      ],
      observations: [
        { text: "Arrived on time and made more eye contact than last week.", quote: "Arrived on time, more eye contact than last week" },
        { text: "Spoke quickly when talking about her manager.", quote: "spoke quickly when talking about her manager" },
      ],
      assessment: [
        { text: "Therapist thinks avoiding meetings is maintaining the anxiety.", quote: "I think the avoidance of meetings is keeping the anxiety going" },
      ],
      medication: [],
      next_steps: [
        { text: "Attend one meeting with the camera on and rate anxiety 0-10 before and after.", quote: "attend one meeting with camera on, note anxiety 0-10 before and after" },
        { text: "Next appointment: 8 January, 10:00.", quote: "Next appt 8 January, 10:00" },
      ],
      questions: [],
      safety_mentions: ["Asked about suicidal thoughts, she denied any"],
    },
  },
  {
    id: "unclear",
    text: `M. came late again. bad week, the thing with his brother happened again. sleep 3-4?? stopped taking them on tues or thurs. seemed flat, long pauses.
said "sometimes I think everyone would be better off without me".
follow up w/ dr. K. next wk same time maybe`,
    draft: {
      enough_information: true,
      client_said: [
        { text: "Described a bad week.", quote: "bad week" },
        { text: `Said: "sometimes I think everyone would be better off without me".`, quote: "sometimes I think everyone would be better off without me" },
      ],
      observations: [
        { text: "Came late again.", quote: "came late again" },
        { text: "Seemed flat, with long pauses.", quote: "seemed flat, long pauses" },
      ],
      assessment: [],
      medication: [],
      next_steps: [
        { text: "Follow up with Dr. K.", quote: "follow up w/ dr. K." },
        { text: "Next session possibly next week at the same time.", quote: "next wk same time maybe" },
      ],
      questions: [
        { question: "Did you ask about suicidal thoughts after this statement, and what did the client say?", section: "client_said", quote: "everyone would be better off without me" },
        { question: "What did the client stop taking, and was it Tuesday or Thursday?", section: "medication", quote: "stopped taking them on tues or thurs" },
        { question: "What happened with his brother?", section: "client_said", quote: "the thing with his brother happened again" },
        { question: "Does 3-4 mean hours of sleep per night?", section: "client_said", quote: "sleep 3-4??" },
        { question: "What is your own assessment of this session?", section: "assessment", quote: null },
      ],
      safety_mentions: ["sometimes I think everyone would be better off without me"],
    },
  },
  {
    id: "arabic",
    text: `الجلسة ٣. نامت أحسن الأسبوع ده، حوالي ٦ ساعات. لسه بتقلق قبل اجتماع يوم الأحد، وبتقول "قلبي بيدق بسرعة".
كانت أهدى من المرة اللي فاتت، واتكلمت أكتر عن شغلها.
الدوا زي ما هو؟
الواجب: تمرين التنفس كل يوم الصبح. المعاد الجاي الخميس الساعة ٥.`,
    draft: {
      enough_information: true,
      client_said: [
        { text: "تحسّن نومها هذا الأسبوع إلى نحو ٦ ساعات.", quote: "نامت أحسن الأسبوع ده، حوالي ٦ ساعات" },
        { text: "ما زالت تقلق قبل اجتماع يوم الأحد، وتشعر بتسارع ضربات القلب.", quote: `لسه بتقلق قبل اجتماع يوم الأحد، وبتقول "قلبي بيدق بسرعة"` },
      ],
      observations: [
        { text: "كانت أهدأ من الجلسة السابقة، وتحدثت أكثر عن عملها.", quote: "كانت أهدى من المرة اللي فاتت، واتكلمت أكتر عن شغلها" },
      ],
      assessment: [],
      medication: [],
      next_steps: [
        { text: "تمرين التنفس كل صباح.", quote: "تمرين التنفس كل يوم الصبح" },
        { text: "الموعد القادم: الخميس الساعة ٥.", quote: "المعاد الجاي الخميس الساعة ٥" },
      ],
      questions: [
        { question: "ما الدواء المقصود، وهل بقيت الجرعة كما هي؟", section: "medication", quote: "الدوا زي ما هو؟" },
        { question: "ما تقييمك لهذه الجلسة؟", section: "assessment", quote: null },
      ],
      safety_mentions: [],
    },
  },
];
