type SoundEffect = "click" | "select" | "correct" | "incorrect";

const melody = [
  659.25, 783.99, 987.77, 783.99, 698.46, 880, 1046.5, 880, 659.25, 783.99,
  987.77, 1174.66, 1046.5, 880, 783.99, 659.25,
];
const bassLine = [130.81, 164.81, 196, 174.61];
const bellPartials = [
  { ratio: 1, gain: 0.72 },
  { ratio: 2.01, gain: 0.2 },
  { ratio: 3.92, gain: 0.08 },
];

let audioContext: AudioContext | null = null;
let musicOutput: GainNode | null = null;
let effectsOutput: GainNode | null = null;
let musicRequested = false;
let musicPlaying = false;
let musicStartPending = false;
let musicStartAttempt = 0;
let musicTimer: number | null = null;
let noteIndex = 0;

function getAudioContext() {
  if (!audioContext) {
    audioContext = new window.AudioContext();
  }

  return audioContext;
}

function getMusicOutput(context: AudioContext) {
  if (!musicOutput) {
    musicOutput = context.createGain();
    musicOutput.gain.value = 0;
    musicOutput.connect(context.destination);
  }

  return musicOutput;
}

function getEffectsOutput(context: AudioContext) {
  if (!effectsOutput) {
    effectsOutput = context.createGain();
    effectsOutput.connect(context.destination);
  }

  return effectsOutput;
}

function playBell(
  context: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
  volume: number,
  output: AudioNode,
) {
  const envelope = context.createGain();
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  envelope.gain.exponentialRampToValueAtTime(
    0.0001,
    startTime + duration,
  );
  envelope.connect(output);

  for (const partial of bellPartials) {
    const oscillator = context.createOscillator();
    const partialGain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(
      frequency * partial.ratio,
      startTime,
    );
    partialGain.gain.setValueAtTime(partial.gain, startTime);
    oscillator.connect(partialGain);
    partialGain.connect(envelope);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.05);
  }
}

function playNextMusicNote() {
  if (
    !musicPlaying ||
    !audioContext ||
    audioContext.state !== "running" ||
    !musicOutput
  ) {
    return;
  }

  const startTime = audioContext.currentTime + 0.02;
  const currentNote = noteIndex % melody.length;
  playBell(
    audioContext,
    melody[currentNote],
    startTime,
    1.1,
    0.028,
    musicOutput,
  );

  if (currentNote % 4 === 0) {
    const bassNote = bassLine[Math.floor(currentNote / 4) % bassLine.length];
    playBell(audioContext, bassNote, startTime, 1.3, 0.012, musicOutput);
  }

  noteIndex += 1;
}

function startBackgroundMusic(context: AudioContext, userInitiated = false) {
  if (context.state !== "running") {
    if (musicStartPending && !userInitiated) return;

    musicStartPending = true;
    const attempt = ++musicStartAttempt;
    void context
      .resume()
      .then(() => {
        if (attempt !== musicStartAttempt) return;
        musicStartPending = false;
        if (musicRequested && context.state === "running") {
          startBackgroundMusic(context);
        }
      })
      .catch((error: unknown) => {
        if (attempt !== musicStartAttempt) return;
        musicStartPending = false;
        console.warn(
          "Background music is waiting for browser audio permission.",
          error,
        );
      });
    return;
  }

  musicStartPending = false;
  if (musicTimer !== null) return;

  const output = getMusicOutput(context);
  output.gain.cancelScheduledValues(context.currentTime);
  output.gain.setTargetAtTime(1, context.currentTime, 0.08);
  musicPlaying = true;
  noteIndex = 0;
  playNextMusicNote();
  musicTimer = window.setInterval(playNextMusicNote, 560);
}

export function setBackgroundMusicPlaying(
  playing: boolean,
  userInitiated = false,
) {
  musicRequested = playing;

  if (!playing) {
    musicPlaying = false;
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    noteIndex = 0;
    if (audioContext && musicOutput) {
      musicOutput.gain.cancelScheduledValues(audioContext.currentTime);
      musicOutput.gain.setTargetAtTime(0, audioContext.currentTime, 0.025);
    }
    return;
  }

  const context = getAudioContext();
  startBackgroundMusic(context, userInitiated);
}

export function activateHolidayAudio() {
  const context = getAudioContext();
  if (musicRequested) {
    startBackgroundMusic(context, true);
  } else {
    void context.resume().catch((error: unknown) => {
      console.warn("Holiday sound effects could not be enabled.", error);
    });
  }
}

export function isBackgroundMusicPlaying() {
  return musicPlaying && audioContext?.state === "running";
}

export function playHolidayEffect(effect: SoundEffect) {
  activateHolidayAudio();
  const context = getAudioContext();
  const output = getEffectsOutput(context);
  const startTime = context.currentTime + 0.01;

  if (effect === "select") {
    playBell(context, 783.99, startTime, 0.28, 0.026, output);
    playBell(context, 987.77, startTime + 0.06, 0.32, 0.022, output);
    return;
  }

  if (effect === "correct") {
    playBell(context, 523.25, startTime, 0.42, 0.026, output);
    playBell(context, 659.25, startTime + 0.07, 0.46, 0.024, output);
    playBell(context, 783.99, startTime + 0.14, 0.55, 0.022, output);
    return;
  }

  if (effect === "incorrect") {
    playBell(context, 493.88, startTime, 0.3, 0.02, output);
    playBell(context, 392, startTime + 0.09, 0.4, 0.016, output);
    return;
  }

  playBell(context, 1174.66, startTime, 0.2, 0.018, output);
}

export function playWinnerFanfare() {
  const context = getAudioContext();

  function play() {
    if (context.state !== "running") {
      console.warn("Winner fanfare could not play because audio is suspended.");
      return;
    }

    const output = getEffectsOutput(context);
    const startTime = context.currentTime + 0.02;
    const notes = [
      { frequency: 523.25, offset: 0, duration: 0.55 },
      { frequency: 659.25, offset: 0.2, duration: 0.55 },
      { frequency: 783.99, offset: 0.4, duration: 0.65 },
      { frequency: 1046.5, offset: 0.65, duration: 0.75 },
      { frequency: 1318.51, offset: 0.95, duration: 1.25 },
    ];

    for (const note of notes) {
      playBell(
        context,
        note.frequency,
        startTime + note.offset,
        note.duration,
        0.035,
        output,
      );
    }

    playBell(context, 261.63, startTime, 1.4, 0.012, output);
  }

  if (context.state === "running") {
    play();
    return;
  }

  void context
    .resume()
    .then(play)
    .catch((error: unknown) => {
      console.warn("Winner fanfare could not be enabled.", error);
    });
}
