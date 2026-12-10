// ---------- Shared Audio Context (Knock + Cozy Vinyl Synth) ----------
let audioCtx;

function ensureAudioContext() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// One "thud" sound that starts at a given time
function thud(startTime) {
  const ctx = ensureAudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(180, startTime);
  osc.frequency.exponentialRampToValueAtTime(60, startTime + 0.1);

  gain.gain.setValueAtTime(1, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + 0.12);
}

// Knock knock! (two thuds)
function playKnock() {
  const ctx = ensureAudioContext();
  const now = ctx.currentTime;
  thud(now);
  thud(now + 0.18);
}

document.querySelectorAll(".item").forEach(function (item) {
  item.addEventListener("click", playKnock);
});

// ---------- Day / Night Mode Toggle ----------
const themeToggle = document.getElementById("themeToggle");
const themeIcon = themeToggle ? themeToggle.querySelector(".theme-icon") : null;
const themeText = themeToggle ? themeToggle.querySelector(".theme-text") : null;

function applyTheme(isNight) {
  document.body.classList.toggle("night-mode", isNight);
  document.body.classList.toggle("day-mode", !isNight);
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(isNight));
  }
  if (themeIcon && themeText) {
    themeIcon.textContent = isNight ? "🌙" : "☀️";
    themeText.textContent = isNight ? "Night" : "Day";
  }
}

const savedTheme = localStorage.getItem("gab-theme");
applyTheme(savedTheme === "night");

if (themeToggle) {
  themeToggle.addEventListener("click", function () {
    const nextIsNight = !document.body.classList.contains("night-mode");
    applyTheme(nextIsNight);
    localStorage.setItem("gab-theme", nextIsNight ? "night" : "day");
  });
}

// ---------- Cozy Vinyl Record Player ----------
// Optional: set `audioSrc: "audio/track1.mp3"` on any track to use your own audio file.
const TRACKS = [
  {
    title: "Porch Rain (Cozy Mix)",
    chords: [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23]  // G7
    ]
  },
  {
    title: "Midnight Porchlight",
    chords: [
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [196.0, 246.94, 293.66, 392.0],  // G6
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 440.0]   // Am
    ]
  }
];

const vinylPlayerEl = document.querySelector(".vinyl-player");
const vinylDiscEl = document.getElementById("vinylDisc");
const playPauseBtn = document.getElementById("playPauseBtn");
const nextTrackBtn = document.getElementById("nextTrackBtn");
const trackTitleEl = document.getElementById("trackTitle");

let currentTrackIdx = 0;
let isPlaying = false;
let chordTimer = null;
let chordStep = 0;

function playSoftChord(notes) {
  const ctx = ensureAudioContext();
  const now = ctx.currentTime;
  notes.forEach(function (freq) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.55);
  });
}

function startVinylMusic() {
  stopVinylMusic();
  isPlaying = true;
  if (vinylPlayerEl) vinylPlayerEl.classList.add("is-playing");
  if (playPauseBtn) playPauseBtn.textContent = "⏸ Pause";

  const playNextChord = function () {
    const track = TRACKS[currentTrackIdx];
    playSoftChord(track.chords[chordStep % track.chords.length]);
    chordStep += 1;
  };
  playNextChord();
  chordTimer = setInterval(playNextChord, 1600);
}

function stopVinylMusic() {
  isPlaying = false;
  if (chordTimer) {
    clearInterval(chordTimer);
    chordTimer = null;
  }
  if (vinylPlayerEl) vinylPlayerEl.classList.remove("is-playing");
  if (playPauseBtn) playPauseBtn.textContent = "▶ Play";
}

function toggleVinyl() {
  if (isPlaying) {
    stopVinylMusic();
  } else {
    startVinylMusic();
  }
}

if (playPauseBtn) playPauseBtn.addEventListener("click", toggleVinyl);
if (vinylDiscEl) {
  vinylDiscEl.addEventListener("click", toggleVinyl);
  vinylDiscEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleVinyl();
    }
  });
}
if (nextTrackBtn) {
  nextTrackBtn.addEventListener("click", function () {
    currentTrackIdx = (currentTrackIdx + 1) % TRACKS.length;
    chordStep = 0;
    if (trackTitleEl) trackTitleEl.textContent = TRACKS[currentTrackIdx].title;
    if (isPlaying) startVinylMusic();
  });
}

// ---------- 3D CSS Card Flip Gallery ----------
// To use your scanned cards, add `frontImg: "images/cards/my-card-front.jpg"`
// and optional `backImg: "images/cards/my-card-back.jpg"` to any card below.
const CARD_COLLECTION = [
  {
    category: "pokemon",
    label: "Pokémon",
    name: "Gengar",
    set: "Scanned Card Slot #1",
    note: "Favorite spooky purple buddy — swap in your scanned Gengar card!",
    frontImg: "",
    backImg: ""
  },
  {
    category: "pokemon",
    label: "Pokémon",
    name: "Rattata",
    set: "Scanned Card Slot #2",
    note: "Binder cover favorite — replace with your scanned card image.",
    frontImg: "",
    backImg: ""
  },
  {
    category: "lorcana",
    label: "Lorcana",
    name: "Lorcana Card #1",
    set: "Scanned Card Slot #3",
    note: "Add your scanned Lorcana front & back photos here.",
    frontImg: "",
    backImg: ""
  },
  {
    category: "lol",
    label: "League of Legends",
    name: "LoL Card #1",
    set: "Scanned Card Slot #4",
    note: "Add your scanned League of Legends card photos here.",
    frontImg: "",
    backImg: ""
  }
];

