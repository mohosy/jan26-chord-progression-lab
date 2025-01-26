const keyInput = document.getElementById("key");
const scaleInput = document.getElementById("scale");
const progInput = document.getElementById("prog");
const buildButton = document.getElementById("build");
const playButton = document.getElementById("play");
const chordsEl = document.getElementById("chords");

const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const intervals = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10]
};

let currentChords = [];
let audio;

function triad(rootIndex, degree, scale) {
  const scaleNotes = intervals[scale].map((n) => (rootIndex + n) % 12);
  const i = (degree - 1) % 7;
  const third = (i + 2) % 7;
  const fifth = (i + 4) % 7;
  return [scaleNotes[i], scaleNotes[third], scaleNotes[fifth]];
}

function nameFor(degree, scale) {
  const major = ["I", "ii", "iii", "IV", "V", "vi", "vii°"];
  const minor = ["i", "ii°", "III", "iv", "v", "VI", "VII"];
  return (scale === "major" ? major : minor)[degree - 1];
}

function build() {
  const root = notes.indexOf(keyInput.value);
  const scale = scaleInput.value;
  const degrees = progInput.value.split("-").map(Number);

  currentChords = degrees.map((d) => {
    const tri = triad(root, d, scale);
    return {
      label: `${nameFor(d, scale)} (${notes[tri[0]]})`,
      tones: tri.map((n) => 220 * 2 ** ((n - 9) / 12))
    };
  });

  chordsEl.innerHTML = "";
  currentChords.forEach((c) => {
    const pill = document.createElement("div");
    pill.className = "chord";
    pill.textContent = c.label;
    chordsEl.append(pill);
  });
}

async function play() {
  if (!currentChords.length) build();
  if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
  await audio.resume();

  const now = audio.currentTime;
  currentChords.forEach((chord, idx) => {
    chord.tones.forEach((freq) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + idx * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.1, now + idx * 0.65 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.65 + 0.52);
      osc.connect(gain).connect(audio.destination);
      osc.start(now + idx * 0.65);
      osc.stop(now + idx * 0.65 + 0.56);
    });
  });
}

buildButton.addEventListener("click", build);
playButton.addEventListener("click", play);
[keyInput, scaleInput, progInput].forEach((el) => el.addEventListener("input", build));
build();
