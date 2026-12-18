// Made-up people for the demo. Texts are [English, Arabic].
export const PROVIDERS = [
  {
    id: "nour", type: "therapist", languages: ["ar", "en"], topics: ["anxiety", "sleep"],
    name: ["Dr. Nour Farid", "د. نور فريد"], title: ["Clinical psychologist", "أخصائية علم النفس الإكلينيكي"],
    bio: ["We’ll explore the patterns behind anxious thoughts and build small routines that make rest easier.", "سنستكشف معًا ما وراء أفكار القلق ونبني عادات بسيطة تساعدك على الراحة."],
    times: [10, 14, 17],
  },
  {
    id: "sami", type: "coach", languages: ["en", "ar"], topics: ["work", "confidence"],
    name: ["Sami Younes", "سامي يونس"], title: ["Career & life coach", "مدرّب حياة ومسار مهني"],
    bio: ["We’ll turn the changes you want at work into a plan that leaves room for the rest of your life.", "سنحوّل ما تريده من تغييرات في العمل إلى خطة تترك مساحة لباقي حياتك."],
    times: [9, 13, 16],
  },
  {
    id: "leila", type: "therapist", languages: ["ar", "fr"], topics: ["relationships", "stress"],
    name: ["Leila Adel", "ليلى عادل"], title: ["Family therapist", "معالجة أسرية"],
    bio: ["We’ll look at how you communicate with the people closest to you and practise setting boundaries.", "سنتأمل طريقة تواصلك مع المقرّبين منك ونتدرّب على وضع حدود صحية."],
    times: [11, 15, 19],
  },
  {
    id: "karim", type: "therapist", languages: ["ar"], topics: ["work", "anxiety", "stress"],
    name: ["Karim Talaat", "كريم طلعت"], title: ["Counselling psychologist", "أخصائي إرشاد نفسي"],
    bio: ["I help people spot early signs of burnout and find a pace that feels sustainable.", "أساعدك على اكتشاف علامات الإرهاق المبكرة وإيجاد وتيرة تناسبك."],
    times: [10, 12, 18],
  },
  {
    id: "maya", type: "coach", languages: ["en", "fr"], topics: ["confidence", "relationships"],
    name: ["Maya Karam", "مايا كرم"], title: ["Life coach", "مدرّبة حياة"],
    bio: ["Bring a conversation you’ve been avoiding. Together we’ll practise how to start it.", "اختر محادثة تتجنبها وسنتدرّب معًا على كيفية بدئها."],
    times: [8, 14, 15],
  },
  {
    id: "adam", type: "therapist", languages: ["en"], topics: ["sleep", "stress"],
    name: ["Dr. Adam Zaki", "د. آدم زكي"], title: ["Clinical psychologist", "أخصائي علم النفس الإكلينيكي"],
    bio: ["We’ll explore how your days affect your nights, starting with a typical week.", "سنستكشف أثر تفاصيل يومك على نومك، بدءًا بأسبوعك المعتاد."],
    times: [9, 12, 17],
  },
];

// The next five days, in the time zone of this computer.
export function freeSlots(provider, sessions, now = new Date()) {
  const taken = new Set(sessions.filter(({ providerId }) => providerId === provider.id).map(({ start }) => start));
  const slots = [];
  for (let day = 1; day <= 5; day++) {
    for (const hour of provider.times) {
      slots.push(new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, hour).toISOString());
    }
  }
  return slots.filter((start) => !taken.has(start));
}
