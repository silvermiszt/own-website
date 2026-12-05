// Get all the items on the door
const items = document.querySelectorAll(".item");

// The audio tool of the browser (made on the first click)
let audioCtx;

// One "thud" sound that starts at a given time
function thud(startTime) {
  const osc = audioCtx.createOscillator(); // makes the sound wave
  const gain = audioCtx.createGain();      // controls the volume

  osc.type = "triangle";
  // pitch drops quickly, which sounds like a knock on wood
  osc.frequency.setValueAtTime(180, startTime);
  osc.frequency.exponentialRampToValueAtTime(60, startTime + 0.1);

  // volume starts loud and fades out fast
  gain.gain.setValueAtTime(1, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(startTime);
  osc.stop(startTime + 0.12);
}

// Knock knock! (two thuds)
function playKnock() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const now = audioCtx.currentTime;
  thud(now);
  thud(now + 0.18);
}

// Play the knock whenever an item is clicked
items.forEach(function (item) {
  item.addEventListener("click", playKnock);
});
