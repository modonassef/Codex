// Made-up people and prices for the demo. Prices are euros per session. Texts are [English, German].
export const PROVIDERS = [
  {
    id: "nour", type: "therapist", languages: ["de", "en"], topics: ["anxiety", "sleep"],
    name: ["Dr. Nour Farid", "Dr. Nour Farid"], title: ["Clinical psychologist", "Klinische Psychologin"],
    bio: ["We’ll explore the patterns behind anxious thoughts and build small routines that make rest easier.", "Wir schauen uns an, was hinter ängstlichen Gedanken steckt, und bauen kleine Gewohnheiten auf, die beim Abschalten helfen."],
    price: 95, times: [10, 14, 17],
  },
  {
    id: "sami", type: "coach", languages: ["en", "de"], topics: ["work", "confidence"],
    name: ["Sami Younes", "Sami Younes"], title: ["Career & life coach", "Karriere- & Life-Coach"],
    bio: ["We’ll turn the changes you want at work into a plan that leaves room for the rest of your life.", "Wir machen aus Ihren Zielen im Beruf einen Plan, der auch Platz für den Rest Ihres Lebens lässt."],
    price: 80, times: [9, 13, 16],
  },
  {
    id: "leila", type: "therapist", languages: ["de", "fr"], topics: ["relationships", "stress"],
    name: ["Leila Adel", "Leila Adel"], title: ["Family therapist", "Familientherapeutin"],
    bio: ["We’ll look at how you communicate with the people closest to you and practise setting boundaries.", "Wir sehen uns an, wie Sie mit Ihren Liebsten sprechen, und üben, gesunde Grenzen zu setzen."],
    price: 90, times: [11, 15, 19],
  },
  {
    id: "karim", type: "therapist", languages: ["de"], topics: ["work", "anxiety", "stress"],
    name: ["Karim Talaat", "Karim Talaat"], title: ["Counselling psychologist", "Beratungspsychologe"],
    bio: ["I help people spot early signs of burnout and find a pace that feels sustainable.", "Ich helfe dabei, frühe Anzeichen von Erschöpfung zu erkennen und ein Tempo zu finden, das guttut."],
    price: 85, times: [10, 12, 18],
  },
  {
    id: "maya", type: "coach", languages: ["en", "fr"], topics: ["confidence", "relationships"],
    name: ["Maya Karam", "Maya Karam"], title: ["Life coach", "Life-Coach"],
    bio: ["Bring a conversation you’ve been avoiding. Together we’ll practise how to start it.", "Bringen Sie ein Gespräch mit, das Sie schon länger aufschieben. Wir üben gemeinsam den Einstieg."],
    price: 70, times: [8, 14, 15],
  },
  {
    id: "adam", type: "therapist", languages: ["en"], topics: ["sleep", "stress"],
    name: ["Dr. Adam Zaki", "Dr. Adam Zaki"], title: ["Clinical psychologist", "Klinischer Psychologe"],
    bio: ["We’ll explore how your days affect your nights, starting with a typical week.", "Wir finden heraus, wie Ihre Tage Ihre Nächte beeinflussen, und beginnen mit einer typischen Woche."],
    price: 100, times: [9, 12, 17],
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
