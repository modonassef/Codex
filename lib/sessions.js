import { randomUUID } from "node:crypto";
import OpenAI, { toFile } from "openai";
import { checkDraft, DRAFT_SCHEMA, instructions, SECTIONS, transcriptText } from "./draft.js";
import { explainApiError, UserError } from "./errors.js";
import { freeSlots } from "./providers.js";
import { preparedDraft, SAMPLE_CALLS, voiceClip } from "./samples.js";
import { openStore } from "./store.js";

const MAX_TRANSCRIPT = 100_000;
const AUDIO = { "audio/webm": "webm", "audio/mp4": "mp4", "audio/ogg": "ogg", "audio/wav": "wav" };
const wrongState = () => new UserError(409, "wrong_state", "This session has moved on. Reload the page to see where it is now.");

export async function openSessions({ apiKey, baseURL, model, transcribeModel, dataFile, accounts }) {
  const providerOf = (session) => accounts.providers().find(({ id }) => id === session.providerId);
  const openai = apiKey ? new OpenAI({ apiKey, baseURL, timeout: 60_000, maxRetries: 1 }) : null;
  const { sessions, save } = await openStore(dataFile);
  const writing = new Map();

  const find = (id, ...states) => {
    const session = sessions.find((other) => other.id === id);
    if (!session) throw new UserError(404, "not_found", "Not found.");
    if (states.length && !states.includes(session.status)) throw wrongState();
    return session;
  };

  // What the patient may see. A draft or transcript must never be added here.
  function forPatient({ id, providerId, start, status, startedAt, approvedAt, summary, completed }) {
    const session = { id, providerId, start, status, startedAt };
    return status === "approved" ? { ...session, approvedAt, summary, completed } : session;
  }
  const forProvider = (session) => ({
    ...forPatient(session),
    transcript: session.transcript,
    notes: session.notes,
    problem: session.problem,
    prepared: session.prepared,
    working: writing.has(session.id),
  });

  async function askModel(session, transcript) {
    const sample = session.sample && SAMPLE_CALLS[providerOf(session).type][session.sample.locale];
    if (!openai) return preparedDraft(sample, session.sample.next);
    const response = await openai.responses.create({
      model,
      store: false,
      instructions: instructions(providerOf(session).type),
      input: transcriptText(transcript),
      max_output_tokens: 10_000,
      text: { format: { type: "json_schema", name: "session_notes", strict: true, schema: DRAFT_SCHEMA } },
    });
    if (response.output?.some((part) => part.content?.some(({ type }) => type === "refusal"))) {
      throw new UserError(502, "refused", "The model declined to write notes for this call. You can write them yourself.");
    }
    try {
      if (response.status === "completed") return JSON.parse(response.output_text);
    } catch {}
    throw new UserError(502, "incomplete", "The notes came back incomplete. Please try again.");
  }

  // Writes notes until they cover the whole transcript. Only one run per session at a time.
  function writeNotes(session) {
    if (writing.has(session.id)) return writing.get(session.id);
    const run = (async () => {
      let covered = -1;
      while (session.transcript.length > covered && session.status !== "approved") {
        covered = session.transcript.length;
        const transcript = session.transcript.slice();
        if (!transcript.length) break;
        try {
          const notes = checkDraft(transcript, await askModel(session, transcript));
          if (session.status === "approved") break;
          Object.assign(session, { notes, problem: null, prepared: !openai, notesCover: covered });
        } catch (error) {
          const { code, message } = explainApiError(error);
          console.error(`Notes failed: ${code}`);
          session.problem = { code, error: message };
          break;
        }
      }
    })().finally(async () => {
      writing.delete(session.id);
      await save().catch((error) => console.error("Couldn't save:", error.code));
    });
    writing.set(session.id, run);
    return run;
  }

  async function addLine(session, speaker, text) {
    if (transcriptText(session.transcript).length + text.length > MAX_TRANSCRIPT) throw new UserError(413, "too_long", "This call is too long for the demo.");
    session.transcript.push({ speaker, text });
    await save();
    writeNotes(session);
  }

  // Sessions saved before a section was added.
  for (const { notes, summary } of sessions) {
    for (const name of SECTIONS) {
      if (notes) notes.sections[name] ??= [];
      if (summary) summary[name] ??= [];
    }
  }
  // Finish notes that were interrupted by a restart.
  for (const session of sessions) {
    if (session.status === "review" && session.notesCover < session.transcript.length) writeNotes(session);
  }

  return {
    ai: Boolean(openai),
    providers: () => accounts.providers().map(({ times, ...provider }) => ({ ...provider, slots: freeSlots({ ...provider, times }, sessions) })),
    patientList: () => sessions.map(forPatient),
    providerList: () => sessions.map(forProvider),
    providerSession: (id) => forProvider(find(id)),

    async book({ providerId, start }) {
      const provider = accounts.providers().find(({ id }) => id === providerId);
      if (!provider) throw new UserError(404, "not_found", "Not found.");
      if (!freeSlots(provider, sessions).includes(start)) throw new UserError(409, "slot_taken", "That time is no longer free. Choose another one.");
      const session = {
        id: randomUUID(), providerId, start, status: "booked", startedAt: null,
        transcript: [], notes: null, notesCover: 0, problem: null, prepared: false, sample: null,
      };
      sessions.unshift(session);
      await save();
      return forPatient(session);
    },

    async begin(id, { consent }) {
      const session = find(id, "booked");
      if (consent !== true) throw new UserError(400, "no_consent", "AI notes need the patient's permission first.");
      Object.assign(session, { status: "live", startedAt: new Date().toISOString() });
      await save();
      return forPatient(session);
    },

    async hear(id, type, audio) {
      find(id, "live");
      if (!openai) throw new UserError(503, "no_key", "No OpenAI key is set, so the microphone can't be used. The sample call still works.");
      const extension = AUDIO[type];
      if (!extension || !audio.length) throw new UserError(415, "bad_request", "The request wasn't valid.");
      let text;
      try {
        const file = await toFile(audio, `call.${extension}`, { type });
        text = (await openai.audio.transcriptions.create({ file, model: transcribeModel, response_format: "json" })).text.trim();
      } catch (error) {
        console.error(`Transcription failed: ${error.status ?? error.name}`);
        throw explainApiError(error);
      }
      // The call may have ended while the last words were being transcribed.
      const session = find(id, "live", "review");
      if (/[\p{L}\p{N}]/u.test(text)) await addLine(session, null, text);
      return { text };
    },

    async playSample(id, { locale }) {
      const session = find(id, "live");
      if (locale !== "en" && locale !== "de") throw new UserError(400, "bad_request", "The request wasn't valid.");
      session.sample ??= { locale, next: 0 };
      const { type } = providerOf(session);
      const { lines } = SAMPLE_CALLS[type][session.sample.locale];
      const line = lines[session.sample.next];
      if (!line) return { line: null, done: true };
      const voice = line.speaker === "provider" ? voiceClip(type, session.sample.locale, session.sample.next) : null;
      session.sample.next++;
      await addLine(session, line.speaker, line.text);
      return { line: { speaker: line.speaker, text: line.text, voice }, done: session.sample.next === lines.length };
    },

    async end(id) {
      const session = find(id, "live");
      session.status = "review";
      await save();
      if (session.notesCover < session.transcript.length) writeNotes(session);
      return forPatient(session);
    },

    async redraft(id) {
      const session = find(id, "live", "review");
      writeNotes(session);
      return forProvider(session);
    },

    async approve(id, { sections }) {
      const session = find(id, "review");
      if (writing.has(id)) throw wrongState();
      const summary = Object.fromEntries(SECTIONS.map((name) => {
        const lines = Array.isArray(sections?.[name]) ? sections[name] : [];
        return [name, lines.slice(0, 50).map((line) => (typeof line === "string" ? line.trim().slice(0, 1500) : "")).filter(Boolean)];
      }));
      if (!Object.values(summary).some(({ length }) => length)) throw new UserError(400, "empty_summary", "The summary is empty. Add at least one line.");
      Object.assign(session, { status: "approved", approvedAt: new Date().toISOString(), summary, completed: [] });
      await save();
      return forProvider(session);
    },

    async tick(id, { index, checked }) {
      const session = find(id, "approved");
      if (!Number.isInteger(index) || !session.summary.next_steps[index] || typeof checked !== "boolean") throw new UserError(400, "bad_request", "The request wasn't valid.");
      session.completed = session.completed.filter((other) => other !== index);
      if (checked) session.completed.push(index);
      await save();
      return forPatient(session);
    },
  };
}
