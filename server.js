import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import OpenAI from "openai";
import { attachSources, DRAFT_SCHEMA, instructions, isLanguage, SECTIONS } from "./lib/draft.js";
import { SAMPLES } from "./lib/samples.js";
import { createStore } from "./lib/store.js";

const MAX_NOTES = 20_000;
const FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/i18n.js": ["i18n.js", "text/javascript; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
  "/icon.svg": ["icon.svg", "image/svg+xml"],
  ...Object.fromEntries(
    ["arabic-400", "arabic-600", "latin-400", "latin-600"].map((font) => [`/fonts/plex-${font}.woff2`, [`fonts/plex-${font}.woff2`, "font/woff2"]]),
  ),
};

class UserError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function readJson(req) {
  if (!req.headers["content-type"]?.startsWith("application/json")) throw new UserError(415, "bad_request", "Send JSON.");
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 200_000) throw new UserError(413, "too_long", "That note is too long.");
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (body && typeof body === "object") return body;
  } catch {}
  throw new UserError(400, "bad_request", "The request wasn't valid.");
}

function explainApiError(error) {
  if (error instanceof UserError) return error;
  if (error instanceof OpenAI.APIConnectionError) return new UserError(502, "offline", "Couldn't reach OpenAI. Check the internet connection and try again.");
  if (error.status === 401) return new UserError(502, "bad_key", "OpenAI rejected the API key. Check OPENAI_API_KEY in .env and restart the app.");
  if (error.status === 429) return new UserError(502, "rate_limit", "OpenAI's rate limit was reached or the account has no credits left.");
  if (error.status === 403 || error.status === 404) return new UserError(502, "model_access", "This API key can't use the selected model. Check OPENAI_MODEL in .env.");
  return new UserError(502, "ai_failed", "OpenAI couldn't create the draft. Your notes are still here, so you can try again.");
}

async function askModel(openai, model, notes, language) {
  let response;
  try {
    response = await openai.responses.create({
      model,
      store: false,
      instructions: instructions(language),
      input: notes,
      max_output_tokens: 10_000,
      text: { format: { type: "json_schema", name: "session_note", strict: true, schema: DRAFT_SCHEMA } },
    });
  } catch (error) {
    console.error(`OpenAI request failed: ${error.status ?? error.name}`);
    throw explainApiError(error);
  }
  const refused = response.output?.some((part) => part.content?.some((content) => content.type === "refusal"));
  if (refused) throw new UserError(502, "refused", "The model declined to organise these notes. Nothing was drafted.");
  try {
    if (response.status === "completed") return JSON.parse(response.output_text);
  } catch {}
  throw new UserError(502, "incomplete", "The draft came back incomplete. Your notes are still here, so you can try again.");
}

function checkNote(body) {
  const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
  const client = text(body.client, 80);
  const date = text(body.date, 10);
  if (!client) throw new UserError(400, "no_client", "Add a client code first.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new UserError(400, "no_date", "Choose the session date.");
  const sections = {};
  for (const name of SECTIONS) {
    const lines = Array.isArray(body.sections?.[name]) ? body.sections[name] : [];
    sections[name] = lines.slice(0, 100).map((line) => text(line, 4000)).filter(Boolean);
  }
  if (!SECTIONS.some((name) => sections[name].length)) throw new UserError(400, "empty_note", "The note is empty.");
  return { id: randomUUID(), client, date, sections, approvedAt: new Date().toISOString() };
}

export function createApp({ apiKey, baseURL, model = "gpt-6.2-sol", dataFile }) {
  const openai = apiKey ? new OpenAI({ apiKey, baseURL, timeout: 60_000, maxRetries: 1 }) : null;
  const store = createStore(dataFile);

  async function route(req, path) {
    if (req.method === "GET" && path === "/api/config") {
      return { ai: Boolean(openai), model, samples: SAMPLES.map(({ id, text }) => ({ id, text })) };
    }
    if (req.method === "POST" && path === "/api/draft") {
      const { notes, language = "same" } = await readJson(req);
      if (typeof notes !== "string" || !notes.trim()) throw new UserError(400, "empty_note", "Write some notes first.");
      if (notes.length > MAX_NOTES) throw new UserError(413, "too_long", "Those notes are too long. Keep them under 20,000 characters.");
      if (!isLanguage(language)) throw new UserError(400, "bad_request", "Choose a language from the list.");
      if (openai) return { ...attachSources(notes, await askModel(openai, model, notes, language)), prepared: false };
      const sample = SAMPLES.find(({ text }) => text.trim() === notes.trim());
      if (!sample) throw new UserError(503, "no_key", "No OpenAI API key is set, so only the unchanged examples work. Add OPENAI_API_KEY to .env and restart.");
      return { ...attachSources(notes, sample.draft), prepared: true };
    }
    if (req.method === "GET" && path === "/api/notes") return store.list();
    if (req.method === "POST" && path === "/api/notes") {
      const note = checkNote(await readJson(req));
      await store.add(note);
      return note;
    }
    if (req.method === "DELETE" && path.startsWith("/api/notes/")) {
      await store.remove(path.slice("/api/notes/".length));
      return { ok: true };
    }
    throw new UserError(404, "not_found", "Not found.");
  }

  return createServer(async (req, res) => {
    const headers = {
      "Content-Security-Policy": "default-src 'self'; frame-ancestors 'self'",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Cache-Control": "no-store",
    };
    const send = (status, body, type = "application/json; charset=utf-8") => {
      res.writeHead(status, { ...headers, "Content-Type": type });
      res.end(body);
    };
    try {
      // Only answer to local addresses, so other websites can't reach the notes through DNS tricks.
      if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? "")) throw new UserError(403, "not_found", "Open this app on localhost.");
      const path = new URL(req.url, "http://localhost").pathname;
      if (req.method === "GET" && FILES[path]) {
        const [name, type] = FILES[path];
        return send(200, await readFile(new URL(`./public/${name}`, import.meta.url)), type);
      }
      send(200, JSON.stringify(await route(req, path)));
    } catch (error) {
      if (!(error instanceof UserError)) console.error(error);
      const known = error instanceof UserError;
      send(known ? error.status : 500, JSON.stringify({ code: known ? error.code : "internal", error: known ? error.message : "Something went wrong in the app." }));
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4173;
  const app = createApp({
    apiKey: process.env.OPENAI_API_KEY?.trim(),
    model: process.env.OPENAI_MODEL?.trim() || undefined,
    dataFile: fileURLToPath(new URL("./data/notes.json", import.meta.url)),
  });
  app.listen(port, "127.0.0.1", () => console.log(`Therapist Notes: http://localhost:${port}`));
}
