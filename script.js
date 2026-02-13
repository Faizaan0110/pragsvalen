// Pragati Arcade — Memory Match + Dress-Up Pet (no libs)

// ---------- Navigation ----------
const screens = {
  menu: document.getElementById("screenMenu"),
  memory: document.getElementById("screenMemory"),
  dress: document.getElementById("screenDressUp"),};

const homeBtn = document.getElementById("homeBtn");
const goMemory = document.getElementById("goMemory");
const goDressUp = document.getElementById("goDressUp");

function showScreen(name) {
  Object.values(screens).filter(Boolean).forEach((s) => s.classList.remove("active"));
  if (screens[name]) screens[name].classList.add("active");
  // slight haptic-like feel on mobile (visual only)
  window.scrollTo({ top: 0, behavior: "smooth" });
}

homeBtn.addEventListener("click", () => showScreen("menu"));
goMemory.addEventListener("click", () => {
  showScreen("memory");
  mmNewGame();

});
goDressUp.addEventListener("click", () => {
  showScreen("dress");
  duRender();
});

// ---------- Sound (tiny, cute beeps) ----------
let soundOn = true;
const soundToggle = document.getElementById("soundToggle");

soundToggle.addEventListener("click", () => {
  soundOn = !soundOn;
  soundToggle.textContent = soundOn ? "🔊 Sound: ON" : "🔇 Sound: OFF";
  soundToggle.setAttribute("aria-pressed", String(soundOn));
});

function beep(freq = 440, ms = 70, type = "sine", vol = 0.05) {
  if (!soundOn) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = vol;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    setTimeout(() => {
      o.stop();
      ctx.close();
    }, ms);
  } catch (_) {
    // ignore if blocked
  }
}

// ---------- Memory Match ----------
const mmGrid = document.getElementById("mmGrid");
const mmMovesEl = document.getElementById("mmMoves");
const mmPairsEl = document.getElementById("mmPairs");
const mmTotalPairsEl = document.getElementById("mmTotalPairs");
const mmRestart = document.getElementById("mmRestart");
const mmDifficulty = document.getElementById("mmDifficulty");
const mmTheme = document.getElementById("mmTheme");

const mmWin = document.getElementById("mmWin");
const mmWinText = document.getElementById("mmWinText");
const mmPlayAgain = document.getElementById("mmPlayAgain");
const mmToMenu = document.getElementById("mmToMenu");

mmRestart.addEventListener("click", mmNewGame);
mmDifficulty.addEventListener("change", mmNewGame);
mmTheme.addEventListener("change", mmNewGame);
mmPlayAgain.addEventListener("click", () => {
  mmHideWin();
  mmNewGame();

});
mmToMenu.addEventListener("click", () => {
  mmHideWin();
  showScreen("menu");
});

function mmShowWin(text) {
  mmWinText.textContent = text;
  mmWin.classList.add("show");
  mmWin.setAttribute("aria-hidden", "false");
}
function mmHideWin() {
  mmWin.classList.remove("show");
  mmWin.setAttribute("aria-hidden", "true");
}

const MM_THEMES = {
  animals: ["🐶","🐱","🐻","🐼","🐰","🦊","🐹","🦁","🐸","🐵","🐨","🐯"],
  forest:  ["🦊","🐻","🦌","🦉","🐿️","🐰","🍄","🌲","🌼","🐺","🪵","🦔"],
  ocean:   ["🐳","🐬","🐙","🦀","🐠","🦑","🪼","🐚","⭐","🦈","🐢","🦞"],
  sweet:   ["🍓","🍩","🧁","🍫","🍪","🍒","🍦","🍯","🍬","🍉","🍰","🍇"],
};

const MM_PAIRS_BY_DIFF = { easy: 6, medium: 8, hard: 10 };

let mmState = {
  deck: [],
  flipped: [],
  lock: false,
  moves: 0,
  matchedPairs: 0,
  totalPairs: 8,
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}


