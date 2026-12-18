// The server sends English error texts. These are the ones only the page can know about.
export const EN = {
  errors: {
    mic_blocked: "Microphone access is blocked. Allow it in your browser and try again.",
    mic_missing: "No microphone is available. Connect one or play the sample call.",
    stopped: "Can’t reach the app. Check that the server is running and try again.",
  },
};
export const DE = {
  errors: {
    offline: "OpenAI ist nicht erreichbar. Prüfen Sie die Internetverbindung und versuchen Sie es erneut.",
    bad_key: "OpenAI hat den Schlüssel abgelehnt. Prüfen Sie OPENAI_API_KEY in der Datei .env und starten Sie die App neu.",
    rate_limit: "Das Nutzungslimit von OpenAI ist erreicht oder das Guthaben ist aufgebraucht.",
    model_access: "Dieser Schlüssel kann das gewählte Modell nicht verwenden. Prüfen Sie OPENAI_MODEL in der Datei .env.",
    ai_failed: "OpenAI konnte die Anfrage nicht abschließen. Bitte versuchen Sie es erneut.",
    refused: "Das Modell hat abgelehnt, Notizen zu schreiben. Sie können sie selbst verfassen.",
    incomplete: "Die Notizen sind unvollständig angekommen. Bitte versuchen Sie es erneut.",
    too_long: "Das ist für diese Demo zu lang.",
    bad_request: "Die Anfrage war ungültig.",
    no_key: "Es ist kein OpenAI-Schlüssel hinterlegt. Das Beispielgespräch funktioniert auch ohne Mikrofon.",
    not_found: "Nicht gefunden.",
    internal: "In der App ist ein Fehler aufgetreten.",
    no_consent: "Für KI-Notizen ist zuerst die Zustimmung der Patientin oder des Patienten nötig.",
    slot_taken: "Dieser Termin ist nicht mehr frei. Wählen Sie einen anderen.",
    wrong_state: "Diese Sitzung ist bereits einen Schritt weiter. Laden Sie die Seite neu.",
    mic_blocked: "Der Zugriff auf das Mikrofon ist blockiert. Erlauben Sie ihn im Browser und versuchen Sie es erneut.",
    mic_missing: "Kein Mikrofon verfügbar. Schließen Sie eines an oder spielen Sie das Beispielgespräch ab.",
    stopped: "Die App ist nicht erreichbar. Prüfen Sie, ob der Server läuft, und versuchen Sie es erneut.",
    signup_incomplete: "Füllen Sie alle Pflichtfelder aus und bestätigen Sie alle drei Punkte.",
    empty_summary: "Die Zusammenfassung ist leer. Fügen Sie mindestens eine Zeile hinzu.",
  },
};

async function request(path, body) {
  let response, data;
  try {
    response = await fetch(`/api/${path}`, body === undefined ? {} : {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    data = await response.json();
  } catch {
    throw Object.assign(new Error(EN.errors.stopped), { code: 'stopped' });
  }
  if (!response.ok) throw Object.assign(new Error(data.error), { code: data.code });
  return data;
}

const session = id => `sessions/${encodeURIComponent(id)}`;
export const api = {
  config: () => request('config'),
  providers: () => request('providers'),
  sessions: () => request('sessions'),
  book: ({ providerId, start }) => request('sessions', { providerId, start }),
  begin: (id, consent) => request(`${session(id)}/begin`, { consent }),
  sample: (id, locale) => request(`${session(id)}/sample`, { locale }),
  end: id => request(`${session(id)}/end`, {}),
  toggle: (id, index, checked) => request(`${session(id)}/tasks`, { index, checked }),
  provider: {
    accounts: () => request('provider/accounts'),
    signUp: body => request('provider/accounts', body),
    verify: id => request(`provider/accounts/${encodeURIComponent(id)}/verify`, {}),
    sessions: () => request('provider/sessions'),
    session: id => request(`provider/${session(id)}`),
    draft: id => request(`provider/${session(id)}/draft`, {}),
    approve: (id, sections) => request(`provider/${session(id)}/approve`, { sections }),
  },
};