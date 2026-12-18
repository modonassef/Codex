# Sukoon

*Sukoon (سكون) is Arabic for calm.*

Find a therapist or life coach online, talk to them, and keep what matters. With the patient's permission, AI takes notes during the call. The provider checks and approves them before the patient sees anything.

**Why:** patients forget much of a session soon after it ends, including which exercises to do and what was said about their medicine.

> This is a hackathon demo. All people and calls are made up. Don't use it with real patients.

## How it works

1. **Find and book.** Filter by therapist or coach, topic and language, then choose a time.
2. **Agree.** The call starts only after the patient agrees to AI notes.
3. **Talk.** Key points, medicine and exercises appear live for the provider.
4. **Check.** Every line shows the words it came from. If something was unclear, such as a dose, the app asks the provider instead of guessing.
5. **Approve.** The provider edits the notes and sends them. They are locked after that.
6. **Remember.** The patient gets a short summary and ticks off the exercises.

The whole app works in English and German. The AI notes follow the language spoken in the call.

## Run it

You need [Node.js](https://nodejs.org) 22.9 or newer.

```
npm install
npm start
```

Then open http://localhost:4173.

Without an OpenAI key you can play the sample calls with prepared notes. For real AI notes and the microphone, copy `.env.example` to `.env`, add your key and restart the app. Never commit `.env`.

## Show it

1. Open the app in two windows side by side: one in the Patient view, one in the Provider view.
   In the Provider view, sign in as the provider you will book, or join as a new one.
2. As the patient, book a session, agree to the notes and join.
3. Choose **Play sample call** (the provider speaks with a recorded AI voice; the patient's lines are captions only), or **Use microphone** and act out a short session.
4. Watch the notes appear in the provider window, then end the call.
5. As the provider, answer the open questions and approve.
6. The summary appears in the patient window.

## How OpenAI is used

- `gpt-transcribe` turns short pieces of the call into text. The app doesn't store the audio.
- `gpt-6.2-sol` turns the transcript into structured notes. Each note must come with an exact quote, and the server checks that the quote was really said.

## What this demo doesn't do yet

- **Connect two devices.** Both people speak into one shared microphone.
- **Real sign-in.** There are no passwords. Anyone using this computer can open any demo account.
- **Check registers.** New providers enter their number from the Austrian professional list or GISA, but a demo button confirms it. No official register is contacted.
- **Encrypted storage.** Sessions are saved as plain text in `data/sessions.json`. Real health data would also need a data protection review and agreements with every service involved.
- **Judge risk.** The app points out some worrying sentences to the provider but may miss others.

## For developers

- `server.js`: web server and routes, described in [API.md](API.md)
- `lib/`: booking and calls, AI instructions and quote checks, providers, sample calls
- `public/`: the pages, texts and microphone recorder
- `npm test`: tests that need no key and make no paid requests

## Credits

- Inspired by [FadFada](https://github.com/Mohamed-Abdelhamid675/FadFada) by Mohamed Abdelhamid. The code here was written separately.
- Font: IBM Plex Sans Arabic, under the SIL Open Font License (`public/fonts/LICENSE.txt`).