// notes shown on matched cards (one note per matched pair, in order)
const MM_MATCH_NOTES = [
  "Your smile is dangerously beautiful. One glance and I almost forgot how to breathe. ",
  "The way you think and express yourself is really something that pulls me even harder towards you",
  "I am really luck to be with you, and I wish to be with you everyday , today tomorrow forever",
  "You are so gorgeous that everytime you send me your photo I privately open and see it when I am alone",
  "Listening to you sing gives goosebumps you cant even imagine",
  "You’re like an error in my program that I choose to ignore, because I want to stay endlessly stuck in the loop of solving you.",
  "I want to keep choosing you again and again and again",
  "One last question",
];
function mmNewGame() {
  const diff = "classic"; // forced
  const theme = "animals"; // forced

  mmHideWin();

  const pairs = 8; // fixed 4x4 grid (8 pairs)
  const pool = MM_THEMES[theme] ?? MM_THEMES.animals;
  const chosen = shuffle(pool).slice(0, pairs);

  const deck = shuffle([...chosen, ...chosen]).map((emoji, idx) => ({
    id: idx,
    emoji,
    flipped: false,
    matched: false,
  }));

  mmState = {
    deck,
    flipped: [],
    lock: false,
    moves: 0,
    matchedPairs: 0,
    totalPairs: pairs,
    matchedNoteIndex: 0,
  };

  mmMovesEl.textContent = "0";
  mmPairsEl.textContent = "0";

  mmTotalPairsEl.textContent = String(pairs);

  // lock options (single 4x4 mode)
  if (mmDifficulty) { mmDifficulty.value = diff; mmDifficulty.disabled = true; }
  if (mmTheme) { mmTheme.value = theme; mmTheme.disabled = true; }

  // grid columns: adapt based on count (keep cute)
  const totalCards = pairs * 2;
  const cols = 4;
  mmGrid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;

  renderMM();
}

function renderMM() {
  mmGrid.innerHTML = "";
  mmState.deck.forEach((card) => {
    const btn = document.createElement("button");
    btn.className = "mm-card" + (card.flipped ? " flipped" : "") + (card.matched ? " matched" : "");
    btn.type = "button";
    btn.setAttribute("aria-label", "Memory card");
    btn.disabled = card.matched;

    btn.innerHTML = `
      <div class="front">✨</div>
      <div class="back">${card.matched && card.note ? card.note : card.emoji}</div>
    `;

    btn.addEventListener("click", () => mmFlip(card.id));
    mmGrid.appendChild(btn);
  });
}

function mmFlip(cardId) {
  if (mmState.lock) return;

  const card = mmState.deck.find((c) => c.id === cardId);
  if (!card || card.matched || card.flipped) return;

  card.flipped = true;
  mmState.flipped.push(cardId);
  beep(650, 60, "triangle", 0.04);
  renderMM();

  if (mmState.flipped.length === 2) {
    mmState.moves += 1;
    mmMovesEl.textContent = String(mmState.moves);

    const [aId, bId] = mmState.flipped;
    const a = mmState.deck.find((c) => c.id === aId);
    const b = mmState.deck.find((c) => c.id === bId);

    if (!a || !b) return;

    if (a.emoji === b.emoji) {
      // match
      a.matched = true;
      b.matched = true;
            // assign a note to this matched pair
      const noteText = MM_MATCH_NOTES[mmState.matchedNoteIndex] || `Note ${mmState.matchedNoteIndex + 1}`;
      a.note = noteText;
      b.note = noteText;
      mmState.matchedNoteIndex += 1;
mmState.flipped = [];
      mmState.matchedPairs += 1;

      mmPairsEl.textContent = String(mmState.matchedPairs);
      beep(880, 80, "sine", 0.06);
      beep(990, 90, "sine", 0.05);

      if (mmState.matchedPairs === mmState.totalPairs) {
        // win
        const msg = "Pragati Will you be my Valentines?";
        setTimeout(() => {
          beep(523, 90, "sine", 0.05);
          beep(659, 90, "sine", 0.05);
          beep(784, 120, "sine", 0.05);
          mmShowWin("Pragati Will you be my Valentine?");
        }, 250);
      }
    } else {
      // mismatch
      mmState.lock = true;
      beep(220, 70, "square", 0.03);
      setTimeout(() => {
        a.flipped = false;
        b.flipped = false;
        mmState.flipped = [];
        mmState.lock = false;
        renderMM();
      }, 650);
    }
  }
}

