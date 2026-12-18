import { randomUUID } from "node:crypto";
import { UserError } from "./errors.js";
import { PROVIDERS } from "./providers.js";
import { openStore } from "./store.js";

// In Austria, psychotherapists and clinical psychologists must be entered in a list kept by the Ministry of Health.
// Psychosocial counselling, which includes life coaching, is a regulated trade recorded in GISA.
const PROFESSIONS = {
  psychotherapist: { type: "therapist", title: ["Psychotherapist", "Psychotherapeut:in"] },
  psychologist: { type: "therapist", title: ["Clinical psychologist", "Klinische:r Psycholog:in"] },
  counsellor: { type: "coach", title: ["Psychosocial counsellor", "Psychosoziale:r Berater:in"] },
};
const LANGUAGES = ["de", "en", "fr"];
const TOPICS = ["anxiety", "sleep", "work", "confidence", "relationships", "stress"];
const DUTIES = ["entry", "confidential", "insured"];

export async function openAccounts(file) {
  const { sessions: joined, save } = await openStore(file);
  const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
  const chosen = (values, allowed) => allowed.filter((value) => Array.isArray(values) && values.includes(value));
  const summary = ({ id, name, title, type, profession, number, status = "verified" }) => ({ id, name, title, type, profession, number, status });

  return {
    // Everyone patients can book.
    providers: () => [...PROVIDERS, ...joined.filter(({ status }) => status === "verified").map(({ number, status, profession, ...provider }) => provider)],
    list: () => [...PROVIDERS, ...joined].map(summary),

    async signUp(body) {
      const name = text(body.name, 80);
      const number = text(body.number, 30);
      const bio = text(body.bio, 300);
      const price = Math.round(Number(body.price));
      const languages = chosen(body.languages, LANGUAGES);
      const topics = chosen(body.topics, TOPICS);
      const profession = Object.hasOwn(PROFESSIONS, body.profession) && PROFESSIONS[body.profession];
      const complete = name.length > 1 && /\d/.test(number) && profession && languages.length && topics.length && price >= 1 && price <= 500;
      if (!complete || DUTIES.some((duty) => body[duty] !== true)) {
        throw new UserError(400, "signup_incomplete", "Fill in every required field and confirm all three points.");
      }
      const account = {
        id: randomUUID(), joined: true, status: "checking", profession: body.profession, number,
        ...profession, name: [name, name], bio: [bio, bio], languages, topics, price, times: [9, 13, 16],
      };
      joined.push(account);
      await save();
      return summary(account);
    },

    // Stands in for the person who would look the number up in the official register.
    async verify(id) {
      const account = joined.find((other) => other.id === id);
      if (!account) throw new UserError(404, "not_found", "Not found.");
      account.status = "verified";
      await save();
      return summary(account);
    },
  };
}
