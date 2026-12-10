// =========================================================
// GAB'S COZY DOORWAY — INTERACTIVE SCRIPT
// =========================================================

let audioCtx;

// ---------- 1. Door Knock Sound Effect (Web Audio API) ----------
function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function thud(startTime) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(180, startTime);
  osc.frequency.exponentialRampToValueAtTime(60, startTime + 0.1);

  gain.gain.setValueAtTime(0.85, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(startTime);
  osc.stop(startTime + 0.12);
}

function playKnock() {
  ensureAudio();
  const now = audioCtx.currentTime;
  thud(now);
  thud(now + 0.18);
}

document.querySelectorAll(".item").forEach((item) => {
  item.addEventListener("click", playKnock);
});

// ---------- 2. Day / Night Mode Toggle ----------
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

function setNightMode(isNight) {
  document.body.classList.toggle("night-mode", isNight);
  themeToggle.setAttribute("aria-pressed", String(isNight));
  themeIcon.textContent = isNight ? "🌙" : "☀️";
  themeLabel.textContent = isNight ? "Nighttime" : "Daytime";
  localStorage.setItem("gab_door_night", isNight ? "1" : "0");
}

if (localStorage.getItem("gab_door_night") === "1") {
  setNightMode(true);
}

themeToggle.addEventListener("click", () => {
  const isNight = !document.body.classList.contains("night-mode");
  setNightMode(isNight);
});

// ---------- 3. Spinning Vinyl Record Player (Cozy Lo-Fi Synth Loop) ----------
// Note: You can also swap this synth loop with your own <audio src="audio/track.mp3">!
const vinylBtn = document.getElementById("vinylBtn");
const vinylRecord = document.getElementById("vinylRecord");
const vinylStatus = document.getElementById("vinylStatus");

let isSpinning = false;
let musicInterval = null;
let chordStep = 0;

// Warm cozy Rhodes-style major 7th chord progression
const cozyChords = [
  [261.63, 329.63, 392.00, 493.88], // Cmaj7
  [220.00, 261.63, 329.63, 392.00], // Am7
  [174.61, 220.00, 261.63, 329.63], // Fmaj7
  [196.00, 246.94, 293.66, 349.23]  // G7
];

function playCozyChord() {
  if (!isSpinning) return;
  ensureAudio();
  const now = audioCtx.currentTime;
  const notes = cozyChords[chordStep % cozyChords.length];
  chordStep++;

  notes.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + idx * 0.06);

    gain.gain.setValueAtTime(0.001, now + idx * 0.06);
    gain.gain.linearRampToValueAtTime(0.032, now + idx * 0.06 + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.1);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + idx * 0.06);
    osc.stop(now + 2.15);
  });
}

vinylBtn.addEventListener("click", () => {
  isSpinning = !isSpinning;
  vinylBtn.classList.toggle("playing", isSpinning);
  vinylBtn.setAttribute("aria-pressed", String(isSpinning));
  vinylRecord.classList.toggle("spinning", isSpinning);
  vinylStatus.textContent = isSpinning ? "Spinning: On ♪" : "Spinning: Off";

  if (isSpinning) {
    playCozyChord();
    musicInterval = setInterval(playCozyChord, 2200);
  } else {
    clearInterval(musicInterval);
  }
});

// ---------- 4. 3D CSS Card Flip Gallery & Filter ----------
document.querySelectorAll(".tcg-card").forEach((card) => {
  card.addEventListener("click", () => {
    card.classList.toggle("is-flipped");
  });
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      card.classList.toggle("is-flipped");
    }
  });
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => {
      b.classList.remove("btn-warning", "fw-bold", "active");
      b.classList.add("btn-outline-dark");
    });
    btn.classList.remove("btn-outline-dark");
    btn.classList.add("btn-warning", "fw-bold", "active");

    const filter = btn.dataset.filter;
    document.querySelectorAll(".tcg-card-slot").forEach((slot) => {
      const match = filter === "all" || slot.dataset.category === filter;
      slot.classList.toggle("hidden-card", !match);
    });
  });
});

