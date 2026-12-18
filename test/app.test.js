import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { attachSources, findQuote, SECTIONS } from "../lib/draft.js";
import { SAMPLES } from "../lib/samples.js";
import { createApp } from "../server.js";
import { AR, EN } from "../public/i18n.js";
import { readFile } from "node:fs/promises";

const dir = await mkdtemp(join(tmpdir(), "therapist-notes-"));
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
async function post(url, body) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { status: res.status, body: await res.json() };
}
// Stands in for the OpenAI API, so tests need no key and cost nothing.
async function fakeOpenAI(reply) {
  const calls = [];
  const url = await start(createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    calls.push({ path: req.url, body: JSON.parse(raw) });
    const { status = 200, json } = reply;
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(json));
  }));
  return { calls, url };
}
const completed = (text) => ({
  id: "resp_1", object: "response", status: "completed",
  output: [{ type: "message", role: "assistant", content: [{ type: "output_text", text, annotations: [] }] }],
});

test("findQuote ignores case, spacing and curly quotes, and returns the original position", () => {
  const notes = "Hi.\nShe  said \u201cI\u2019m fine\u201d today";
  const { start: from, end } = findQuote(notes, `she said "I'm fine"`);
  assert.equal(notes.slice(from, end), "She  said \u201cI\u2019m fine\u201d");
});

test("findQuote rejects invented quotes and partial words", () => {
  assert.equal(findQuote("Slept well", "slept badly"), null);
  assert.equal(findQuote("unhappy today", "happy"), null);
  assert.equal(findQuote("unhappy, then happy", "happy").start, 14);
  assert.equal(findQuote("anything", ""), null);
  assert.equal(findQuote("anything", null), null);
});

test("every quote in the prepared examples exists in its notes", () => {
  for (const { id, text, draft } of SAMPLES) {
    const result = attachSources(text, draft);
    for (const name of SECTIONS) for (const line of result.sections[name]) assert.ok(line.source, `${id}: ${line.text}`);
    for (const mention of result.safetyMentions) assert.ok(mention.source, `${id}: ${mention.text}`);
    draft.questions.forEach(({ quote }, i) => assert.equal(Boolean(result.questions[i].source), quote !== null));
  }
});

test("without a key, examples work, other notes explain why not", async () => {
  const url = await start(createApp({ dataFile: join(dir, "a.json") }));
  const sample = await post(`${url}/api/draft`, { notes: SAMPLES[1].text });
  assert.equal(sample.status, 200);
  assert.equal(sample.body.prepared, true);
  assert.equal(sample.body.questions.length, 5);
  const other = await post(`${url}/api/draft`, { notes: "Client felt better." });
  assert.equal(other.status, 503);
  assert.equal(other.body.code, "no_key");
  assert.match(other.body.error, /OPENAI_API_KEY/);
});

test("with a key, calls the Responses API and flags quotes the model made up", async () => {
  const draft = {
    enough_information: true,
    client_said: [{ text: "Felt better.", quote: "felt better" }, { text: "Has depression.", quote: "diagnosed with depression" }],
    observations: [], assessment: [], medication: [], next_steps: [], questions: [], safety_mentions: [],
  };
  const api = await fakeOpenAI({ json: completed(JSON.stringify(draft)) });
  const url = await start(createApp({ apiKey: "test", baseURL: api.url, dataFile: join(dir, "b.json") }));
  const { status, body } = await post(`${url}/api/draft`, { notes: "Client felt better.", language: "de", client: "SECRET" });
  assert.equal(status, 200);
  assert.ok(body.sections.client_said[0].source);
  assert.equal(body.sections.client_said[1].source, null);
  const [call] = api.calls;
  assert.equal(call.path, "/responses");
  assert.equal(call.body.model, "gpt-6.2-sol");
  assert.equal(call.body.store, false);
  assert.equal(call.body.text.format.strict, true);
  assert.match(call.body.instructions, /German/);
  assert.ok(!JSON.stringify(call.body).includes("SECRET"), "the client code must stay local");
});

test("API problems become clear messages", async () => {
  const cases = [
    [{ status: 401, json: { error: { message: "bad key" } } }, /rejected the API key/],
    [{ json: completed("{not json") }, /incomplete/],
    [{ json: { ...completed("{}"), status: "incomplete" } }, /incomplete/],
    [{ json: { ...completed("{}"), output: [{ type: "message", content: [{ type: "refusal", refusal: "no" }] }] } }, /declined/],
  ];
  await Promise.all(cases.map(async ([reply, expected], i) => {
    const api = await fakeOpenAI(reply);
    const url = await start(createApp({ apiKey: "test", baseURL: api.url, dataFile: join(dir, `c${i}.json`) }));
    const { status, body } = await post(`${url}/api/draft`, { notes: "Client felt better." });
    assert.equal(status, 502);
    assert.match(body.error, expected);
  }));
});

test("notes can be saved, listed and deleted, also at the same time", async () => {
  const url = await start(createApp({ dataFile: join(dir, "d.json") }));
  const note = (client) => ({ client, date: "2026-12-18", sections: { client_said: ["Felt better.", "  "] } });
  const saved = await Promise.all(["A", "B", "C"].map((client) => post(`${url}/api/notes`, note(client))));
  const list = async () => (await fetch(`${url}/api/notes`)).json();
  assert.deepEqual((await list()).map((n) => n.client).sort(), ["A", "B", "C"]);
  assert.deepEqual(saved[0].body.sections.client_said, ["Felt better."]);
  await fetch(`${url}/api/notes/${saved[0].body.id}`, { method: "DELETE" });
  assert.equal((await list()).length, 2);
  assert.equal((await post(`${url}/api/notes`, { ...note("A"), sections: {} })).status, 400);
  assert.equal((await post(`${url}/api/notes`, note(" "))).status, 400);
});

test("requests that don't send JSON are refused", async () => {
  const url = await start(createApp({ dataFile: join(dir, "e.json") }));
  const res = await fetch(`${url}/api/notes`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: "{}" });
  assert.equal(res.status, 415);
});

test("English and Arabic have the same texts, and every server error is translated", async () => {
  const keys = (object, prefix = "") =>
    Object.entries(object).flatMap(([key, value]) => (typeof value === "object" ? keys(value, `${prefix}${key}.`) : `${prefix}${key}`)).sort();
  const { errors, ...arabic } = AR;
  assert.deepEqual(keys(arabic), keys(EN));
  for (const name of SECTIONS) assert.ok(EN.sections[name], name);
  for (const { id } of SAMPLES) assert.ok(EN.samples[id]);
  const server = await readFile(new URL("../server.js", import.meta.url), "utf8");
  for (const [, code] of server.matchAll(/new UserError\(\d+, "(\w+)"/g)) assert.ok(errors[code], code);
  assert.ok(errors.internal);
});