// ---------- Dress-Up Pet (Sticker Asset Layering) ----------
const duBgImg = document.getElementById("duBgImg");
const duPetImg = document.getElementById("duPetImg");
const duAccWrap = document.getElementById("duAccWrap");
const duNameTag = document.getElementById("duNameTag");
const duStage = document.getElementById("duStage");

const duBody = document.getElementById("duBody");
const duAccent = document.getElementById("duAccent");
const duFur = document.getElementById("duFur");
const duFurVal = document.getElementById("duFurVal");

const duTag = document.getElementById("duTag");
const duDownload = document.getElementById("duDownload");
const duReset = document.getElementById("duReset");
const duRandom = document.getElementById("duRandom");

const duAccX = document.getElementById("duAccX");
const duAccY = document.getElementById("duAccY");
const duAccS = document.getElementById("duAccS");
const duAccR = document.getElementById("duAccR");
const duAccXVal = document.getElementById("duAccXVal");
const duAccYVal = document.getElementById("duAccYVal");
const duAccSVal = document.getElementById("duAccSVal");
const duAccRVal = document.getElementById("duAccRVal");

const duAccXNum = document.getElementById("duAccXNum");
const duAccYNum = document.getElementById("duAccYNum");
const duAccSNum = document.getElementById("duAccSNum");
const duAccRNum = document.getElementById("duAccRNum");

const duAccXMinus = document.getElementById("duAccXMinus");
const duAccXPlus  = document.getElementById("duAccXPlus");
const duAccYMinus = document.getElementById("duAccYMinus");
const duAccYPlus  = document.getElementById("duAccYPlus");
const duAccSMinus = document.getElementById("duAccSMinus");
const duAccSPlus  = document.getElementById("duAccSPlus");
const duAccRMinus = document.getElementById("duAccRMinus");
const duAccRPlus  = document.getElementById("duAccRPlus");

const duPetBtns = [...document.querySelectorAll("[data-pet]")];
const duAccBtns = [...document.querySelectorAll("[data-acc]")];
const duBgBtns  = [...document.querySelectorAll("[data-bg]")];

const DU_ASSET_BASE = "./assets/real";

function duAssetPath(folder, name) {
  return `${DU_ASSET_BASE}/${folder}/${name}.png`;
}

function duSetActive(list, predicate) {
  list.forEach((b) => b.classList.toggle("active", predicate(b)));
}

// ---- State ----
let duState = {
  pet: "cat",
  bg: "pink",
  tag: duTag?.value || "Pragati 💛",
  // multi accessories:
  accessories: ["bow"],            // selected
  activeAccessory: "bow",          // which one sliders edit
  // per-accessory transforms
  accAdjustBy: { bow: { x: 0, y: 0, s: 100, r: 0 } },
  colors: {
    body: duBody?.value || "#ffd6e7",
    accent: duAccent?.value || "#7c5cff",
    furHue: Number(duFur?.value ?? 0),
  },
};

