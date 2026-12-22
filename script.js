const splash = document.getElementById("splash");
const page = document.getElementById("page");
const controls = document.getElementById("controls");

const playBtn = document.getElementById("play-btn");
const playIcon = document.getElementById("play-icon");
const musicPlayer = document.querySelector(".music-player");
const progressTrack = document.getElementById("progress-track");
const progressFill = document.getElementById("progress-fill");
const progressThumb = document.getElementById("progress-thumb");
const timeLabel = document.getElementById("time-label");

const toggleSnowBtn = document.getElementById("toggle-snow");

const salutationEl = document.getElementById("editable-salutation");
const bodyEl = document.getElementById("editable-body");
const signatureEl = document.getElementById("editable-signature");

/* REVELADO AL HACER SCROLL */
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) entry.target.classList.add("is-visible");
    }
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* AUDIO */
let audioCtx = null;
let isPlaying = false;
let melodyTimer = null;
let progressTimer = null;
let elapsed = 0;
const DURATION = 60;

const notes = [
  { freq: 659.25, dur: 0.35 }, { freq: 659.25, dur: 0.35 }, { freq: 659.25, dur: 0.7 },
  { freq: 659.25, dur: 0.35 }, { freq: 659.25, dur: 0.35 }, { freq: 659.25, dur: 0.7 },
  { freq: 659.25, dur: 0.35 }, { freq: 783.99, dur: 0.35 }, { freq: 523.25, dur: 0.45 },
  { freq: 587.33, dur: 0.25 }, { freq: 659.25, dur: 0.9 }
];
let noteIdx = 0;

function playNote(freq, dur) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.055, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

function runMelody() {
  if (!isPlaying) return;
  const n = notes[noteIdx % notes.length];
  playNote(n.freq, n.dur);
  noteIdx++;
  melodyTimer = setTimeout(runMelody, n.dur * 1000);
}

function syncProgress() {
  const sec = elapsed % DURATION;
  const pct = (sec / DURATION) * 100;
  timeLabel.textContent = `0:${String(sec).padStart(2, "0")}`;
  progressFill.style.width = `${pct}%`;
  progressThumb.style.left = `${pct}%`;
  progressTrack.setAttribute("aria-valuenow", String(sec));
}

function startMusic() {
  if (isPlaying) return;
  isPlaying = true;
  playBtn.setAttribute("aria-pressed", "true");
  musicPlayer.classList.add("is-playing");
  playIcon.textContent = "❚❚";

  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  runMelody();
  progressTimer = setInterval(() => {
    elapsed++;
    syncProgress();
  }, 1000);
}

function stopMusic() {
  isPlaying = false;
  playBtn.setAttribute("aria-pressed", "false");
  musicPlayer.classList.remove("is-playing");
  playIcon.textContent = "▶";
  clearTimeout(melodyTimer);
  clearInterval(progressTimer);
}

playBtn.addEventListener("click", () => (isPlaying ? stopMusic() : startMusic()));

progressTrack.addEventListener("click", (e) => {
  const rect = progressTrack.getBoundingClientRect();
  const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
  elapsed = Math.round(ratio * DURATION);
  syncProgress();
});

/* SPLASH */
function openCard() {
  if (splash.classList.contains("is-opening")) return;
  splash.classList.add("is-opening");
  document.body.classList.remove("locked");
  page.classList.remove("is-hidden");
  controls.hidden = false;
  startMusic();
}
splash.addEventListener("click", openCard);
splash.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openCard();
  }
});

/* EDICIÓN */
function loadLetter() {
  const saved = localStorage.getItem("christmas_letter_data");
  if (!saved) return;
  try {
    const d = JSON.parse(saved);
    if (d.salutation) salutationEl.textContent = d.salutation;
    if (d.body) bodyEl.innerHTML = d.body;
    if (d.signature) signatureEl.textContent = d.signature;
  } catch (_) {}
}

/* NIEVE CON PROFUNDIDAD */
const canvas = document.getElementById("snow-canvas");
const ctx = canvas.getContext("2d");
let snowOn = true;
const flakes = [];

function resizeSnow() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function makeFlakes() {
  flakes.length = 0;
  for (let i = 0; i < 70; i++) {
    const depth = Math.random();
    flakes.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1 + depth * 2.8,
      vy: 0.4 + depth * 1.15,
      drift: Math.random() * Math.PI * 2,
      a: 0.25 + depth * 0.6,
    });
  }
}

function tickSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (snowOn) {
    for (const f of flakes) {
      f.drift += 0.015;
      f.x += Math.sin(f.drift) * 0.45;
      f.y += f.vy;
      if (f.y > canvas.height + 8) {
        f.y = -8;
        f.x = Math.random() * canvas.width;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.a})`;
      ctx.fill();
    }
  }
  requestAnimationFrame(tickSnow);
}

toggleSnowBtn.addEventListener("click", () => {
  snowOn = !snowOn;
  toggleSnowBtn.setAttribute("aria-pressed", String(snowOn));
  toggleSnowBtn.textContent = snowOn ? "❄️ Nieve" : "❄️ Sin nieve";
});

window.addEventListener("resize", () => {
  resizeSnow();
  makeFlakes();
});

resizeSnow();
makeFlakes();
loadLetter();
tickSnow();
