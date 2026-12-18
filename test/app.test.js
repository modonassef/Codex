import assert from "node:assert/strict";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { checkDraft, findQuote, SECTIONS } from "../lib/draft.js";
import { preparedDraft, SAMPLE_CALLS, voiceClip } from "../lib/samples.js";
import { DE } from "../public/i18n.js";
import { createApp } from "../server.js";

const dir = await mkdtemp(join(tmpdir(), "sukoon-"));
const servers = [];
after(async () => {
  for (const server of servers) {
    server.closeAllConnections();
    server.close();
  }
  await rm(dir, { recursive: true, force: true });
});
async function start(server) {
  servers.push(server);
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return `http://127.0.0.1:${server.address().port}`;
}
let files = 0;
const startApp = async (options = {}) => start(await createApp({ dataFile: join(dir, `${files++}.json`), ...options }));
async function request(url, options) {
  const res = await fetch(url, options);
  return { status: res.status, body: await res.json() };
}
const post = (url, body = {}) => request(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const get = async (url) => (await request(url)).body;
async function until(check) {
  for (let i = 0; i < 200; i++) {
    const value = await check();
    if (value) return value;
    await new Promise((done) => setTimeout(done, 10));
  }
  assert.fail("timed out");
}

// Stands in for the OpenAI API, so tests need no key and cost nothing.
async function fakeOpenAI({ draft, heard = "", status = 200 }) {
  const calls = [];
  const url = await start(createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString("latin1");
    calls.push({ path: req.url, raw, body: req.headers["content-type"].startsWith("application/json") ? JSON.parse(Buffer.concat(chunks)) : null });
    res.writeHead(status, { "Content-Type": "application/json" });
    const completed = {
      id: "resp_1", object: "response", status: "completed",
      output: [{ type: "message", role: "assistant", content: [{ type: "output_text", text: JSON.stringify(draft), annotations: [] }] }],
    };
    res.end(JSON.stringify(status !== 200 ? { error: { message: "no" } } : req.url.includes("audio") ? { text: heard } : completed));
  }));
  return { calls, url };
}
const draftOf = (parts) => ({ complaints: [], client_said: [], medication: [], next_steps: [], questions: [], safety_mentions: [], ...parts });

async function book(url, providerId = "nour") {
  const provider = (await get(`${url}/api/providers`)).find(({ id }) => id === providerId);
  return (await post(`${url}/api/sessions`, { providerId, start: provider.slots[0] })).body;
}
async function joinCall(url, providerId) {
  const { id } = await book(url, providerId);
  assert.equal((await post(`${url}/api/sessions/${id}/begin`, { consent: true })).status, 200);
  return id;
}
const ready = (url, id) => until(async () => {
  const session = await get(`${url}/api/provider/sessions/${id}`);
  return !session.working && session;
});

test("findQuote ignores case, spacing and curly quotes, but rejects invented quotes and partial words", () => {
  const notes = "Hi.\nShe  said \u201cI\u2019m fine\u201d today";
  const { start: from, end } = findQuote(notes, `she said "I'm fine"`);
  assert.equal(notes.slice(from, end), "She  said \u201cI\u2019m fine\u201d");
  assert.equal(findQuote("Slept well", "slept badly"), null);
  assert.equal(findQuote("unhappy today", "happy"), null);
  assert.equal(findQuote("anything", null), null);
  assert.ok(findQuote("الشغل ضاغط عليه ومبينامش غير ٤ ساعات", "مبينامش غير ٤ ساعات"));
});

test("every provider line in the sample calls has a voice clip", async () => {
  const url = await startApp({ dataFile: join(dir, "voice.json") });
  for (const [type, locales] of Object.entries(SAMPLE_CALLS)) {
    for (const [locale, { lines }] of Object.entries(locales)) {
      for (const [index, { speaker }] of lines.entries()) {
        const reply = await fetch(url + voiceClip(type, locale, index));
        assert.equal(reply.status, speaker === "provider" ? 200 : 404);
        if (speaker === "provider") assert.equal(reply.headers.get("content-type"), "audio/mpeg");
        await reply.arrayBuffer();
      }
    }
  }
});

