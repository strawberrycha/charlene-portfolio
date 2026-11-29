const button = document.querySelector('[data-music]');
const bars = [...button.querySelectorAll('.music__bars span')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const status = document.querySelector('#music-status');
const chords = [[48, 55, 59, 62], [45, 52, 55, 59], [41, 48, 52, 55], [43, 50, 53, 57]];
const melody = [72, null, 74, 76, 71, null, 69, 67, 69, null, 72, 76, 74, null, 71, 67];
const beat = 60 / 76;
let audio, master, analyser, filter, samples, interval, frame, next, step;
let playing = false;
let starting = false;

button.hidden = false;
const frequency = note => 440 * 2 ** ((note - 69) / 12);

function voice(note, at, duration, level, kind) {
  const tone = audio.createOscillator();
  const envelope = audio.createGain();
  tone.type = kind;
  tone.frequency.value = frequency(note);
  envelope.gain.setValueAtTime(0, at);
  envelope.gain.linearRampToValueAtTime(level, at + (kind === 'sine' ? 0.03 : 0.45));
  envelope.gain.exponentialRampToValueAtTime(0.001, at + duration);
  tone.connect(envelope).connect(filter);
  tone.start(at);
  tone.stop(at + duration + 0.02);
}

function schedule() {
  if (next < audio.currentTime) next = audio.currentTime + 0.04;
  while (next < audio.currentTime + 0.3) {
    if (step % 4 === 0) {
      chords[Math.floor(step / 4) % chords.length].forEach(note => voice(note, next, beat * 4.2, 0.042, 'triangle'));
    }
    const note = melody[step % melody.length];
    if (note !== null) voice(note, next + 0.02, beat * 0.9, 0.11, 'sine');
    next += beat;
    step++;
  }
}

function paint() {
  analyser.getByteFrequencyData(samples);
  bars.forEach((bar, index) => {
    const bin = 2 + index * 2;
    bar.style.setProperty('--meter', 0.22 + samples[bin] / 255 * 0.78);
  });
  frame = requestAnimationFrame(paint);
}

function syncMeters() {
  cancelAnimationFrame(frame);
  bars.forEach(bar => bar.style.removeProperty('--meter'));
  if (playing && !reduced.matches && !document.hidden) paint();
}

function updateButton() {
  button.setAttribute('aria-pressed', String(playing));
  button.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  syncMeters();
}

button.addEventListener('click', async () => {
  if (starting) return;
  status.hidden = true;
  if (playing) {
    playing = false;
    clearInterval(interval);
    master.gain.setTargetAtTime(0, audio.currentTime, 0.085);
    updateButton();
    return;
  }

  starting = true;
  try {
    if (!audio) {
      audio = new AudioContext();
      filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1200;
      master = audio.createGain();
      master.gain.value = 0;
      analyser = audio.createAnalyser();
      analyser.fftSize = 512;
      samples = new Uint8Array(analyser.frequencyBinCount);
      filter.connect(master).connect(analyser).connect(audio.destination);
    }
    await audio.resume();
    master.gain.setTargetAtTime(0.35, audio.currentTime, 0.12);
    next = audio.currentTime + 0.05;
    step = 0;
    playing = true;
    schedule();
    interval = setInterval(schedule, 95);
    updateButton();
  } catch {
    status.hidden = false;
  } finally {
    starting = false;
  }
});

reduced.addEventListener('change', syncMeters);
document.addEventListener('visibilitychange', syncMeters);
