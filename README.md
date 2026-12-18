# Therapist Notes

*ملاحظات المعالج*

Turns a therapist's rough session notes into a structured draft that they check, edit and approve.

**Status:** hackathon prototype. Use made-up clients only.

## What it does

1. Paste rough notes. Fragments are fine.
2. The app sorts them into what the client said, your observations, your assessment, medication, and exercises and next steps.
3. Every line links to the words it came from. The server checks that those words are really in the notes, and lines without a source must be edited or removed before approval.
4. Anything unclear becomes a question instead of a guess.
5. You edit, approve and save. Approved notes are locked and can be searched.
6. The client summary shows a simpler version without your private observations. You can copy it; the app never sends it.

The whole app works in English and Arabic, including right-to-left layout. Drafts can also be written in German.

Words about self-harm, harm to others or abuse are shown at the top. The app does not judge risk and may miss things.

## Run it

Needs Node.js 22.9 or newer.

1. Run `npm install`.
2. Copy `.env.example` to `.env` and add your OpenAI API key.
3. Run `npm start` and open http://localhost:4173.

Without a key, the three built-in examples still work with prepared drafts. They are labelled as such.

Run the tests with `npm test`. They use a fake OpenAI server, so they need no key and cost nothing.

## How it's built

- `server.js`: local web server and the OpenAI Responses API call (`gpt-6.2-sol` by default)
- `lib/draft.js`: instructions, output format and source checking
- `lib/samples.js`: the three made-up examples
- `lib/store.js`: saves approved notes to `data/notes.json`
- `public/`: the page, with all texts in `public/i18n.js`

## Privacy

- Rough notes are sent to OpenAI to create the draft. The request turns off response storage, but OpenAI may still keep abuse-monitoring logs.
- The client code and approved notes stay on this computer. They are not encrypted, and there is no login.
- Never commit real notes, recordings, exports, databases or API keys.
- This is not ready for real client data. That would need legal and security review, including GDPR.

## Credits

- The visual style, the Arabic and English setup, the locked notes and the separate client view are inspired by [FadFada](https://github.com/Mohamed-Abdelhamid675/FadFada) by Mohamed Abdelhamid. The code here was written separately.
- Font: IBM Plex Sans Arabic, under the SIL Open Font License (`public/fonts/LICENSE.txt`).
