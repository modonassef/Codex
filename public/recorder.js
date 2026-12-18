// Records the call in short pieces, cut at pauses, and sends each piece to be transcribed.
const SPEECH_LEVEL = 0.015;
const PAUSE_MS = 700;
const MIN_PIECE_MS = 2500;
const MAX_PIECE_MS = 12_000;
const IDLE_PIECE_MS = 6000;

const failure = (code, message) => Object.assign(new Error(message), { code });

async function openMicrophone() {
  const audio = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
  const media = navigator.mediaDevices;
  if (!media || !window.MediaRecorder) throw failure("mic_missing", "This browser can't record audio.");
  try {
    return await media.getUserMedia({ audio, video: { width: 640 } });
  } catch {
    // No camera, or it was refused. The call works with sound only.
  }
  try {
    return await media.getUserMedia({ audio });
  } catch (error) {
    if (error.name === "NotAllowedError") throw failure("mic_blocked", "The microphone is blocked. Allow it in the browser and try again.");
    throw failure("mic_missing", "No microphone was found.");
  }
}

export async function startRecorder(sessionId, { onText = () => {}, onLevel = () => {}, onError = () => {} } = {}) {
  const stream = await openMicrophone();
  const sound = new MediaStream(stream.getAudioTracks());
  const mimeType = ["audio/webm;codecs=opus", "audio/mp4"].find((type) => MediaRecorder.isTypeSupported(type));

  const context = new AudioContext();
  context.resume();
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  context.createMediaStreamSource(sound).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);

  // Pieces are sent one after another, so the transcript stays in order.
  let sending = Promise.resolve();
  function sendPiece(blob) {
    sending = sending.then(async () => {
      try {
        const res = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/audio`, {
          method: "POST", headers: { "Content-Type": blob.type.split(";")[0] }, body: blob,
        });
        const body = await res.json();
        if (!res.ok) throw failure(body.code, body.error);
        if (body.text) onText(body.text);
      } catch (error) {
        onError(error.code ? error : failure("stopped", "The app isn't reachable."));
      }
    });
  }

  let piece;
  function startPiece() {
    const chunks = [];
    const recorder = new MediaRecorder(sound, mimeType ? { mimeType } : undefined);
    const current = { recorder, started: performance.now(), lastSpeech: 0, speechMs: 0 };
    current.finished = new Promise((done) => {
      recorder.ondataavailable = ({ data }) => data.size && chunks.push(data);
      recorder.onstop = () => {
        // Silent pieces are dropped: there is nothing to hear, and the model might make words up.
        if (current.speechMs >= 250) sendPiece(new Blob(chunks, { type: recorder.mimeType }));
        done();
      };
    });
    recorder.start();
    piece = current;
  }
  function nextPiece() {
    const old = piece;
    startPiece();
    old.recorder.stop();
  }

  let last = performance.now();
  const timer = setInterval(() => {
    analyser.getFloatTimeDomainData(samples);
    const level = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
    const now = performance.now();
    if (level > SPEECH_LEVEL) {
      piece.lastSpeech = now;
      piece.speechMs += now - last;
    }
    last = now;
    onLevel(Math.min(1, level * 6));
    const age = now - piece.started;
    const paused = piece.lastSpeech && now - piece.lastSpeech > PAUSE_MS;
    if ((paused && age > MIN_PIECE_MS) || age > MAX_PIECE_MS || (!piece.lastSpeech && age > IDLE_PIECE_MS)) nextPiece();
  }, 100);
  startPiece();

  let stopping;
  return {
    stream,
    setMuted(muted) {
      for (const track of stream.getAudioTracks()) track.enabled = !muted;
    },
    stop() {
      stopping ??= (async () => {
        clearInterval(timer);
        piece.recorder.stop();
        await piece.finished;
        for (const track of stream.getTracks()) track.stop();
        context.close();
        await sending;
      })();
      return stopping;
    },
  };
}