// Small positioning tweaks so accessories sit nicer.
const DU_ACC_BASE = {
  cat:   { bow:{x:-3,y:8,s:0.95}, crown:{x:0,y:2,s:0.95}, glasses:{x:0,y:12,s:0.95}, flower:{x:3,y:8,s:0.95} },
  bear:  { bow:{x:-3,y:9,s:0.95}, crown:{x:0,y:3,s:0.95}, glasses:{x:0,y:13,s:0.95}, flower:{x:3,y:9,s:0.95} },
  bunny: { bow:{x:-3,y:6,s:0.95}, crown:{x:0,y:0,s:0.95}, glasses:{x:0,y:11,s:0.95}, flower:{x:3,y:6,s:0.95} },
  fox:   { bow:{x:-3,y:8,s:0.95}, crown:{x:0,y:2,s:0.95}, glasses:{x:0,y:12,s:0.95}, flower:{x:3,y:8,s:0.95} },
};

function duGetAccBase(pet, acc) {
  return (DU_ACC_BASE[pet] && DU_ACC_BASE[pet][acc]) ? DU_ACC_BASE[pet][acc] : { x: 0, y: 8, s: 0.95 };
}

function duHexToHueDeg(hex) {
  if (!hex || typeof hex !== "string") return 0;
  const m = hex.trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d === 0) h = 0;
  else if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  return h;
}

function duEnsureAccAdjust(acc) {
  duState.accAdjustBy = duState.accAdjustBy || {};
  if (!duState.accAdjustBy[acc]) duState.accAdjustBy[acc] = { x: 0, y: 0, s: 100, r: 0 };
}

function duGetActiveAcc() {
  const active = duState.activeAccessory;
  if (active && duState.accessories.includes(active)) return active;
  return duState.accessories[0] || null;
}

function duUpdateSliderUI() {
  const active = duGetActiveAcc();
  duState.activeAccessory = active;

  const disabled = !active;
  [duAccX, duAccY, duAccS, duAccR, duAccXNum, duAccYNum, duAccSNum, duAccRNum, duAccXMinus, duAccXPlus, duAccYMinus, duAccYPlus, duAccSMinus, duAccSPlus, duAccRMinus, duAccRPlus].forEach((el) => { if (el) el.disabled = disabled; });

  if (!active) {
    if (duAccXVal) duAccXVal.textContent = "-";
    if (duAccYVal) duAccYVal.textContent = "-";
    if (duAccSVal) duAccSVal.textContent = "-";
    if (duAccRVal) duAccRVal.textContent = "-";
    return;
  }

  duEnsureAccAdjust(active);
  const adj = duState.accAdjustBy[active];

  if (duAccX) duAccX.value = String(adj.x ?? 0);
  if (duAccXNum) duAccXNum.value = String(adj.x ?? 0);
  if (duAccY) duAccY.value = String(adj.y ?? 0);
  if (duAccYNum) duAccYNum.value = String(adj.y ?? 0);
  if (duAccS) duAccS.value = String(adj.s ?? 100);
  if (duAccSNum) duAccSNum.value = String(adj.s ?? 100);
  if (duAccR) duAccR.value = String(adj.r ?? 0);
  if (duAccRNum) duAccRNum.value = String(adj.r ?? 0);

  if (duAccXVal) duAccXVal.textContent = `${adj.x ?? 0}%`;
  if (duAccYVal) duAccYVal.textContent = `${adj.y ?? 0}%`;
  if (duAccSVal) duAccSVal.textContent = `${adj.s ?? 100}%`;
  if (duAccRVal) duAccRVal.textContent = `${adj.r ?? 0}°`;
}

function duApplyAccessoryTransforms() {
  if (!duAccWrap) return;
  const pet = duState.pet;
  const imgs = [...duAccWrap.querySelectorAll("img[data-acc-img]")];

  imgs.forEach((img) => {
    const acc = img.getAttribute("data-acc-img");
    const base = duGetAccBase(pet, acc);
    duEnsureAccAdjust(acc);
    const adj = duState.accAdjustBy[acc];

    const tx = (base.x || 0) + (adj.x || 0);
    const ty = (base.y || 0) + (adj.y || 0);
    const sc = (base.s || 0.95) * ((adj.s || 100) / 100);
    const rot = (adj.r || 0);

    img.style.transform = `translateX(${tx}%) translateY(${ty}%) rotate(${rot}deg) scale(${sc})`;
  });
}

