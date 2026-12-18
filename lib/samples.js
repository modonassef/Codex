// Recorded AI voice for a provider's line (OpenAI gpt-4o-mini-tts). Record a clip again if its line changes.
export const voiceClip = (type, locale, index) => `/voice/${type}-${locale}-${index}.mp3`;

// Made-up sample calls. "note" is the prepared note shown when no OpenAI key is set: [section, text, words it came from].
export const SAMPLE_CALLS = {
  therapist: {
    en: {
      lines: [
        { speaker: "provider", text: "Good to see you again. How have the last two weeks been?" },
        {
          speaker: "patient", text: "Mixed. Work is stressful, and I lie awake worrying about the next day. I sleep maybe five hours.",
          note: ["complaints", "Work stress and worrying about the next day keep you awake. You sleep about five hours.", "I lie awake worrying about the next day. I sleep maybe five hours"],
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
    de: {
      lines: [
        { speaker: "provider", text: "Schön, Sie wiederzusehen. Wie waren die letzten zwei Wochen?" },
        {
          speaker: "patient", text: "Gemischt. Die Arbeit ist stressig, und ich liege wach und mache mir Sorgen über den nächsten Tag. Ich schlafe vielleicht fünf Stunden.",
          note: ["complaints", "Arbeitsstress und Sorgen über den nächsten Tag halten Sie wach. Sie schlafen etwa fünf Stunden.", "ich liege wach und mache mir Sorgen über den nächsten Tag. Ich schlafe vielleicht fünf Stunden"],
        },
        { speaker: "provider", text: "Gab es auch eine Nacht, die besser war?" },
        {
          speaker: "patient", text: "Ja, am Sonntag. Da habe ich das Handy in der Küche gelassen und ein Buch gelesen, und ich bin schnell eingeschlafen.",
          note: ["client_said", "Am Sonntag haben Sie das Handy in der Küche gelassen, ein Buch gelesen und sind schnell eingeschlafen.", "habe ich das Handy in der Küche gelassen und ein Buch gelesen, und ich bin schnell eingeschlafen"],
        },
        { speaker: "provider", text: "Das ist ein guter Hinweis. Nehmen Sie noch das Sertralin, das Ihnen Ihre Ärztin verschrieben hat?" },
        {
          speaker: "patient", text: "Ja, jeden Morgen. Ich glaube, es sind 50 Milligramm, aber vielleicht hat sie letzten Monat auf 75 erhöht.",
          note: ["medication", "Sie nehmen jeden Morgen Sertralin, verschrieben von Ihrer Ärztin.", "Ja, jeden Morgen"],
        },
        {
          speaker: "provider", text: "Schauen Sie bitte heute Abend auf die Packung, und ändern Sie nichts, ohne vorher mit Ihrer Ärztin zu sprechen.",
          note: ["medication", "Prüfen Sie die Dosis auf der Packung, und sprechen Sie vor jeder Änderung mit Ihrer Ärztin.", "Schauen Sie bitte heute Abend auf die Packung, und ändern Sie nichts, ohne vorher mit Ihrer Ärztin zu sprechen"],
        },
        {
          speaker: "provider", text: "Für diese Woche: Lassen Sie das Handy außerhalb des Schlafzimmers, und schreiben Sie jeden Abend vor dem Schlafen eine Sorge auf Papier.",
          note: ["next_steps", "Lassen Sie das Handy außerhalb des Schlafzimmers, und schreiben Sie jeden Abend eine Sorge auf.", "Lassen Sie das Handy außerhalb des Schlafzimmers, und schreiben Sie jeden Abend vor dem Schlafen eine Sorge auf Papier"],
        },
        {
          speaker: "provider", text: "Und wenn Ihr Herz rast, probieren Sie die Atemübung: vier Sekunden ein, sechs Sekunden aus, fünf Minuten lang.",
          note: ["next_steps", "Wenn Ihr Herz rast: vier Sekunden einatmen, sechs Sekunden ausatmen, fünf Minuten lang.", "vier Sekunden ein, sechs Sekunden aus, fünf Minuten lang"],
        },
        { speaker: "patient", text: "Okay, das schaffe ich." },
        {
          speaker: "provider", text: "Sehr gut. Wir sprechen uns nächsten Donnerstag um 17 Uhr wieder.",
          note: ["next_steps", "Ihre nächste Sitzung ist nächsten Donnerstag um 17 Uhr.", "nächsten Donnerstag um 17 Uhr"],
        },
      ],
      questions: ["Ist die Sertralin-Dosis 50 mg oder 75 mg?"],
    },
  },
  coach: {
    en: {
      lines: [
        { speaker: "provider", text: "Welcome back. What would you like to work on today?" },
        {
          speaker: "patient", text: "I have good ideas, but I stay quiet in our team meetings and regret it afterwards.",
          note: ["complaints", "You have good ideas but stay quiet in team meetings and regret it afterwards.", "I stay quiet in our team meetings and regret it afterwards"],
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
    de: {
      lines: [
        { speaker: "provider", text: "Willkommen zurück. Woran möchten Sie heute arbeiten?" },
        {
          speaker: "patient", text: "Ich habe gute Ideen, aber in unseren Teammeetings bleibe ich still und ärgere mich danach.",
          note: ["complaints", "Sie haben gute Ideen, bleiben in Teammeetings aber still und ärgern sich danach.", "in unseren Teammeetings bleibe ich still und ärgere mich danach"],
        },
        { speaker: "provider", text: "Gab es ein Meeting, in dem Sie etwas gesagt haben?" },
        {
          speaker: "patient", text: "Letzten Dienstag. Ich hatte mir vorher einen Punkt aufgeschrieben, und es lief gut.",
          note: ["client_said", "Letzten Dienstag hatten Sie sich vorher einen Punkt aufgeschrieben, und es lief gut.", "Ich hatte mir vorher einen Punkt aufgeschrieben, und es lief gut"],
        },
        {
          speaker: "provider", text: "Darauf bauen wir auf. Schreiben Sie diese Woche vor jedem Meeting eine Frage auf, die Sie stellen möchten.",
          note: ["next_steps", "Schreiben Sie diese Woche vor jedem Meeting eine Frage auf, die Sie stellen möchten.", "Schreiben Sie diese Woche vor jedem Meeting eine Frage auf, die Sie stellen möchten"],
        },
        {
          speaker: "provider", text: "Und nehmen Sie sich danach zwei Minuten, um zu notieren, was gut lief.",
          note: ["next_steps", "Notieren Sie nach jedem Meeting zwei Minuten lang, was gut lief.", "nehmen Sie sich danach zwei Minuten, um zu notieren, was gut lief"],
        },
        { speaker: "patient", text: "Das klingt machbar." },
        {
          speaker: "provider", text: "Gut. Ihre Notizen sehen wir uns nächsten Montag um 10 Uhr gemeinsam an.",
          note: ["next_steps", "Ihre nächste Sitzung ist nächsten Montag um 10 Uhr. Bringen Sie Ihre Notizen mit.", "Ihre Notizen sehen wir uns nächsten Montag um 10 Uhr gemeinsam an"],
        },
      ],
      questions: [],
    },
  },
};

// Builds the prepared notes for the part of a sample call that has been played.
export function preparedDraft({ lines, questions }, count) {
  const draft = { complaints: [], client_said: [], medication: [], next_steps: [], questions: count >= lines.length ? questions : [], safety_mentions: [] };
  for (const { note } of lines.slice(0, count)) {
    if (note) draft[note[0]].push({ text: note[1], quote: note[2] });
  }
  return draft;
}