test("every prepared note in the sample calls quotes words from that call", () => {
  for (const type of ["therapist", "coach"]) {
    for (const locale of ["en", "de"]) {
      const call = SAMPLE_CALLS[type][locale];
      const { sections } = checkDraft(call.lines, preparedDraft(call, call.lines.length));
      for (const name of SECTIONS) for (const line of sections[name]) assert.ok(line.heard, `${type} ${locale}: ${line.text}`);
      assert.ok(sections.next_steps.length);
      assert.ok(sections.complaints.length);
      assert.equal(sections.medication.length > 0, type === "therapist");
    }
  }
});

test("a time can only be booked once, also at the same moment", async () => {
  const url = await startApp();
  const [provider] = await get(`${url}/api/providers`);
  const body = { providerId: provider.id, start: provider.slots[0] };
  const results = await Promise.all([post(`${url}/api/sessions`, body), post(`${url}/api/sessions`, body)]);
  assert.deepEqual(results.map(({ status }) => status).sort(), [200, 409]);
  assert.ok(!(await get(`${url}/api/providers`))[0].slots.includes(body.start));
  assert.equal((await post(`${url}/api/sessions`, { ...body, start: "2020-01-01T10:00:00.000Z" })).status, 409);
});

test("a call needs consent, and steps can't be skipped or repeated", async () => {
  const url = await startApp();
  const { id } = await book(url);
  assert.equal((await post(`${url}/api/sessions/${id}/begin`, {})).body.code, "no_consent");
  assert.equal((await post(`${url}/api/sessions/${id}/sample`, { locale: "en" })).body.code, "wrong_state");
  assert.equal((await post(`${url}/api/provider/sessions/${id}/approve`, { sections: { client_said: ["x"] } })).body.code, "wrong_state");
  await post(`${url}/api/sessions/${id}/begin`, { consent: true });
  assert.equal((await post(`${url}/api/sessions/${id}/begin`, { consent: true })).body.code, "wrong_state");
});

test("without a key, the sample call gives prepared notes that the patient only sees after approval", async () => {
  const url = await startApp();
  const id = await joinCall(url);
  let reply;
  do {
    reply = (await post(`${url}/api/sessions/${id}/sample`, { locale: "en" })).body;
    assert.deepEqual(Object.keys((await get(`${url}/api/sessions`))[0]).sort(), ["id", "providerId", "start", "startedAt", "status"]);
  } while (!reply.done);
  assert.equal((await post(`${url}/api/sessions/${id}/sample`, { locale: "en" })).body.line, null);
  assert.equal((await post(`${url}/api/sessions/${id}/end`)).body.status, "review");

  const draft = await ready(url, id);
  assert.equal(draft.prepared, true);
  assert.equal(draft.notes.sections.medication.length, 2);
  assert.equal(draft.notes.questions.length, 1);
  assert.ok(!JSON.stringify(await get(`${url}/api/sessions`)).includes("sertraline"), "the patient must not get the draft");

  const approve = `${url}/api/provider/sessions/${id}/approve`;
  assert.equal((await post(approve, { sections: { client_said: ["  "] } })).body.code, "empty_summary");
  const sections = { client_said: ["You slept better on Sunday. "], medication: [], next_steps: ["Write down one worry.", "Breathe."], secret: ["x"] };
  assert.equal((await post(approve, { sections })).status, 200);
  assert.equal((await post(approve, { sections })).body.code, "wrong_state");

  await post(`${url}/api/sessions/${id}/tasks`, { index: 1, checked: true });
  assert.equal((await post(`${url}/api/sessions/${id}/tasks`, { index: 9, checked: true })).status, 400);
  const [session] = await get(`${url}/api/sessions`);
  assert.deepEqual(session.summary, { complaints: [], client_said: ["You slept better on Sunday."], medication: [], next_steps: ["Write down one worry.", "Breathe."] });
  assert.deepEqual(session.completed, [1]);
  assert.ok(!("transcript" in session) && !("notes" in session));
});