function duRenderAccessories() {
  if (!duAccWrap) return;

  duAccWrap.innerHTML = "";

  const list = (duState.accessories || []).filter((a) => a && a !== "none");
  list.forEach((acc) => {
    const img = document.createElement("img");
    img.alt = "Accessory";
    img.className = "du-acc";
    img.setAttribute("data-acc-img", acc);
    img.src = duAssetPath("accessories", acc);
    duAccWrap.appendChild(img);
  });

  duApplyAccessoryTransforms();
}

function duApplyColors() {
  if (!duStage) return;

  duState.colors = duState.colors || {
    body: duBody?.value || "#ffd6e7",
    accent: duAccent?.value || "#7c5cff",
    furHue: Number(duFur?.value ?? 0),
  };

  duStage.style.setProperty("--du-body", duState.colors.body || "#ffd6e7");
  duStage.style.setProperty("--du-accent", duState.colors.accent || "#7c5cff");

  // Fur Hue = hue shift of the pet PNG (single slider)
  const hue = Number((duState.colors && duState.colors.furHue) ?? (duFur?.value ?? 0)) || 0;
  duStage.style.setProperty("--du-fur-hue", `${hue}deg`);

  // sync Fur Hue UI
  if (duFur) duFur.value = String(hue);
  if (duFurVal) duFurVal.textContent = `${hue}°`;
// keep body overlay masked to pet silhouette (CSS)
  const petSrc = duAssetPath("pets", duState.pet);
  duStage.style.setProperty("--du-pet-mask", `url("${petSrc}")`);
}

function duRender() {
  // images
  if (duBgImg) duBgImg.src = duAssetPath("backgrounds", duState.bg);
  if (duPetImg) duPetImg.src = duAssetPath("pets", duState.pet);

  // tag
  duState.tag = duTag?.value || duState.tag || "Pragati 💛";
  if (duNameTag) duNameTag.textContent = duState.tag;

  // active buttons
  duSetActive(duPetBtns, (b) => b.dataset.pet === duState.pet);
  duSetActive(duBgBtns,  (b) => b.dataset.bg === duState.bg);

  // accessory active states (multi)
  duSetActive(duAccBtns, (b) => {
    const acc = b.dataset.acc;
    if (acc === "none") return (duState.accessories || []).length === 0;
    return (duState.accessories || []).includes(acc);
  });

  duApplyColors();
  duRenderAccessories();
  duUpdateSliderUI();
}

