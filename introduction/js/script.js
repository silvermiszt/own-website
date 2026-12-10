// Cozy Porch Profile App powered by Vue.js 3 + Web Audio API

const MAILBOX_ENDPOINT = "https://formspree.io/f/abcd1234"; // Paste your Formspree or Web3Forms endpoint URL to receive letters privately

const { createApp, ref, reactive, computed, onMounted } = Vue;

createApp({
  setup() {
    // ---------- Shared Web Audio Context (Knock + Cassette Synth) ----------
    let audioCtx = null;
    let chordTimer = null;
    let chordStep = 0;

    function ensureAudioContext() {
      if (!audioCtx) {
        audioCtx = new AudioContext();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      return audioCtx;
    }

    const doorImg = ref(null);
    function alignWall() {
      const img = doorImg.value;
      if (!img) return;
      const r = img.getBoundingClientRect();
      document.documentElement.style.setProperty("--wall-offset", (r.top + r.width * 0.145) + "px");
    }
    onMounted(() => {
      alignWall();
      window.addEventListener("resize", alignWall);
      window.addEventListener("scroll", alignWall);
    });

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

    function playKnock() {
      const ctx = ensureAudioContext();
      const now = ctx.currentTime;
      thud(now);
      thud(now + 0.18);
    }

    // ---------- Day / Night Mode ----------
    const isNight = ref(localStorage.getItem("gab-theme") === "night");

    function toggleTheme() {
      isNight.value = !isNight.value;
      localStorage.setItem("gab-theme", isNight.value ? "night" : "day");
    }

    // ---------- Wall-Mounted Cassette Tape Player ----------
    const tracks = [
      {
        title: "Porch Rain (Cozy Mix)",
        chords: [
          [261.63, 329.63, 392.0, 493.88],
          [220.0, 261.63, 329.63, 392.0],
          [174.61, 220.0, 261.63, 329.63],
          [196.0, 246.94, 293.66, 349.23]
        ]
      },
      {
        title: "Midnight Porchlight",
        chords: [
          [293.66, 349.23, 440.0, 523.25],
          [196.0, 246.94, 293.66, 392.0],
          [261.63, 329.63, 392.0, 493.88],
          [220.0, 261.63, 329.63, 440.0]
        ]
      }
    ];

    const currentTrackIdx = ref(0);
    const isPlaying = ref(false);
    const currentTrack = computed(() => tracks[currentTrackIdx.value]);

    function playSoftChord(notes) {
      const ctx = ensureAudioContext();
      const now = ctx.currentTime;
      notes.forEach((freq) => {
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

    function stopCassette() {
      isPlaying.value = false;
      if (chordTimer) {
        clearInterval(chordTimer);
        chordTimer = null;
      }
    }

    function startCassette() {
      stopCassette();
      isPlaying.value = true;
      const playNext = () => {
        const chords = currentTrack.value.chords;
        playSoftChord(chords[chordStep % chords.length]);
        chordStep += 1;
      };
      playNext();
      chordTimer = setInterval(playNext, 1600);
    }

    function toggleCassette() {
      if (isPlaying.value) {
        stopCassette();
      } else {
        startCassette();
      }
    }

    function nextTrack() {
      currentTrackIdx.value = (currentTrackIdx.value + 1) % tracks.length;
      chordStep = 0;
      if (isPlaying.value) {
        startCassette();
      }
    }

    // ---------- Mini Bookshelf (Favorites + Currently Watching / Playing / Reading) ----------
    const selectedBook = ref(null);
    const shelves = [
      {
        id: "favorites",
        label: "⭐ Favorites",
        books: [
          { title: "Movies & Series", color: "book-coral", note: "Watch movies, series, and YouTube comfort picks." },
          { title: "Video Games", color: "book-indigo", note: "Play video games across story & co-op genres." },
          { title: "Fiction & Non-Fiction", color: "book-sage", note: "Read both fiction stories and non-fiction." },
          { title: "Fandom Geeking", color: "book-amber", note: "Geek out about the fandoms I'm in!" }
        ],
        trinkets: ["🕯️"]
      },
      {
        id: "watching-playing",
        label: "🎬🎮 Now",
        books: [
          { title: "Spider-Verse", color: "book-coral", note: "Currently watching: favorite comfort rewatch!" },
          { title: "Resident Evil", color: "book-teal", note: "Currently playing: survival horror classic." },
          { title: "League of Legends", color: "book-indigo", note: "Currently playing: Rift & co-op matches." }
        ],
        trinkets: ["🕰️"]
      },
      {
        id: "reading",
        label: "📖 Reading",
        books: [
          { title: "Fiction Pick", color: "book-plum", note: "Currently reading: mystery & fiction shelf." },
          { title: "Cyber Notes", color: "book-teal", note: "Currently reading: cybersecurity & CS notes." }
        ],
        trinkets: ["🌵", "🧸"]
      }
    ];

    const missingImgs = reactive({
      hanni: false,
      jason: false,
      claire: false,
      george: false,
      olivia: false
    });

    const galleryPeople = [
      { key: "jason", name: "Jason Todd", src: "images/jason.jpg", theme: "card-blue", emoji: "🦇", tag: "DC", caption: "Red Hood" },
      { key: "claire", name: "Claire Redfield", src: "images/claire.jpg", theme: "card-pink", emoji: "🔦", tag: "RESIDENT EVIL", caption: "Survivor" },
      { key: "george", name: "George Harrison", src: "images/george.jpg", theme: "card-teal", emoji: "🎸", tag: "MUSIC", caption: "The Beatles" },
      { key: "olivia", name: "Olivia Rodrigo", src: "images/olivia.jpg", theme: "card-sage", emoji: "🎤", tag: "POP / ROCK", caption: "GUTS / SOUR" }
    ];

    // ---------- 3D CSS Card Flip Gallery ----------
    // Add your scanned card image paths to `frontImg` and `backImg` below:
    const cards = [
      {
        id: "poke-1",
        category: "pokemon",
        label: "Pokémon",
        name: "Gengar",
        set: "Scanned Card Slot #1",
        note: "Favorite spooky purple buddy — swap in your scanned Gengar card!",
        frontImg: "",
        backImg: ""
      },
      {
        id: "poke-2",
        category: "pokemon",
        label: "Pokémon",
        name: "Rattata",
        set: "Scanned Card Slot #2",
        note: "Binder cover favorite — replace with your scanned card image.",
        frontImg: "",
        backImg: ""
      },
      {
        id: "lorcana-1",
        category: "lorcana",
        label: "Lorcana",
        name: "Lorcana Card #1",
        set: "Scanned Card Slot #3",
        note: "Add your scanned Lorcana front & back photos here.",
        frontImg: "",
        backImg: ""
      },
      {
        id: "lol-1",
        category: "lol",
        label: "League of Legends",
        name: "LoL Card #1",
        set: "Scanned Card Slot #4",
        note: "Add your scanned League of Legends card photos here.",
        frontImg: "",
        backImg: ""
      }
    ];

    const cardFilters = [
      { id: "all", label: "All" },
      { id: "pokemon", label: "Pokémon" },
      { id: "lorcana", label: "Lorcana" },
      { id: "lol", label: "League of Legends" }
    ];

    const activeCardFilter = ref("all");
    const flippedCards = reactive({});

    const filteredCards = computed(() =>
      cards.filter((c) => activeCardFilter.value === "all" || c.category === activeCardFilter.value)
    );

    function toggleFlip(id) {
      flippedCards[id] = !flippedCards[id];
    }

    // ---------- Private Mailbox ----------
    const mailboxForm = reactive({ name: "", letter: "" });
    const mailboxSending = ref(false);
    const mailboxSuccess = ref("");
    const mailboxError = ref("");

    async function submitLetter() {
      mailboxSuccess.value = "";
      mailboxError.value = "";
      const message = mailboxForm.letter.trim();
      if (!message) return;
      if (!MAILBOX_ENDPOINT) {
        mailboxError.value = "The mailbox isn't connected yet. Please try again later.";
        return;
      }
      const sender = (mailboxForm.name || "Anonymous").trim();
      mailboxSending.value = true;
      try {
        const res = await fetch(MAILBOX_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name: sender, message, _subject: "New letter in Gab's mailbox" })
        });
        if (!res.ok) throw new Error("Delivery failed");
        mailboxForm.name = "";
        mailboxForm.letter = "";
        mailboxSuccess.value = "Letter dropped into Gab's private mailbox! Thank you for writing.";
      } catch (err) {
        mailboxError.value = "Could not drop the letter right now. Please try again later.";
      } finally {
        mailboxSending.value = false;
      }
    }

    return {
      isNight,
      toggleTheme,
      playKnock,
      isPlaying,
      currentTrack,
      toggleCassette,
      nextTrack,
      shelves,
      selectedBook,
      missingImgs,
      galleryPeople,
      cardFilters,
      activeCardFilter,
      filteredCards,
      flippedCards,
      toggleFlip,
      mailboxForm,
      mailboxSending,
      mailboxSuccess,
      mailboxError,
      submitLetter
    };
  }
}).mount("#app");