const cardFlipGrid = document.getElementById("cardFlipGrid");
const filterButtons = document.querySelectorAll(".card-filter");

function renderCards(filter) {
  if (!cardFlipGrid) return;
  cardFlipGrid.innerHTML = "";

  const visible = CARD_COLLECTION.filter(function (c) {
    return filter === "all" || c.category === filter;
  });

  visible.forEach(function (card) {
    const el = document.createElement("div");
    el.className = "flip-card";
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", card.name + " (" + card.label + ") - click to flip");

    const frontVisual = card.frontImg
      ? `<img src="${card.frontImg}" alt="${card.name} front">`
      : `<div class="flip-card-art-placeholder theme-${card.category}">
           <span>${card.label}</span>
           <small>${card.set}</small>
         </div>`;

    const backVisual = card.backImg
      ? `<img src="${card.backImg}" alt="${card.name} back" style="width:100%;height:100%;object-fit:cover;border-radius:8px;">`
      : `<span class="back-badge">${card.label}</span>
         <strong>${card.name}</strong>
         <p class="small mb-0">${card.note}</p>`;

    el.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-card-front">
          ${frontVisual}
          <div class="flip-card-meta">
            <span>${card.name}</span>
            <span>↻ Flip</span>
          </div>
        </div>
        <div class="flip-card-back">
          ${backVisual}
        </div>
      </div>
    `;

    const flipHandler = function () {
      el.classList.toggle("is-flipped");
    };
    el.addEventListener("click", flipHandler);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flipHandler();
      }
    });

    cardFlipGrid.appendChild(el);
  });
}

filterButtons.forEach(function (btn) {
  btn.addEventListener("click", function () {
    filterButtons.forEach(function (b) {
      b.classList.remove("btn-warning", "active");
      b.classList.add("btn-outline-secondary");
    });
    btn.classList.remove("btn-outline-secondary");
    btn.classList.add("btn-warning", "active");
    renderCards(btn.dataset.filter || "all");
  });
});

renderCards("all");

// ---------- Mini Bookshelf Note Preview ----------
const shelfNotePreview = document.getElementById("shelfNotePreview");
document.querySelectorAll(".shelf-book").forEach(function (book) {
  const showNote = function () {
    if (shelfNotePreview) {
      shelfNotePreview.textContent = book.textContent.trim() + ": " + (book.dataset.note || "");
    }
  };
  book.addEventListener("mouseenter", showNote);
  book.addEventListener("focus", showNote);
  book.addEventListener("click", showNote);
});

// ---------- Private Mailbox Beside the Door ----------
// To receive letters privately in your email/dashboard (invisible to visitors),
// paste your free Formspree or Web3Forms endpoint URL below:
const MAILBOX_ENDPOINT = "https://formspree.io/f/xaejqzvg";

const mailboxForm = document.getElementById("mailboxForm");
const mailboxSuccess = document.getElementById("mailboxSuccess");
const mailboxError = document.getElementById("mailboxError");
const sendLetterBtn = document.getElementById("sendLetterBtn");

if (mailboxForm) {
  mailboxForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (mailboxSuccess) mailboxSuccess.classList.add("d-none");
    if (mailboxError) mailboxError.classList.add("d-none");

    const senderName = (document.getElementById("senderName").value || "Anonymous").trim();
    const letterText = (document.getElementById("letterText").value || "").trim();
    if (!letterText) return;

    if (sendLetterBtn) sendLetterBtn.disabled = true;

    try {
      if (MAILBOX_ENDPOINT) {
        const res = await fetch(MAILBOX_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name: senderName, message: letterText })
        });
        if (!res.ok) throw new Error("Failed to deliver letter.");
      } else {
        // Local private fallback until MAILBOX_ENDPOINT is configured
        const existing = JSON.parse(localStorage.getItem("gab-mailbox-drafts") || "[]");
        existing.push({ name: senderName, message: letterText, sentAt: new Date().toISOString() });
        localStorage.setItem("gab-mailbox-drafts", JSON.stringify(existing));
      }

      mailboxForm.reset();
      if (mailboxSuccess) {
        mailboxSuccess.textContent = "Letter dropped into Gab's private mailbox! Thank you for writing.";
        mailboxSuccess.classList.remove("d-none");
      }
    } catch (err) {
      if (mailboxError) {
        mailboxError.textContent = "Could not drop the letter right now. Please try again later.";
        mailboxError.classList.remove("d-none");
      }
    } finally {
      if (sendLetterBtn) sendLetterBtn.disabled = false;
    }
  });
}