test("with a key, audio is transcribed and invented quotes are flagged", async () => {
  const api = await fakeOpenAI({
    heard: "I take sertraline in the morning.",
    draft: draftOf({
      medication: [{ text: "You take sertraline in the morning.", quote: "sertraline in the morning" }, { text: "You take 50 mg.", quote: "50 milligrams" }],
      safety_mentions: ["not in the call"],
    }),
  });
  const url = await startApp({ apiKey: "test", baseURL: api.url });
  const id = await joinCall(url);
  const audio = (type) => request(`${url}/api/sessions/${id}/audio`, { method: "POST", headers: { "Content-Type": type }, body: "sound" });
  assert.deepEqual((await audio("audio/webm")).body, { text: "I take sertraline in the morning." });
  assert.equal((await audio("text/plain")).status, 415);
  const { notes, prepared, transcript } = await ready(url, id);
  assert.equal(prepared, false);
  assert.equal(transcript.length, 1);
  assert.deepEqual(notes.sections.medication.map(({ heard }) => heard), ["sertraline in the morning", null]);
  assert.deepEqual(notes.safety, ["not in the call"]);

  const [sound, written] = api.calls;
  assert.equal(sound.path, "/audio/transcriptions");
  assert.match(sound.raw, /gpt-transcribe/);
  assert.equal(written.body.model, "gpt-6.2-sol");
  assert.equal(written.body.store, false);
  assert.equal(written.body.text.format.strict, true);
  assert.equal(written.body.input, "I take sertraline in the morning.");
});

test("AI problems are shown, and the provider can still write and approve a note", async () => {
  const api = await fakeOpenAI({ status: 401 });
  const url = await startApp({ apiKey: "test", baseURL: api.url });
  const id = await joinCall(url, "sami");
  await post(`${url}/api/sessions/${id}/sample`, { locale: "de" });
  const session = await ready(url, id);
  assert.equal(session.problem.code, "bad_key");
  assert.equal(session.notes, null);
  await post(`${url}/api/sessions/${id}/end`);
  await ready(url, id);
  assert.equal((await post(`${url}/api/provider/sessions/${id}/approve`, { sections: { client_said: ["Written by hand."] } })).status, 200);
});

test("a new provider can only be booked once their entry is confirmed", async () => {
  const dataFile = join(dir, "signup.json");
  const url = await startApp({ dataFile });
  const form = {
    name: "Mag. Test Person", profession: "counsellor", number: "12345678", price: "80", languages: ["de", "xx"], topics: ["work"],
    entry: true, confidential: true, insured: true, status: "verified",
  };
  for (const missing of [{ name: " " }, { number: "none" }, { profession: "constructor" }, { languages: [] }, { price: "free" }, { price: 0 }, { topics: "work" }, { insured: false }]) {
    assert.equal((await post(`${url}/api/provider/accounts`, { ...form, ...missing })).body.code, "signup_incomplete", JSON.stringify(missing));
  }
  const { body: account } = await post(`${url}/api/provider/accounts`, form);
  assert.equal(account.status, "checking");
  const visible = async (base) => (await get(`${base}/api/providers`)).find(({ id }) => id === account.id);
  assert.equal(await visible(url), undefined);
  assert.equal((await post(`${url}/api/sessions`, { providerId: account.id, start: "x" })).status, 404);

  assert.equal((await post(`${url}/api/provider/accounts/${account.id}/verify`)).body.status, "verified");
  const provider = await visible(url);
  assert.equal(provider.type, "coach");
  assert.deepEqual(provider.languages, ["de"]);
  assert.ok(!("number" in provider), "the register number stays private");
  assert.equal((await post(`${url}/api/sessions`, { providerId: account.id, start: provider.slots[0] })).status, 200);
  assert.ok(await visible(await startApp({ dataFile })), "still there after a restart");
});

test("sessions survive a restart", async () => {
  const dataFile = join(dir, "restart.json");
  const first = await startApp({ dataFile });
  const { id } = await book(first);
  const second = await startApp({ dataFile });
  assert.equal((await get(`${second}/api/sessions`))[0].id, id);
});

test("unknown addresses and other websites are refused", async () => {
  const url = await startApp();
  for (const path of ["/api/nothing", "/api/provider", "/api/provider/sessions/x/y/z", "/api/sessions/x/end/y", "/../.env", "/.env", "/data/sessions.json"]) {
    assert.equal((await fetch(url + path)).status, 404, path);
  }
  const form = await fetch(`${url}/api/sessions`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: "{}" });
  assert.equal(form.status, 415);
});

test("every server error has a German text", async () => {
  const lib = new URL("../lib/", import.meta.url);
  const sources = [new URL("../server.js", import.meta.url), ...(await readdir(lib)).map((name) => new URL(name, lib))];
  for (const source of sources) {
    for (const [, code] of (await readFile(source, "utf8")).matchAll(/new UserError\(\d+, "(\w+)"/g)) assert.ok(DE.errors[code], code);
  }
  for (const code of ["internal", "stopped", "mic_blocked", "mic_missing"]) assert.ok(DE.errors[code], code);
});