// ---------- 5. Private Visitor Mailbox Beside the Door ----------
// NOTE: For a live public site (e.g., GitHub Pages), connect a private webhook/form endpoint
// (such as Formspree, Basin, or Supabase) in MAILBOX_ENDPOINT below so visitors' letters
// go straight to your private inbox without ever being readable by other visitors!
const MAILBOX_ENDPOINT = ""; // Optional: paste your Formspree / webhook URL here
const OWNER_PASSCODE = "gab251"; // Change this passcode before publishing!
const STORAGE_KEY = "gab_private_mailbox_letters";

const letterForm = document.getElementById("letterForm");
const senderNameInput = document.getElementById("senderName");
const letterMessageInput = document.getElementById("letterMessage");
const letterSentAlert = document.getElementById("letterSentAlert");
const mailboxCountBadge = document.getElementById("mailboxCountBadge");

const toggleOwnerPanelBtn = document.getElementById("toggleOwnerPanelBtn");
const ownerInboxSection = document.getElementById("ownerInboxSection");
const ownerPasscodeInput = document.getElementById("ownerPasscode");
const unlockInboxBtn = document.getElementById("unlockInboxBtn");
const ownerLockError = document.getElementById("ownerLockError");
const ownerLockForm = document.getElementById("ownerLockForm");
const privateLettersList = document.getElementById("privateLettersList");
const lettersContainer = document.getElementById("lettersContainer");
const clearLettersBtn = document.getElementById("clearLettersBtn");

let inboxUnlocked = false;

function getStoredLetters() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function updateMailboxBadge() {
  const letters = getStoredLetters();
  if (letters.length > 0 && inboxUnlocked) {
    mailboxCountBadge.textContent = letters.length;
    mailboxCountBadge.hidden = false;
  } else {
    mailboxCountBadge.hidden = true;
  }
}

function renderPrivateLetters() {
  if (!inboxUnlocked) return;
  const letters = getStoredLetters();
  lettersContainer.innerHTML = "";

  if (letters.length === 0) {
    lettersContainer.innerHTML = '<p class="text-muted small mb-0">No letters in the local mailbox yet.</p>';
    return;
  }

  letters.slice().reverse().forEach((entry) => {
    const card = document.createElement("div");
    card.className = "saved-letter-card";

    const header = document.createElement("div");
    header.className = "d-flex justify-content-between small text-muted mb-1";
    const author = document.createElement("strong");
    author.className = "text-dark";
    author.textContent = entry.name || "Anonymous Visitor";
    const time = document.createElement("span");
    time.textContent = entry.date;
    header.append(author, time);

    const body = document.createElement("p");
    body.className = "mb-0";
    body.style.whiteSpace = "pre-wrap";
    body.textContent = entry.message;

    card.append(header, body);
    lettersContainer.appendChild(card);
  });
}

letterForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = senderNameInput.value.trim();
  const message = letterMessageInput.value.trim();
  if (!message) return;

  const entry = {
    name: name || "Anonymous",
    message,
    date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
  };

  // Save locally so you can test/view in owner inbox
  const existing = getStoredLetters();
  existing.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));

  // If an external private webhook endpoint is configured, forward it privately
  if (MAILBOX_ENDPOINT) {
    try {
      await fetch(MAILBOX_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(entry)
      });
    } catch (err) {
      console.warn("Could not reach remote mailbox endpoint:", err);
    }
  }

  senderNameInput.value = "";
  letterMessageInput.value = "";
  letterSentAlert.classList.remove("d-none");
  setTimeout(() => letterSentAlert.classList.add("d-none"), 4000);

  renderPrivateLetters();
  updateMailboxBadge();
});

toggleOwnerPanelBtn.addEventListener("click", () => {
  ownerInboxSection.classList.toggle("d-none");
});

unlockInboxBtn.addEventListener("click", () => {
  if (ownerPasscodeInput.value === OWNER_PASSCODE) {
    inboxUnlocked = true;
    ownerLockError.classList.add("d-none");
    ownerLockForm.classList.add("d-none");
    privateLettersList.classList.remove("d-none");
    renderPrivateLetters();
    updateMailboxBadge();
  } else {
    ownerLockError.classList.remove("d-none");
  }
});

clearLettersBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderPrivateLetters();
  updateMailboxBadge();
});
