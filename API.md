# API

The server runs on `http://localhost:4173` and serves `public/`. All bodies are JSON unless noted.
Errors are `{ "code": "...", "error": "English text" }` with a 4xx or 5xx status. German texts per code are in `DE.errors` in `public/i18n.js`.

There are no accounts in this demo. The patient routes never return a draft, transcript or note that the provider has not approved.

## Shared

### `GET /api/config`
`{ "ai": true }`. `ai: false` means no OpenAI key: only the sample call works, with prepared notes, and the microphone does not.

### `GET /api/providers`
```json
[{ "id": "nour", "type": "therapist", "languages": ["de", "en"], "topics": ["anxiety"],
   "name": ["en", "de"], "title": ["en", "de"], "bio": ["en", "de"],
   "slots": ["2026-12-19T09:00:00.000Z"] }]
```
`slots` are the free start times. `price` is the made-up price per session in euros.

## Patient

A patient session:
```json
{ "id": "…", "providerId": "nour", "start": "ISO", "status": "booked|live|review|approved", "startedAt": "ISO or null",
  "approvedAt": "ISO", "summary": { "complaints": ["…"], "client_said": ["…"], "medication": ["…"], "next_steps": ["…"] }, "completed": [0] }
```
`approvedAt`, `summary` and `completed` exist only when `status` is `approved`.

| Route | Body | Returns |
|---|---|---|
| `GET /api/sessions` | | all sessions, newest first |
| `POST /api/sessions` | `{ providerId, start }` | the new session |
| `POST /api/sessions/:id/begin` | `{ consent: true }` | the session, now `live` |
| `POST /api/sessions/:id/end` | `{}` | the session, now `review`. Returns at once; the final draft is made in the background |
| `POST /api/sessions/:id/tasks` | `{ index, checked }` | the session with the updated `completed` |

## During the call

| Route | Body | Returns |
|---|---|---|
| `POST /api/sessions/:id/audio` | raw audio (`audio/webm` or `audio/mp4`) | `{ text }`, the words heard (may be empty). Use `recorder.js`, not this route |
| `POST /api/sessions/:id/sample` | `{ locale: "en" or "de" }` | `{ line: { speaker: "patient" or "provider", text, voice }, done }`. `voice` is the address of the recorded AI voice for provider lines, otherwise `null`. Adds the next line of a scripted sample call. `line` is `null` once it is finished |

### `public/recorder.js` (written by Claude)
```js
import { startRecorder } from './recorder.js';
const recorder = await startRecorder(sessionId, {
  onText(text) {},        // words just heard
  onLevel(level) {},      // microphone level, 0 to 1, about 10 times a second
  onError(error) {},      // { code, message }; recording continues
});
recorder.stream;          // MediaStream for <video muted playsinline>; has video only if the camera was allowed
recorder.setMuted(true);
await recorder.stop();    // sends the last words. Always await this before POST …/end
```
`startRecorder` throws `{ code: "mic_blocked" | "mic_missing" }` if there is no microphone access. Audio is transcribed and then discarded.

## Provider

A provider session has everything in a patient session except `summary` rules, plus:
```json
{ "transcript": [{ "speaker": "patient|provider|null", "text": "…" }],
  "notes": {
    "sections": {
      "complaints": [], "client_said": [{ "text": "…", "heard": "exact words from the call, or null" }],
      "medication": [], "next_steps": [] },
    "questions": ["Was it 50 or 100 mg?"],
    "safety": ["exact worrying words from the call"] },
  "working": true, "problem": { "code": "offline", "error": "…" }, "prepared": false }
```
- `notes` is `null` until there is something to show. During the call it updates every few seconds.
- `working`: the AI is writing. In `review`, wait for `working: false` before showing the editor.
- `problem`: the last AI error, or `null`. Offer a retry. The provider can still write the note by hand.
- `heard: null`: the AI could not point to the words. Mark the line clearly; it must be edited or removed before approval.
- `prepared: true`: no AI was used. Show a label saying so.

| Route | Body | Returns |
|---|---|---|
| `GET /api/provider/accounts` | | demo accounts: `{ id, name, title, type, profession, number, status }`. `status` is `checking` or `verified` |
| `POST /api/provider/accounts` | `{ name, profession, number, price, bio, languages, topics, entry, confidential, insured }` | the new account, `checking`. Patients can't see it yet |
| `POST /api/provider/accounts/:id/verify` | `{}` | the account, now `verified` and bookable. Stands in for a manual check |
| `GET /api/provider/sessions` | | all provider sessions, newest first |
| `GET /api/provider/sessions/:id` | | one; poll it every 1.5 s during a call and while `working` |
| `POST /api/provider/sessions/:id/draft` | `{}` | makes the draft again after a problem |
| `POST /api/provider/sessions/:id/approve` | `{ sections: { complaints: ["…"], client_said: ["…"], medication: [], next_steps: [] } }` | the approved session. It is locked after this |
