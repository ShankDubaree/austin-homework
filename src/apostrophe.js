// Andrew Apostrophe (week of 14 Dec 2026): contractions and the apostrophe.
// Pure helpers (no screen) so they are easy to unit test.

export const APOSTROPHE_INTRO = "The apostrophe ’ shows where letters are missing.";

// A) Write the contraction: show the two words, he types the short form.
export const CONTRACTIONS = [
  { id: "c-iwill", type: "contract", show: "I will", answer: "I'll", missing: "w and i" },
  { id: "c-theyhave", type: "contract", show: "they have", answer: "they've", missing: "h and a" },
  { id: "c-heis", type: "contract", show: "he is", answer: "he's", missing: "i" },
  { id: "c-youare", type: "contract", show: "you are", answer: "you're", missing: "a" },
  { id: "c-wouldhave", type: "contract", show: "would have", answer: "would've", missing: "h and a" },
  { id: "c-doesnot", type: "contract", show: "does not", answer: "doesn't", missing: "o" },
  { id: "c-itis", type: "contract", show: "it is", answer: "it's", missing: "i" },
  { id: "c-weare", type: "contract", show: "we are", answer: "we're", missing: "a" },
];

// B) Write the expanded form: show the contraction, he types the two words.
export const EXPANDED = [
  { id: "e-dont", type: "expand", show: "don't", answer: "do not", missing: "o" },
  { id: "e-whats", type: "expand", show: "what's", answer: "what is", missing: "i" },
  { id: "e-were", type: "expand", show: "we're", answer: "we are", missing: "a" },
  { id: "e-cant", type: "expand", show: "can't", answer: "cannot", accept: ["cannot", "can not"], missing: "n and o" },
  { id: "e-hes", type: "expand", show: "he's", answer: "he is", missing: "i" },
  { id: "e-wheres", type: "expand", show: "where's", answer: "where is", missing: "i" },
  { id: "e-youll", type: "expand", show: "you'll", answer: "you will", missing: "w and i" },
  { id: "e-id", type: "expand", show: "I'd", answer: "I would", missing: "w, o and u" },
];

export const ALL_APOSTROPHE = [...CONTRACTIONS, ...EXPANDED];

// Nightly order: 2 contractions then 2 expanded each night, split in list order.
// Monday I will, they have, don't, what's · Tuesday he is, you are, we're, can't
// Wednesday would have, does not, he's, where's · Thursday it is, we are, you'll, I'd
export const APOSTROPHE_PER_NIGHT = 2;

// Tidy what he typed: curly ‘ ’ apostrophes become straight ', spaces trimmed and collapsed, lower case.
export function normaliseApos(s) {
  return String(s ?? "")
    .replace(/[\u2018\u2019\u02BC\u0060\u00B4\u2032]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function acceptedAnswers(item) {
  return (item.accept && item.accept.length ? item.accept : [item.answer]).map(normaliseApos);
}

export function checkApostrophe(item, typed) {
  const t = normaliseApos(typed);
  return !!t && acceptedAnswers(item).includes(t);
}

export function apostrophePrompt(item) {
  return item.type === "contract" ? "Write the contraction" : "Write the expanded form";
}

// Hint after a wrong go: which letters are missing, never the answer itself.
export function apostropheHint(item) {
  const letters = item.missing;
  if (item.type === "contract") return `${APOSTROPHE_INTRO} The missing letter${letters.includes("and") ? "s are" : " is"} ${letters}. Put the apostrophe there.`;
  return `The apostrophe ’ shows where letters are missing. Put back the missing letter${letters.includes("and") || letters.includes(",") ? "s" : ""}: ${letters}.`;
}

// What to say when the answer is shown (after 3 goes).
export function apostropheShown(item) {
  if (item.type === "contract") return `${item.show} short is <b>${item.answer}</b>`;
  const alt = item.accept && item.accept.length > 1 ? ` (or <b>${item.accept[1]}</b>)` : "";
  return `${item.show} is short for <b>${item.answer}</b>${alt}`;
}
