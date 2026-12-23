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
const audio = new Audio("./I_Love_You_So.mp3");
audio.preload = "metadata";
audio.loop = true;
audio.volume = 0.45;

let isPlaying = false;
let resumeWhenVisible = false;

function syncProgress() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  const sec = audio.currentTime;
  const pct = duration > 0 ? (sec / duration) * 100 : 0;
  const minutes = Math.floor(sec / 60);
  const seconds = Math.floor(sec % 60);
  timeLabel.textContent = `${minutes}:${String(seconds).padStart(2, "0")}`;
  progressFill.style.width = `${pct}%`;
  progressThumb.style.left = `${pct}%`;
  progressTrack.setAttribute("aria-valuemax", String(Math.floor(duration)));
  progressTrack.setAttribute("aria-valuenow", String(Math.floor(sec)));
}

async function startMusic() {
  if (isPlaying) return;
  isPlaying = true;
  playBtn.setAttribute("aria-pressed", "true");
  musicPlayer.classList.add("is-playing");
  playIcon.textContent = "❚❚";

  try {
    await audio.play();
  } catch (error) {
    console.error("No se pudo reproducir I_Love_You_So.mp3.", error);
    stopMusic();
  }
}

function stopMusic() {
  isPlaying = false;
  audio.pause();
  playBtn.setAttribute("aria-pressed", "false");
  musicPlayer.classList.remove("is-playing");
  playIcon.textContent = "▶";
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    resumeWhenVisible = isPlaying;
    if (isPlaying) stopMusic();
  } else if (resumeWhenVisible) {
    resumeWhenVisible = false;
    startMusic();
  }
});

audio.addEventListener("loadedmetadata", syncProgress);
audio.addEventListener("timeupdate", syncProgress);

playBtn.addEventListener("click", () => (isPlaying ? stopMusic() : startMusic()));

progressTrack.addEventListener("click", (e) => {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
  const rect = progressTrack.getBoundingClientRect();
  const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
  audio.currentTime = ratio * audio.duration;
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
tickSnow();