function duBind() {
  // Pet
  duPetBtns.forEach((b) => b.addEventListener("click", () => {
    duState.pet = b.dataset.pet;
    // keep base transforms updated (per pet)
    duRender();
    beep(660, 60, "triangle", 0.05);
  }));

  // Background
  duBgBtns.forEach((b) => b.addEventListener("click", () => {
    duState.bg = b.dataset.bg;
    duRender();
    beep(520, 60, "sine", 0.05);
  }));

  // Accessories (multi select, none clears all)
  duAccBtns.forEach((b) => b.addEventListener("click", () => {
    const acc = b.dataset.acc;

    duState.accessories = duState.accessories || [];
    if (acc === "none") {
      duState.accessories = [];
      duState.activeAccessory = null;
      duRender();
      beep(420, 60, "sine", 0.05);
      return;
    }

    const idx = duState.accessories.indexOf(acc);
    if (idx >= 0) {
      duState.accessories.splice(idx, 1);
      // if removed the active, move active to another
      if (duState.activeAccessory === acc) duState.activeAccessory = duState.accessories[0] || null;
    } else {
      duState.accessories.push(acc);
      duState.activeAccessory = acc;
      duEnsureAccAdjust(acc);
    }

    duRender();
    beep(720, 60, "square", 0.05);
  }));

  // Colors
  duBody?.addEventListener("input", () => { duState.colors.body = duBody.value; duApplyColors(); });
  duAccent?.addEventListener("input", () => { duState.colors.accent = duAccent.value; duApplyColors(); });
  duFur?.addEventListener("input", () => {
    duState.colors.furHue = Number(duFur.value ?? 0) || 0;
    if (duFurVal) duFurVal.textContent = `${duState.colors.furHue}°`;
    duApplyColors();
  });

  // Tag
  duTag?.addEventListener("input", () => {
    duState.tag = duTag.value;
    if (duNameTag) duNameTag.textContent = duState.tag;
  });

  
// Sliders + number input + +/- (edit current active accessory)
function duCoerceRange(rangeEl, v) {
  if (!rangeEl) return;
  const num = Number(v);
  if (!Number.isFinite(num)) return;

  // expand slider bounds dynamically so there's effectively no hard limit
  const min = Number(rangeEl.min ?? 0);
  const max = Number(rangeEl.max ?? 0);
  if (Number.isFinite(min) && num < min) rangeEl.min = String(num);
  if (Number.isFinite(max) && num > max) rangeEl.max = String(num);

  rangeEl.value = String(num);
}

const applyAdjFromUI = () => {
  const active = duGetActiveAcc();
  if (!active) return;

  duEnsureAccAdjust(active);

  const x = Number(duAccX?.value ?? 0);
  const y = Number(duAccY?.value ?? 0);
  const s = Number(duAccS?.value ?? 100);
  const r = Number(duAccR?.value ?? 0);

  duState.accAdjustBy[active] = { x, y, s, r };

  // sync number fields
  if (duAccXNum) duAccXNum.value = String(x);
  if (duAccYNum) duAccYNum.value = String(y);
  if (duAccSNum) duAccSNum.value = String(s);
  if (duAccRNum) duAccRNum.value = String(r);

  // sync readouts
  if (duAccXVal) duAccXVal.textContent = `${x}%`;
  if (duAccYVal) duAccYVal.textContent = `${y}%`;
  if (duAccSVal) duAccSVal.textContent = `${s}%`;
  if (duAccRVal) duAccRVal.textContent = `${r}°`;

  duApplyAccessoryTransforms();
};

// range -> state
duAccX?.addEventListener("input", applyAdjFromUI);
duAccY?.addEventListener("input", applyAdjFromUI);
duAccS?.addEventListener("input", applyAdjFromUI);
duAccR?.addEventListener("input", applyAdjFromUI);

// number -> range -> state
duAccXNum?.addEventListener("input", () => { duCoerceRange(duAccX, duAccXNum.value); applyAdjFromUI(); });
duAccYNum?.addEventListener("input", () => { duCoerceRange(duAccY, duAccYNum.value); applyAdjFromUI(); });
duAccSNum?.addEventListener("input", () => { duCoerceRange(duAccS, duAccSNum.value); applyAdjFromUI(); });
duAccRNum?.addEventListener("input", () => { duCoerceRange(duAccR, duAccRNum.value); applyAdjFromUI(); });

// +/- buttons (step = 1 for precise nudges)
const bump = (rangeEl, numEl, delta) => {
  const cur = Number(rangeEl?.value ?? numEl?.value ?? 0);
  const next = (Number.isFinite(cur) ? cur : 0) + delta;
  if (numEl) numEl.value = String(next);
  duCoerceRange(rangeEl, next);
  applyAdjFromUI();
};

duAccXMinus?.addEventListener("click", () => bump(duAccX, duAccXNum, -1));
duAccXPlus?.addEventListener("click",  () => bump(duAccX, duAccXNum, +1));
duAccYMinus?.addEventListener("click", () => bump(duAccY, duAccYNum, -1));
duAccYPlus?.addEventListener("click",  () => bump(duAccY, duAccYNum, +1));
duAccSMinus?.addEventListener("click", () => bump(duAccS, duAccSNum, -1));
duAccSPlus?.addEventListener("click",  () => bump(duAccS, duAccSNum, +1));
duAccRMinus?.addEventListener("click", () => bump(duAccR, duAccRNum, -1));
duAccRPlus?.addEventListener("click",  () => bump(duAccR, duAccRNum, +1));

  // Reset
  duReset?.addEventListener("click", () => {
    duState = {
      pet: "cat",
      bg: "pink",
      tag: "Pragati 💛",
      accessories: ["bow"],
      activeAccessory: "bow",
      accAdjustBy: { bow: { x: 0, y: 0, s: 100, r: 0 } },
      colors: {
        body: "#ffd6e7",
        accent: "#7c5cff",
        furHue: 0,
      },
    };

    if (duTag) duTag.value = duState.tag;
    if (duBody) duBody.value = duState.colors.body;
    if (duAccent) duAccent.value = duState.colors.accent;
    if (duFur) duFur.value = String(duState.colors.furHue ?? 0);
    if (duFurVal) duFurVal.textContent = `${Number(duState.colors.furHue ?? 0)}°`;

    duRender();
    beep(360, 80, "sine", 0.05);
  });

  // Random
  duRandom?.addEventListener("click", () => {
    const pets = ["bear", "cat", "bunny", "fox"];
    const bgs = ["pink", "sky", "mint", "night"];
    const accs = ["bow", "crown", "glasses", "flower"];
    const rand = (a) => a[Math.floor(Math.random() * a.length)];

    duState.pet = rand(pets);
    duState.bg = rand(bgs);

    // random colors
    duState.colors = duState.colors || {};
    duState.colors.body = duState.colors.body || "#ffd6e7";
    duState.colors.accent = duState.colors.accent || "#7c5cff";
    duState.colors.furHue = Math.floor(Math.random() * 361);
    if (duFur) duFur.value = String(duState.colors.furHue);
    if (duFurVal) duFurVal.textContent = `${duState.colors.furHue}°`;

    // choose 1-3 accessories randomly
    const count = 1 + Math.floor(Math.random() * 3);
    const chosen = [];
    const pool = [...accs];
    while (chosen.length < count && pool.length) {
      chosen.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    duState.accessories = chosen;
    duState.activeAccessory = chosen[0] || null;
    duState.accAdjustBy = duState.accAdjustBy || {};
    chosen.forEach((a) => duEnsureAccAdjust(a));

    duRender();
    beep(820, 80, "triangle", 0.05);
  });

  // Download
  duDownload?.addEventListener("click", async () => {
    beep(880, 80, "sine", 0.05);

    const size = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const load = (src) => new Promise((resolve, reject) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

    try {
      const bg  = await load(duBgImg?.src);
      const pet = await load(duPetImg?.src);

      // draw bg (cover)
      if (bg) {
        const iw = bg.width, ih = bg.height;
        const scale = Math.max(size / iw, size / ih);
        const nw = iw * scale, nh = ih * scale;
        const dx = (size - nw) / 2, dy = (size - nh) / 2;
        ctx.drawImage(bg, dx, dy, nw, nh);
      } else {
        ctx.fillStyle = "#ffd6e7";
        ctx.fillRect(0, 0, size, size);
      }

      // draw pet (contain) + apply colors (Body/Accent/Fur hue)
      const margin = 40;
      const box = { x: margin, y: margin + 60, w: size - margin * 2, h: size - margin * 2 - 60 };

      if (pet) {
        const iw = pet.width, ih = pet.height;
        const scale = Math.min(box.w / iw, box.h / ih);
        const nw = iw * scale, nh = ih * scale;
        const dx = box.x + (box.w - nw) / 2;
        const dy = box.y + (box.h - nh) / 2 + (size * 0.08); // mimic translateY(8%)

        const colors = duState.colors || {};
        const accent = colors.accent || "#7c5cff";
        const body = colors.body || "#ffd6e7";
        const furHue = Number(colors.furHue ?? 0) || 0;

        // Accent glow (subtle)
        ctx.save();
        ctx.shadowColor = accent;
        ctx.shadowBlur = 28;
        ctx.filter = `hue-rotate(${furHue}deg)`;
        ctx.drawImage(pet, dx, dy, nw, nh);
        ctx.restore();

        // Base pet with fur hue
        ctx.save();
        ctx.filter = `hue-rotate(${furHue}deg)`;
        ctx.drawImage(pet, dx, dy, nw, nh);
        ctx.restore();

        // Body tint overlay (masked to pet alpha via offscreen canvas)
        try {
          const t = document.createElement("canvas");
          t.width = Math.max(1, Math.floor(nw));
          t.height = Math.max(1, Math.floor(nh));
          const tctx = t.getContext("2d");
          tctx.filter = `hue-rotate(${furHue}deg)`;
          tctx.drawImage(pet, 0, 0, t.width, t.height);
          tctx.globalCompositeOperation = "source-in";
          tctx.fillStyle = body;
          tctx.fillRect(0, 0, t.width, t.height);

          ctx.save();
          ctx.globalAlpha = 0.22;
          ctx.drawImage(t, dx, dy, nw, nh);
          ctx.restore();
        } catch (_) {}
      }

      // draw accessories (contain + adjustable transform)
      const selected = (duState.accessories || []).filter((a) => a && a !== "none");
      for (const accName of selected) {
        const accImgEl = duAccWrap?.querySelector(`img[data-acc-img="${accName}"]`);
        const acc = await load(accImgEl?.src || duAssetPath("accessories", accName));
        if (!acc) continue;

        const iw = acc.width, ih = acc.height;

        const base = duGetAccBase(duState.pet, accName);
        duEnsureAccAdjust(accName);
        const adj = duState.accAdjustBy[accName];

        const tx = (base.x || 0) + (adj.x || 0);
        const ty = (base.y || 0) + (adj.y || 0);
        const sc = (base.s || 0.95) * ((adj.s || 100) / 100);
        const rot = (adj.r || 0) * Math.PI / 180;

        const scale = Math.min(box.w / iw, box.h / ih) * sc;
        const nw = iw * scale, nh = ih * scale;
        const cx = box.x + box.w / 2 + (tx / 100) * nw;
        const cy = box.y + box.h / 2 + (ty / 100) * nh;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.drawImage(acc, -nw / 2, -nh / 2, nw, nh);
        ctx.restore();
      }

      // tag
      const tag = (duTag?.value || duState.tag || "Pragati 💛").trim();
      if (tag) {
        const padX = 26, padY = 14;
        ctx.save();
        ctx.font = "bold 46px system-ui, -apple-system, Segoe UI, Roboto, Arial";
        const w = ctx.measureText(tag).width;
        const boxW = w + padX * 2;
        const boxH = 58 + padY;
        const x = (size - boxW) / 2;
        const y = 18;

        // pill bg
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = "#000";
        duRoundRect(ctx, x, y, boxW, boxH, 999);
        ctx.fill();

        // text
        ctx.globalAlpha = 0.94;
        ctx.fillStyle = "#fff";
        ctx.fillText(tag, x + padX, y + 60);

        ctx.restore();
      }

      // export
      const a = document.createElement("a");
      a.download = "pragati-arcade-pet.png";
      a.href = canvas.toDataURL("image/png");
      a.click();
    } catch (e) {
      console.error(e);
      alert("Download failed. Try again.");
    }
  });
}

// small helper used by download
function duRoundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// init dress-up bindings once
duBind();
duRender();
