// Nightly tests: share this week's practice content out across Monday to Thursday.
// Pure functions (no screen, no storage) so they are easy to unit test.
//
// Each night gets the same mix of questions. Items are handed out in list order, so
// every item is used once before anything is used again. Things only repeat when a
// list is too short to fill all four nights. Because it works straight from the lists
// in main.js, the nights change automatically when the weekly spellings change.

export const NIGHTS = ["Monday", "Tuesday", "Wednesday", "Thursday"];

// How many questions of each kind go into one night.
// 5 spellings a night: with 10 words, Monday & Wednesday get words 1-5, Tuesday & Thursday words 6-10.
// Sums: 3 a night handed out in order, so 10 sums cover all four nights (Thursday wraps to the first two).
// Continents and handwriting were taken out of the nightly tests (Nov 2026); they stay in Practice.
export const PER_NIGHT = { spell: 5, maths: 3, command: 1, noun: 1, suffix: 1, join: 1 };
// Handwriting letters per night (picked from that night's spelling words, see below).
export const HW_PER_NIGHT = 2;

// The order Austin meets them in. Grammar is one section made of the four grammar kinds.
export const SECTIONS = [
  { id: "spell", name: "Spellings", kinds: ["spell"] },
  { id: "maths", name: "Maths", kinds: ["maths"] },
  { id: "grammar", name: "Grammar hunt", kinds: ["command", "noun", "suffix", "join"] },
];

// Split one list across the nights. Night n takes the next `perNight` items, wrapping
// back to the start only once the list runs out. A night never gets the same item twice
// (if the list is shorter than perNight, that night just gets every item once).
export function splitAcrossNights(items, perNight, nights = NIGHTS.length) {
  const list = Array.isArray(items) ? items : [];
  const take = Math.min(perNight, list.length);
  const out = [];
  for (let night = 0; night < nights; night++) {
    const picks = [];
    for (let k = 0; k < take; k++) picks.push(list[(night * take + k) % list.length]);
    out.push(picks);
  }
  return out;
}

// Handwriting letters to trace, tied to each night's spelling words: first the first
// letters of the words ("h" for have), then other letters in the words. A letter used on
// an earlier night is skipped while there are fresh ones, so nights get different letters.
// Falls back to any letter we have shapes for if the words don't give enough.
// Returns per night: [{ letter: "h", word: "have" }, ...]
export function handwritingLetters(spellByNight, available, perNight = HW_PER_NIGHT) {
  const known = new Set(available || []);
  const used = new Set();
  return spellByNight.map((words) => {
    const candidates = [];
    const add = (ch, word) => { /* capitals (Tuesday) trace as lowercase shapes */ const letter = String(ch).toLowerCase(); if (known.has(letter) && !candidates.some((c) => c.letter === letter)) candidates.push({ letter, word }); };
    for (const w of words) add(String(w)[0], w);
    for (const w of words) for (const ch of String(w)) add(ch, w);
    for (const l of available || []) add(l, null);
    const fresh = candidates.filter((c) => !used.has(c.letter));
    const picks = [...fresh, ...candidates.filter((c) => used.has(c.letter))].slice(0, perNight);
    picks.forEach((c) => used.add(c.letter));
    return picks;
  });
}

// content: { spell: [...words], maths: [...], world: [...], command: [...], noun: [...], suffix: [...], join: [...],
//            letters: [...letters we have handwriting shapes for] }
// Returns one plan per night: { name, spell: [...], hw: [...], maths: [...], ... }
// Handwriting is no longer part of the nightly tests, so plan.hw is only filled in when asked
// for ({ handwriting: true }); handwritingLetters is kept for that and its own tests.
// Weekly modes (week of 14 Dec 2026 had no spellings):
//   content.english: "apostrophe" -> content.contract / content.expand replace the spellings
//                    (2 of each a night, so 4 apostrophe questions a night). Anything else = spellings.
//   content.mathsMode: "shapes" -> content.shapes replaces the sums (2 shapes a night). Anything else = sums.
// A normal spelling / sums week comes back by leaving these out.
export const APOSTROPHE_PER_NIGHT = 2;
export const SHAPES_PER_NIGHT = 2;
export const SHAPE_PARTS = ["name", "sides", "vertices"];

export function planNights(content, perNight = PER_NIGHT, { handwriting = false } = {}) {
  const apostrophe = content.english === "apostrophe";
  const shapes = content.mathsMode === "shapes";
  const split = {};
  for (const kind of Object.keys(perNight)) {
    if (apostrophe && kind === "spell") continue;
    if (shapes && kind === "maths") continue;
    split[kind] = splitAcrossNights(content[kind], perNight[kind]);
  }
  if (apostrophe) {
    split.contract = splitAcrossNights(content.contract, APOSTROPHE_PER_NIGHT);
    split.expand = splitAcrossNights(content.expand, APOSTROPHE_PER_NIGHT);
  }
  if (shapes) split.shapes = splitAcrossNights(content.shapes, SHAPES_PER_NIGHT);
  const hw = handwriting && !apostrophe ? handwritingLetters(split.spell || NIGHTS.map(() => []), content.letters || []) : null;
  return NIGHTS.map((name, n) => {
    const plan = { name };
    for (const kind of Object.keys(split)) plan[kind] = split[kind][n];
    if (hw) plan.hw = hw[n];
    return plan;
  });
}

export function sectionsFor(plan) {
  if (!plan) return SECTIONS;
  const english = plan.contract || plan.expand
    ? { id: "apos", name: "Andrew Apostrophe", kinds: ["contract", "expand"] }
    : SECTIONS[0];
  const maths = plan.shapes ? { id: "shapes", name: "2D shapes", kinds: ["shapes"] } : SECTIONS[1];
  return [english, maths, SECTIONS[2]];
}

// The questions for one night, in order: spellings, sums, then grammar.
// Each shape is asked 3 things: its name, how many sides, how many vertices.
export function nightQuestions(plan) {
  if (plan && plan.sequence) return plan.sequence.map((q) => ({ ...q })); // Big Apostrophe Test: all mixed up
  const qs = [];
  for (const section of sectionsFor(plan)) {
    for (const kind of section.kinds) {
      if (kind === "shapes") {
        for (const item of plan.shapes || []) for (const part of SHAPE_PARTS) qs.push({ section: section.id, kind: "shape", part, item });
        continue;
      }
      for (const item of plan[kind] || []) qs.push({ section: section.id, kind, item });
    }
  }
  return qs;
}

// A short fingerprint of a night's questions. A saved "done" tick only counts while the
// night still has the same questions, so new weekly spellings clear old ticks by themselves.
function itemKey(kind, item) {
  if (typeof item === "string") return item;
  if (kind === "maths") return item.text; // a sum, e.g. "13 + 5"
  if (kind === "contract" || kind === "expand") return item.id || item.show;
  if (kind === "shape") return item.id || item.name;
  if (kind === "world") return item.id;
  if (kind === "hw") return item.letter;
  return item.text || item.line || item.stem || JSON.stringify(item);
}
// The sums are left out by default, so changing the sums mid-week keeps the nights he has
// already done ticked. New spellings (each week) still give new signatures and fresh ticks.
// withMaths: true gives the older signature (sums included), used to carry old ticks over.
export function nightSignature(plan, { withMaths = false } = {}) {
  const text = nightQuestions(plan).filter((q) => withMaths || (q.kind !== "maths" && q.kind !== "shape")).map((q) => `${q.kind}${q.part ? "-" + q.part : ""}:${itemKey(q.kind, q.item)}`).join("|");
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
