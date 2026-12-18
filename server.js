import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { openAccounts } from "./lib/accounts.js";
import { UserError } from "./lib/errors.js";
import { SAMPLE_CALLS, voiceClip } from "./lib/samples.js";
import { openSessions } from "./lib/sessions.js";

const MAX_JSON = 200_000;
const MAX_AUDIO = 5_000_000;
const FILES = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/i18n.js": ["i18n.js", "text/javascript; charset=utf-8"],
  "/recorder.js": ["recorder.js", "text/javascript; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
  "/icon.svg": ["icon.svg", "image/svg+xml"],
  ...Object.fromEntries(
    ["arabic-400", "arabic-600", "latin-400", "latin-600"].map((font) => [`/fonts/plex-${font}.woff2`, [`fonts/plex-${font}.woff2`, "font/woff2"]]),
  ),
  ...Object.fromEntries(Object.entries(SAMPLE_CALLS).flatMap(([type, locales]) => Object.entries(locales).flatMap(([locale, { lines }]) =>
    lines.flatMap(({ speaker }, index) => {
      const path = voiceClip(type, locale, index);
      return speaker === "provider" ? [[path, [path.slice(1), "audio/mpeg"]]] : [];
    })))),
};

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new UserError(413, "too_long", "That is too long.");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readJson(req) {
  if (!req.headers["content-type"]?.startsWith("application/json")) throw new UserError(415, "bad_request", "The request wasn't valid.");
  const raw = await readBody(req, MAX_JSON);
  try {
    const body = JSON.parse(raw.toString("utf8"));
    if (body && typeof body === "object") return body;
  } catch {}
  throw new UserError(400, "bad_request", "The request wasn't valid.");
}

export async function createApp({ apiKey, baseURL, model = "gpt-6.2-sol", transcribeModel = "gpt-transcribe", dataFile }) {
  const accounts = await openAccounts(join(dirname(dataFile), `providers-${basename(dataFile)}`));
  const sessions = await openSessions({ apiKey, baseURL, model, transcribeModel, dataFile, accounts });

  async function route(req, path) {
    const [, api, ...parts] = path.split("/");
    const area = parts[0] === "provider" ? parts.shift() : "patient";
    const [what, id, action] = parts;
    const name = `${req.method} ${area} ${what}${id ? "/:id" : ""}${action ? `/${action}` : ""}`;
    if (api !== "api" || parts.length > 3) throw new UserError(404, "not_found", "Not found.");
    switch (name) {
      case "GET patient config": return { ai: sessions.ai };
      case "GET patient providers": return sessions.providers();
      case "GET patient sessions": return sessions.patientList();
      case "POST patient sessions": return sessions.book(await readJson(req));
      case "POST patient sessions/:id/begin": return sessions.begin(id, await readJson(req));
      case "POST patient sessions/:id/sample": return sessions.playSample(id, await readJson(req));
      case "POST patient sessions/:id/tasks": return sessions.tick(id, await readJson(req));
      case "POST patient sessions/:id/end":
        await readJson(req);
        return sessions.end(id);
      case "POST patient sessions/:id/audio": {
        const type = req.headers["content-type"]?.split(";")[0] ?? "";
        // Only audio types: a plain form from another website must not get in here.
        if (!type.startsWith("audio/")) throw new UserError(415, "bad_request", "The request wasn't valid.");
        return sessions.hear(id, type, await readBody(req, MAX_AUDIO));
      }
      case "GET provider accounts": return accounts.list();
      case "POST provider accounts": return accounts.signUp(await readJson(req));
      case "POST provider accounts/:id/verify":
        await readJson(req);
        return accounts.verify(id);
      case "GET provider sessions": return sessions.providerList();
      case "GET provider sessions/:id": return sessions.providerSession(id);
      case "POST provider sessions/:id/approve": return sessions.approve(id, await readJson(req));
      case "POST provider sessions/:id/draft":
        await readJson(req);
        return sessions.redraft(id);
      default: throw new UserError(404, "not_found", "Not found.");
    }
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
      const known = error instanceof UserError;
      if (!known) console.error(error);
      send(known ? error.status : 500, JSON.stringify({ code: known ? error.code : "internal", error: known ? error.message : "Something went wrong in the app." }));
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4173;
  const app = await createApp({
    apiKey: process.env.OPENAI_API_KEY?.trim(),
    model: process.env.OPENAI_MODEL?.trim() || undefined,
    transcribeModel: process.env.OPENAI_TRANSCRIBE_MODEL?.trim() || undefined,
    dataFile: fileURLToPath(new URL("./data/sessions.json", import.meta.url)),
  });
  app.listen(port, "127.0.0.1", () => console.log(`Sukoon: http://localhost:${port}`));
}
