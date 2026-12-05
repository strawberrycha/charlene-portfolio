const button = document.querySelector('[data-music]');
const dock = document.querySelector('.record-dock');
const caption = dock.querySelector('[data-record-state]');
const error = document.querySelector('#music-status');
const AudioEngine = window.AudioContext ?? window.webkitAudioContext;
const beat = 60 / 108;
const swing = 0.55;
const chords = [[60,64,67,74], [55,59,62,69], [57,60,64,67], [53,57,60,64]];
const riffs = [
  [72,76,null,79,81,79,76,74],
  [74,null,76,79,null,76,74,72],
  [76,79,81,null,84,81,79,76],
  [77,76,74,null,72,74,76,null]
];
let audio, master, filter, noise, file, interval, next, step, pauseTimer;
let playing = false;
let pending = false;
const hz = n => 440 * 2 ** ((n - 69) / 12);

async function setup() {
  audio = new AudioEngine();
  await audio.resume();
  master = audio.createGain();
  master.gain.value = 0;
  master.connect(audio.destination);
  filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 4600;
  filter.connect(master);
  noise = audio.createBuffer(1, audio.sampleRate * 0.18, audio.sampleRate);
  const noiseData = noise.getChannelData(0);
  for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1;
  const reverb = audio.createConvolver();
  const impulse = audio.createBuffer(2, Math.ceil(audio.sampleRate * 0.42), audio.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 4;
    }
  }
  reverb.buffer = impulse;
  const wet = audio.createGain();
  wet.gain.value = 0.11;
  filter.connect(reverb).connect(wet).connect(master);
  const recording = button.dataset.recording;
  if (recording) {
    file = new Audio(recording);
    file.loop = true;
    audio.createMediaElementSource(file).connect(master);
  }
}

function tone(frequency, at, length, volume, kind = 'sine', endFrequency) {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = kind;
  oscillator.frequency.setValueAtTime(frequency, at);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, at + length * 0.72);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0002, at + length);
  oscillator.connect(gain).connect(filter);
  oscillator.start(at);
  oscillator.stop(at + length + 0.01);
}
function bell(note, at, volume) {
  const f = hz(note);
  tone(f, at, 0.24, volume);
  tone(f * 2, at, 0.105, volume * 0.25);
  tone(f * 3, at, 0.051, volume * 0.09);
}
function percussion(at, length, volume, cutoff) {
  const source = audio.createBufferSource();
  const highPass = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = noise;
  highPass.type = 'highpass';
  highPass.frequency.value = cutoff;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0002, at + length);
  source.connect(highPass).connect(gain).connect(filter);
  source.start(at);
  source.stop(at + length);
}
function schedule() {
  if (next < audio.currentTime) next = audio.currentTime + 0.035;
  while (next < audio.currentTime + 0.22) {
    const bar = Math.floor(step / 8) % 16;
    const slot = step % 8;
    const chord = chords[bar % 4];
    if (slot === 0 || slot === 4) tone(112, next, 0.16, 0.25, 'sine', 44);
    if (slot === 2 || slot === 6) {
      percussion(next, 0.075, 0.13, 1800);
      percussion(next + 0.012, 0.048, 0.065, 2100);
    }
    if (slot % 2) {
      tone(hz(chord[0] - 24 + (slot === 7 ? 12 : 0)), next, 0.20, 0.14, 'triangle');
      chord.forEach(note => tone(hz(note), next, 0.11, 0.018, 'triangle'));
      percussion(next, 0.037, 0.047, 5000);
    }
    let note = riffs[bar % 4][slot];
    if (bar >= 8 && slot === 7 && bar % 2 === 0) note = 84;
    if (note != null) bell(note, next, 0.12);
    if (bar % 4 === 3 && slot === 7) [79, 84, 88].forEach((pitch, i) => bell(pitch, next + i * 0.075, 0.068));
    next += beat * (slot % 2 === 0 ? swing : 1 - swing);
    step++;
  }
}
function buttonState() {
  button.setAttribute('aria-pressed', String(playing));
  button.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  dock.classList.toggle('record-dock--playing', playing);
  caption.textContent = playing ? 'Now playing' : 'Tap play, cute chill';
}
let ramp;
function fade(to) {
  const gain = master.gain;
  const now = audio.currentTime;
  const progress = ramp ? Math.min(1, (now - ramp.start) / .6) : 0;
  const from = ramp ? ramp.from + (ramp.to - ramp.from) * progress : gain.value;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(from, now);
  gain.linearRampToValueAtTime(to, now + .6);
  ramp = { start: now, from, to };
}

dock.hidden = false;
button.hidden = false;
button.addEventListener('click', async () => {
  if (pending) return;
  if (!AudioEngine) {
    error.lastChild.textContent = " Music playback is unavailable in this browser.";
    error.hidden = false;
    return;
  }
  if (playing && audio?.state !== "running") {
    try { await audio.resume(); return; } catch { error.hidden = false; return; }
  }
  error.hidden = true;
  if (playing) {
    playing = false;
    fade(0);
    pauseTimer = setTimeout(() => { file?.pause(); clearInterval(interval); interval = undefined; }, 600);
    buttonState();
    return;
  }
  pending = true;
  try {
    if (!audio) await setup();
    else await audio.resume();
    clearTimeout(pauseTimer);
    if (file) {
      try { await file.play(); }
      catch { file = undefined; }
    }
    if (!file && interval === undefined) {
      next = audio.currentTime + 0.04;
      step ??= 0;
      schedule();
      interval = setInterval(schedule, 80);
    }
    playing = true;
    fade(0.35);
    buttonState();
  } catch {
    error.hidden = false;
  } finally {
    pending = false;
  }
});