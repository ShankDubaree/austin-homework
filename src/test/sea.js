// Christmas sea creatures Austin collects in the nightly tests: one for every question he gets right,
// plus a special Golden Star Puffer for a night with full marks.
// All art is emoji (older emoji only, so they show on Fire tablets) or tiny SVGs drawn here,
// with festive hats (emoji overlay) and colour twists. No downloaded pictures.

export const CREATURES = [
  { id: "tropical", name: "Finn the Elf Fish", emoji: "🐠", hat: "🎄" },
  { id: "octopus", name: "Ollie the Santa Octopus", emoji: "🐙", hat: "🎅" },
  { id: "crab", name: "Snappy the Santa Claus Crab", emoji: "🦀", hat: "🎅" },
  { id: "starfish", name: "Twinkle the Gingerbread Starfish", svg: "star", color: "#c47a2c", icing: true },
  { id: "dolphin", name: "Flip the Reindeer Dolphin", emoji: "🐬", hat: "⭐" },
  { id: "turtle", name: "Shelly the Christmas Tree Turtle", emoji: "🐢", hat: "🎄" },
  { id: "jelly", name: "Wobble the Snowflake Jellyfish", svg: "jelly", color: "#c5eeff", hat: "❄️" },
  { id: "whale", name: "Spout the Rudolph Whale", emoji: "🐳", hat: "⭐" },
  { id: "shrimp", name: "Tiny the Candy Cane Shrimp", emoji: "🦐", hat: "🎄" },
  { id: "fish", name: "Splash the Holly Fish", emoji: "🐟", hat: "🎄" },
  { id: "shark", name: "Chomp the Christmas Shark", emoji: "🦈", hat: "🎅" },
  { id: "squid", name: "Inky the Stocking Squid", emoji: "🦑", hat: "🎁" },
  { id: "lobster", name: "Clawdia the Festive Lobster", emoji: "🦞", hat: "🎅" },
  { id: "shell", name: "Swirl the Bauble Shell", emoji: "🐚", hat: "⭐" },
  { id: "penguin", name: "Pip the Christmas Penguin", emoji: "🐧", hat: "🎅" },
  { id: "bluewhale", name: "Big Blue the Jingle Whale", emoji: "🐋", hat: "⭐" },
  { id: "purplestar", name: "Violet the Icing Starfish", svg: "star", color: "#b57bff", icing: true },
  { id: "bluetang", name: "Bubbles the Ice Fish", emoji: "🐠", hue: 160, hat: "❄️" },
  { id: "greenocto", name: "Ziggy the Elf Octopus", emoji: "🐙", hue: 100, hat: "🎄" },
  { id: "moonjelly", name: "Glow the Frosty Jelly", svg: "jelly", color: "#b8f0ff", hat: "❄️" },
  { id: "bluecrab", name: "Bella the Snow Crab", emoji: "🦀", hue: 200, hat: "❄️" },
  { id: "pinkdolphin", name: "Rosie the Candy Dolphin", emoji: "🐬", hue: 290, hat: "🎁" },
  { id: "goldfish", name: "Goldie the Bauble Fish", emoji: "🐟", hue: 180, hat: "⭐" },
  { id: "seaturtle", name: "Sunny the Present Turtle", emoji: "🐢", hue: 50, hat: "🎁" },
  { id: "redstar", name: "Ruby the Holly Starfish", svg: "star", color: "#c41e3a" },
  { id: "purplesquid", name: "Captain Twinkle Squid", emoji: "🦑", hue: 240, hat: "⭐" },
  { id: "glowshrimp", name: "Glimmer the Fairy Light Shrimp", emoji: "🦐", hue: 120, glow: true, hat: "⭐" },
  { id: "greenjelly", name: "Jiggle the Holly Jellyfish", svg: "jelly", color: "#3cb371", hat: "🎄" },
  { id: "pinkshell", name: "Pearl the Christmas Shell", emoji: "🐚", hue: 300, hat: "🎄" },
  { id: "mintwhale", name: "Misty the Mint Whale", emoji: "🐳", hue: 120, hat: "🎄" },
  { id: "lanternshark", name: "Sparky the Starlight Shark", emoji: "🦈", glow: true, hat: "🌟" },
];

// The full-marks bonus. Only ever given by unlockSpecial(), never by a normal answer.
export const SPECIAL = { id: "golden-puffer", name: "Sparkle the Golden Star Puffer", emoji: "🐡", special: true, hat: "🎅" };

export function creatureById(id) {
  return id === SPECIAL.id ? SPECIAL : CREATURES.find((c) => c.id === id) || null;
}

// Who comes next: the first friend he hasn't met yet. Once he has them all,
// the one he has fewest of (so the collection keeps growing evenly).
export function pickNext(counts = {}, pool = CREATURES) {
  let best = null;
  for (const c of pool) {
    const n = counts[c.id] || 0;
    if (n === 0) return c;
    if (!best || n < (counts[best.id] || 0)) best = c;
  }
  return best;
}

