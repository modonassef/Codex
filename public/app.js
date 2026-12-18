import { AR, EN } from "/i18n.js";

const SECTIONS = Object.keys(EN.sections);
const CLIENT_SECTIONS = Object.keys(EN.clientSections);
const $ = (id) => document.getElementById(id);
let t = EN;
let locale = "en";
let samples = [];
let draft = null;
let busy = false;
let asking = false;
let status = { text: () => t.write.idle };
let savedError = null;
let saved = [];
const summaryOpen = new Set();

// Builds elements with textContent only, so notes are never treated as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const button = (text, className, onclick) => el("button", { type: "button", textContent: text, className, onclick });
const formatNumber = (value) => value.toLocaleString(locale === "ar" ? "ar-EG" : "en");
const formatDate = (date) =>
  new Date(`${date}T12:00`).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

class AppError extends Error {
  constructor({ code, error }) {
    super(error);
    this.code = code;
  }
}
const errorText = (error) => (error.code === "stopped" ? t.stopped : (t.errors?.[error.code] ?? error.message));

async function api(path, options) {
  let res;
  try {
    res = await fetch(path, options);
  } catch {
    throw new AppError({ code: "stopped" });
  }
  const body = await res.json();
  if (!res.ok) throw new AppError(body);
  return body;
}
const send = (path, body) =>
  api(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

// Text is kept as a function, so it can be shown again in the other language.
function setStatus(text, isError = false) {
  status = { text, isError };
  renderStatus();
}
function renderStatus() {
  $("status").textContent = status.text();
  $("status").classList.toggle("error", Boolean(status.isError));
}

function ask(name, isDestructive = false) {
  // The close event arrives a moment after the click, so a second question must wait for it.
  if (asking) return Promise.resolve(false);
  asking = true;
  const dialog = $("confirm");
  for (const part of ["Title", "Text", "Yes", "No"]) $(`confirm-${part.toLowerCase()}`).textContent = t.confirm[name + part];
  dialog.returnValue = "no";
  dialog.showModal();
  $(isDestructive ? "confirm-no" : "confirm-yes").focus();
  return new Promise((done) => {
    dialog.addEventListener("close", () => {
      asking = false;
      done(dialog.returnValue === "yes");
    }, { once: true });
  });
}

function show(view) {
  for (const name of ["home", "write", "saved"]) $(name).hidden = name !== view;
  for (const link of document.querySelectorAll("#nav [data-view]")) {
    if (link.dataset.view === view) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  scrollTo(0, 0);
  if (view === "saved") loadSaved();
  if (draft) fitAll();
}

function setLocale(next) {
  locale = next;
  t = next === "ar" ? AR : EN;
  localStorage.setItem("locale", next);
  document.documentElement.lang = next;
  document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  document.title = t.name;
  const text = (path) => path.split(".").reduce((value, key) => value[key], t);
  for (const node of document.querySelectorAll("[data-t]")) node.textContent = text(node.dataset.t);
  for (const node of document.querySelectorAll("[data-hint]")) node.placeholder = text(node.dataset.hint);
  for (const node of document.querySelectorAll("[data-label]")) node.setAttribute("aria-label", text(node.dataset.label));
  $("language-switch").lang = next === "ar" ? "en" : "ar";
  renderSamples();
  renderStatus();
  renderSaved();
  if (draft) renderDraft();
}

// Source highlighting
function highlight(source) {
  if (!source) return $("source").replaceChildren(draft.notes);
  const mark = el("mark", {}, draft.notes.slice(source.start, source.end));
  $("source").replaceChildren(draft.notes.slice(0, source.start), mark, draft.notes.slice(source.end));
  mark.scrollIntoView({ block: "nearest" });
}
const sourceButton = (source) => button(t.write.showSource, "btn small-btn source-btn", () => highlight(source));

function showRough(editing) {
  $("notes").hidden = $("rough-actions").hidden = !editing;
  $("source").hidden = $("edit-rough").hidden = editing;
  $("language").disabled = !editing;
}

// Draft
const fit = (area) => {
  area.style.height = "auto";
  area.style.height = `${area.scrollHeight + 2}px`;
};
const fitAll = () => document.querySelectorAll(".line textarea").forEach(fit);

function renderLine(name, line) {
  const area = el("textarea", { value: line.text, rows: 1, dir: "auto" });
  area.setAttribute("aria-label", t.sections[name]);
  const origin = () => {
    if (line.byYou) return el("span", { className: "state", textContent: t.write.added });
    if (line.edited) return el("span", { className: "state", textContent: t.write.edited });
    if (line.source) return sourceButton(line.source);
    return el("span", { className: "missing", textContent: t.write.noSource });
  };
  let badge = origin();
  area.oninput = () => {
    line.text = area.value;
    fit(area);
    if (!line.edited && !line.byYou) {
      line.edited = true;
      const next = origin();
      badge.replaceWith(next);
      badge = next;
    }
    updateApprove();
  };
  const remove = button(t.write.remove, "btn small-btn", () => {
    draft.sections[name] = draft.sections[name].filter((other) => other !== line);
    renderSections();
  });
  return el("div", { className: "line" }, area, badge, remove);
}

function renderSections(focusSection) {
  $("sections").replaceChildren(...SECTIONS.map((name) => {
    const lines = draft.sections[name];
    const add = button(t.write.addLine, "btn small-btn", () => {
      lines.push({ text: "", byYou: true });
      renderSections(name);
    });
    add.setAttribute("aria-label", `${t.write.addLineTo} ${t.sections[name]}`);
    const heading = el("div", {}, el("h3", { textContent: t.sections[name] }));
    if (!CLIENT_SECTIONS.includes(name)) heading.append(el("span", { className: "badge warn", textContent: t.write.private }));
    const section = el("section", { className: "note-section" },
      el("div", { className: "title-row" }, heading, add),
      ...lines.map((line) => renderLine(name, line)));
    if (!lines.length) section.append(el("p", { className: "empty", textContent: t.write.empty }));
    section.dataset.name = name;
    return section;
  }));
  fitAll();
  if (focusSection) [...document.querySelectorAll(`[data-name="${focusSection}"] textarea`)].at(-1)?.focus();
  updateApprove();
}

function renderQuestions() {
  $("questions").hidden = !draft.questions.length;
  $("questions").replaceChildren(
    el("h3", { textContent: `${t.write.questionsTitle} (${formatNumber(draft.questions.length)})` }),
    ...draft.questions.map((question) => {
      const input = el("input", {
        value: question.answer ?? "", dir: "auto", autocomplete: "off",
        placeholder: `${t.write.addsTo} ${t.sections[question.section]}`,
        oninput: () => { question.answer = input.value; },
      });
      input.setAttribute("aria-label", question.question);
      const finish = () => {
        draft.questions = draft.questions.filter((other) => other !== question);
        renderQuestions();
        renderSections();
        (document.querySelector(".question input") ?? $("draft-title")).focus();
      };
      const row = el("form", { className: "row" }, input,
        el("button", { className: "btn small-btn", textContent: t.write.addAnswer }),
        button(t.write.skipQuestion, "btn small-btn", finish));
      if (question.source) row.append(sourceButton(question.source));
      row.onsubmit = (event) => {
        event.preventDefault();
        if (!input.value.trim()) return input.focus();
        draft.sections[question.section].push({ text: input.value.trim(), byYou: true });
        finish();
      };
      return el("div", { className: "question" }, el("p", { textContent: question.question, dir: "auto" }), row);
    }));
}

function renderSafety() {
  $("safety").hidden = !draft.safetyMentions.length;
  $("safety").replaceChildren(
    el("h3", { textContent: t.write.safetyTitle }),
    el("p", { textContent: t.write.safetyText }),
    el("ul", {}, ...draft.safetyMentions.map(({ text, source }) =>
      el("li", {}, el("q", { textContent: text, dir: "auto" }), " ", source ? sourceButton(source) : t.write.notFound))));
}

function renderDraft() {
  renderSafety();
  renderQuestions();
  renderSections();
}

function updateApprove() {
  const lines = Object.values(draft.sections).flat();
  const reason = draft.questions.length ? t.write.blockQuestions
    : lines.some((line) => !line.source && !line.byYou && !line.edited) ? t.write.blockSource
    : !lines.some((line) => line.text.trim()) ? t.write.blockEmpty
    : !$("client").value.trim() ? t.write.blockClient
    : !$("date").value ? t.write.blockDate
    : "";
  $("approve").disabled = busy || Boolean(reason);
  $("approve-hint").textContent = reason || t.write.ready;
}

async function organise() {
  if (busy) return;
  const notes = $("notes").value;
  if (!notes.trim()) {
    setStatus(() => t.write.needNotes, true);
    return $("notes").focus();
  }
  busy = true;
  $("organise").disabled = $("notes").readOnly = true;
  $("draft-body").hidden = $("draft-kind").hidden = true;
  setStatus(() => t.write.working);
  try {
    const result = await send("/api/draft", { notes, language: $("language").value });
    draft = { ...result, notes };
    busy = false;
    $("draft-kind").hidden = !result.prepared;
    setStatus(() => (result.enoughInformation ? "" : t.write.notEnough));
    showRough(false);
    highlight(null);
    $("draft-body").hidden = false;
    renderDraft();
    $("draft-title").focus({ preventScroll: matchMedia("(min-width: 901px)").matches });
  } catch (error) {
    setStatus(() => errorText(error), true);
  } finally {
    busy = false;
    $("organise").disabled = $("notes").readOnly = false;
  }
}

function closeDraft() {
  draft = null;
  $("draft-body").hidden = $("draft-kind").hidden = true;
  showRough(true);
}

async function approve() {
  if (busy || !(await ask("approve"))) return;
  busy = true;
  updateApprove();
  try {
    const sections = Object.fromEntries(SECTIONS.map((name) => [name, draft.sections[name].map((line) => line.text)]));
    await send("/api/notes", { client: $("client").value, date: $("date").value, sections });
    closeDraft();
    $("notes").value = $("client").value = $("search").value = "";
    setStatus(() => t.write.idle);
    show("saved");
  } catch (error) {
    setStatus(() => errorText(error), true);
    $("status").scrollIntoView({ block: "center" });
  } finally {
    busy = false;
    if (draft) updateApprove();
  }
}

// Examples
async function openSample(id) {
  const sample = samples.find((other) => other.id === id);
  if (!sample || busy) return;
  show("write");
  const typed = $("notes").value.trim();
  const isOwnWork = draft || (typed && !samples.some(({ text }) => text.trim() === typed));
  if (isOwnWork && !(await ask("replace"))) return;
  closeDraft();
  $("notes").value = sample.text;
  if (!$("client").value || $("client").value.startsWith("DEMO-")) $("client").value = `DEMO-${samples.indexOf(sample) + 1}`;
  organise();
}
function renderSamples() {
  $("samples").replaceChildren(...samples.map(({ id }) => button(t.samples[id], "btn small-btn", () => openSample(id))));
}

// Saved notes
async function loadSaved() {
  try {
    saved = await api("/api/notes");
    savedError = null;
  } catch (error) {
    savedError = error;
  }
  renderSaved();
}

async function removeNote(note) {
  if (!(await ask("delete", true))) return;
  try {
    await api(`/api/notes/${note.id}`, { method: "DELETE" });
    await loadSaved();
  } catch (error) {
    savedError = error;
    renderSaved();
  }
}

function renderSummaryFoot(note, filled) {
  const copy = button(t.saved.copy, "btn small-btn", async () => {
    const parts = filled.map((name) => [t.clientSections[name], ...note.sections[name].map((line) => `- ${line}`)].join("\n"));
    try {
      await navigator.clipboard.writeText([formatDate(note.date), ...parts].join("\n\n"));
      copy.textContent = t.saved.copied;
    } catch {
      copy.textContent = t.saved.copyFailed;
    }
  });
  copy.disabled = !filled.length;
  return el("div", { className: "summary-foot" }, el("span", { textContent: t.saved.summaryText }), copy);
}

function renderSavedNote(note) {
  const isSummary = summaryOpen.has(note.id);
  const titles = isSummary ? t.clientSections : t.sections;
  const filled = Object.keys(titles).filter((name) => note.sections[name]?.length);
  const tab = (text, summary) => {
    const node = button(text, "", () => {
      if (summary) summaryOpen.add(note.id);
      else summaryOpen.delete(note.id);
      renderSaved();
      document.querySelector(`[data-note="${note.id}"] [aria-pressed="true"]`)?.focus();
    });
    node.setAttribute("aria-pressed", String(isSummary === summary));
    return node;
  };
  const card = el("article", { className: "card saved-note" },
    el("div", { className: "title-row" },
      el("div", { className: "row" },
        el("h2", {}, el("bdi", { textContent: note.client }), ` · ${formatDate(note.date)}`),
        el("span", { className: "badge", textContent: t.saved.approved })),
      button(t.saved.remove, "btn small-btn", () => removeNote(note))),
    el("div", { className: "toggle" }, tab(t.saved.full, false), tab(t.saved.summary, true)),
    ...filled.flatMap((name) => [
      el("h4", { textContent: titles[name] }),
      el("ul", {}, ...note.sections[name].map((text) => el("li", { textContent: text, dir: "auto" }))),
    ]));
  card.dataset.note = note.id;
  if (isSummary && !filled.length) card.append(el("p", { className: "empty", textContent: t.saved.summaryEmpty }));
  if (isSummary) card.append(renderSummaryFoot(note, filled));
  return card;
}

function renderSaved() {
  const words = $("search").value.toLowerCase().split(/\s+/).filter(Boolean);
  const found = saved.filter((note) => {
    const text = [note.client, note.date, formatDate(note.date), ...Object.values(note.sections).flat()].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
  $("saved-count").textContent = saved.length ? `(${formatNumber(saved.length)})` : "";
  $("saved-status").textContent = savedError ? errorText(savedError) : !saved.length ? t.saved.none : !found.length ? t.saved.noMatch : "";
  $("saved-status").classList.toggle("error", Boolean(savedError));
  $("saved-list").replaceChildren(...found.map(renderSavedNote));
}

for (const link of document.querySelectorAll("[data-view]")) link.onclick = () => show(link.dataset.view);
$("language-switch").onclick = () => setLocale(locale === "ar" ? "en" : "ar");
$("home-example").onclick = () => openSample(locale === "ar" ? "arabic" : "unclear");
$("organise").onclick = organise;
$("approve").onclick = approve;
$("search").oninput = renderSaved;
$("client").oninput = $("date").oninput = () => draft && updateApprove();
$("edit-rough").onclick = async () => {
  if (!(await ask("redraft"))) return;
  closeDraft();
  setStatus(() => t.write.editAgain);
  $("notes").focus();
};
addEventListener("resize", () => draft && fitAll());
addEventListener("beforeunload", (event) => { if (draft || $("notes").value.trim()) event.preventDefault(); });

const now = new Date();
$("date").value = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
setLocale(localStorage.getItem("locale") === "ar" ? "ar" : "en");
show("home");
loadSaved();
try {
  const config = await api("/api/config");
  samples = config.samples;
  renderSamples();
  $("mode").hidden = config.ai;
} catch (error) {
  setStatus(() => errorText(error), true);
}