// Pure: add one of a creature to a collection { counts, order } and return the new one.
export function addTo(data, id) {
  const counts = { ...(data.counts || {}) };
  const order = (data.order || []).slice();
  counts[id] = (counts[id] || 0) + 1;
  if (!order.includes(id)) order.push(id);
  return { counts, order };
}

// Pictures. size is in px.
function svgArt(c, size) {
  if (c.svg === "star") {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 19 : 46, a = (Math.PI / 5) * i - Math.PI / 2;
      pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`);
    }
    const stroke = c.icing ? "#fff8e8" : "#0b1b4a";
    const face = c.icing ? "#5a3310" : "#0b1b4a";
    return `<svg class="sea-svg" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts.join(" ")}" fill="${c.color}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/><circle cx="42" cy="46" r="4" fill="${face}"/><circle cx="58" cy="46" r="4" fill="${face}"/><path d="M42 58 Q50 65 58 58" stroke="${face}" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;
  }
  return `<svg class="sea-svg" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="${c.color}" stroke-width="5" stroke-linecap="round"><path d="M30 55 q-6 10 0 20 t0 20"/><path d="M45 57 q-6 10 0 20 t0 20"/><path d="M58 57 q6 10 0 20 t0 20"/><path d="M72 55 q6 10 0 20 t0 20"/></g><path d="M16 58 Q16 14 50 14 Q84 14 84 58 Z" fill="${c.color}" stroke="#0b1b4a" stroke-width="4" stroke-linejoin="round"/><circle cx="40" cy="40" r="4.5" fill="#0b1b4a"/><circle cx="60" cy="40" r="4.5" fill="#0b1b4a"/><path d="M42 49 Q50 55 58 49" stroke="#0b1b4a" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;
}
export function creatureArt(c, size = 56) {
  let art;
  if (c.svg) {
    art = svgArt(c, size);
  } else {
    const style = [`font-size:${Math.round(size * 0.86)}px`];
    if (c.hue) style.push(`filter:hue-rotate(${c.hue}deg) saturate(1.3)`);
    if (c.glow) style.push("filter:drop-shadow(0 0 6px #ffe066) drop-shadow(0 0 12px #ffd65a)");
    if (c.special) style.push("filter:sepia(1) saturate(4) hue-rotate(-12deg) drop-shadow(0 0 8px #ffe066)");
    art = `<span class="sea-emoji" style="${style.join(";")}" aria-hidden="true">${c.emoji}</span>`;
  }
  const hat = c.hat || "";
  if (!hat) return art;
  const hatSize = Math.round(size * 0.4);
  return `<span class="sea-wrap" style="width:${size}px;height:${Math.round(size * 1.08)}px" aria-hidden="true">${art}<span class="sea-hat" style="font-size:${hatSize}px">${hat}</span></span>`;
}

// ---- Saved on this device (localStorage), its own key ----
const KEY = "austin-sea";
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
    return { counts: d.counts || {}, order: d.order || [] };
  } catch (e) { return { counts: {}, order: [] }; }
}
function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }

// One creature for one right answer. Returns { creature, isNew }.
export function unlockNext() {
  const d = load();
  const creature = pickNext(d.counts);
  const isNew = !d.counts[creature.id];
  save(addTo(d, creature.id));
  return { creature, isNew };
}
export function unlockSpecial() {
  const d = load();
  const isNew = !d.counts[SPECIAL.id];
  save(addTo(d, SPECIAL.id));
  return { creature: SPECIAL, isNew };
}
// Everything collected so far, Golden Star Puffer first, then in the order he found them.
export function collection() {
  const d = load();
  const ids = d.order.filter((id) => creatureById(id));
  ids.sort((a, b) => (b === SPECIAL.id) - (a === SPECIAL.id));
  return ids.map((id) => ({ creature: creatureById(id), count: d.counts[id] || 0 }));
}

// ---- Weekly fresh start for the collection ----
// Every Saturday (the tablet's own clock and time zone) the collection starts again.
// The week is named after its Saturday, e.g. "week-2026-10-10". The first time a device
// sees a new week name, the sea collection (including Golden Star Puffers) is emptied and the
// name is remembered, so it happens once a week. Nothing else is touched: night ticks,
// practice scores and handwriting stars stay.

// The most recent Saturday on or before `now`, in local time.
export function weekId(now = new Date()) {
  const daysSinceSat = (now.getDay() + 1) % 7; // Sat 0, Sun 1, ... Fri 6
  const sat = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceSat);
  const pad = (n) => String(n).padStart(2, "0");
  return `week-${sat.getFullYear()}-${pad(sat.getMonth() + 1)}-${pad(sat.getDate())}`;
}
// Call on load and whenever the Test screen opens. Returns true if it cleared the collection.
export function weeklyReset(now = new Date()) {
  return resetOnce(weekId(now));
}
const RESET_KEY = "austin-sea-reset";
export function resetOnce(id) {
  if (!id) return false;
  try {
    if (localStorage.getItem(RESET_KEY) === id) return false;
    localStorage.removeItem(KEY);
    localStorage.setItem(RESET_KEY, id);
    return true;
  } catch (e) { return false; }
}
