import { describe, it, expect } from "vitest";
import fs from "fs";
import { CONTRACTIONS, EXPANDED, ALL_APOSTROPHE, checkApostrophe, normaliseApos, apostropheHint } from "./apostrophe.js";
import { SHAPES, shapePoints, shapeSvg, shapeNameChoices, checkShapeName, checkCount } from "./shapes.js";
import { planNights, nightQuestions, nightSignature } from "./test/nights.js";
import { bigApostrophePlan, bigApostropheSignature, bigSignature } from "./test/big.js";
import { parseMaths } from "./money.js";

const src = fs.readFileSync(new URL("./main.js", import.meta.url), "utf8");
const grammar = { command: [{ text: "c" }], noun: [{ line: "n" }], suffix: [{ stem: "s" }], join: [{ line: "j" }] };
const content = { english: "apostrophe", mathsMode: "shapes", contract: CONTRACTIONS, expand: EXPANDED, shapes: SHAPES, spell: [], maths: [], ...grammar };

describe("Andrew Apostrophe content", () => {
  it("has the 8 contractions from the sheet", () => {
    expect(CONTRACTIONS.map((q) => [q.show, q.answer])).toEqual([
      ["I will", "I'll"], ["they have", "they've"], ["he is", "he's"], ["you are", "you're"],
      ["would have", "would've"], ["does not", "doesn't"], ["it is", "it's"], ["we are", "we're"],
    ]);
  });
  it("has the 8 expanded forms from the sheet", () => {
    expect(EXPANDED.map((q) => [q.show, q.answer])).toEqual([
      ["don't", "do not"], ["what's", "what is"], ["we're", "we are"], ["can't", "cannot"],
      ["he's", "he is"], ["where's", "where is"], ["you'll", "you will"], ["I'd", "I would"],
    ]);
    expect(ALL_APOSTROPHE).toHaveLength(16);
  });
  it("accepts every right answer, curly apostrophes, any case, and extra spaces", () => {
    for (const q of ALL_APOSTROPHE) {
      expect(checkApostrophe(q, q.answer), q.id).toBe(true);
      expect(checkApostrophe(q, q.answer.replace(/'/g, "\u2019")), q.id).toBe(true);
      expect(checkApostrophe(q, q.answer.replace(/'/g, "\u2018")), q.id).toBe(true);
      expect(checkApostrophe(q, `  ${q.answer.toUpperCase()}  `), q.id).toBe(true);
    }
    expect(checkApostrophe(EXPANDED[2], "we   are")).toBe(true);
    expect(checkApostrophe(CONTRACTIONS[0], "i'll")).toBe(true); // capital I not required when typing
    expect(checkApostrophe(EXPANDED[3], "can not")).toBe(true);
    expect(checkApostrophe(EXPANDED[3], "cannot")).toBe(true);
    expect(checkApostrophe(EXPANDED[3], "can\u00a0not".replace("\u00a0", " "))).toBe(true);
  });
  it("rejects wrong answers, missing apostrophes and blanks", () => {
    expect(checkApostrophe(CONTRACTIONS[0], "Ill")).toBe(false);
    expect(checkApostrophe(CONTRACTIONS[0], "I will")).toBe(false);
    expect(checkApostrophe(EXPANDED[0], "dont")).toBe(false);
    expect(checkApostrophe(EXPANDED[0], "do  nots")).toBe(false);
    expect(checkApostrophe(EXPANDED[7], "I had")).toBe(false);
    expect(checkApostrophe(CONTRACTIONS[0], "")).toBe(false);
    expect(checkApostrophe(CONTRACTIONS[0], "   ")).toBe(false);
    expect(normaliseApos("Don\u2019t")).toBe("don't");
  });
  it("hints say which letters are missing but never give the answer", () => {
    for (const q of ALL_APOSTROPHE) {
      const h = apostropheHint(q).toLowerCase();
      expect(h).toContain(q.missing);
      expect(h).not.toContain(q.answer.toLowerCase());
    }
  });
  it("shows answers with the capital I kept", () => {
    expect(CONTRACTIONS[0].answer).toBe("I'll");
    expect(EXPANDED[7].answer).toBe("I would");
  });
});

describe("2D shapes content", () => {
  it("has the 8 shapes with the right sides and vertices", () => {
    expect(SHAPES.map((s) => [s.name, s.sides, s.vertices])).toEqual([
      ["triangle", 3, 3], ["square", 4, 4], ["rectangle", 4, 4], ["pentagon", 5, 5],
      ["hexagon", 6, 6], ["trapezium", 4, 4], ["octagon", 8, 8], ["rhombus", 4, 4],
    ]);
  });
  it("draws each shape with as many corners as vertices", () => {
    for (const s of SHAPES) {
      expect(shapePoints(s.id), s.id).toHaveLength(s.vertices);
      expect(shapeSvg(s)).toContain("<polygon");
    }
  });
  it("name choices are 4 different shape names including the right one", () => {
    for (const s of SHAPES) {
      for (let i = 0; i < 20; i++) {
        const c = shapeNameChoices(s);
        expect(c).toHaveLength(4);
        expect(new Set(c).size).toBe(4);
        expect(c).toContain(s.name);
      }
    }
    const orders = new Set(Array.from({ length: 30 }, () => shapeNameChoices(SHAPES[0]).join(",")));
    expect(orders.size).toBeGreaterThan(1);
  });
  it("accepts diamond for rhombus if a name is typed, and checks counts", () => {
    const rhombus = SHAPES.find((s) => s.id === "rhombus");
    expect(checkShapeName(rhombus, " Diamond ")).toBe(true);
    expect(checkShapeName(rhombus, "rhombus")).toBe(true);
    expect(checkShapeName(rhombus, "square")).toBe(false);
    expect(checkCount(" 6 ", 6)).toBe(true);
    expect(checkCount("5", 6)).toBe(false);
    expect(checkCount("", 6)).toBe(false);
    expect(checkCount("6 sides", 6)).toBe(false);
  });
});

describe("nightly split for apostrophe and shapes week", () => {
  const plans = planNights(content);
  const shows = (p, kind) => p[kind].map((q) => q.show);

  it("gives 4 apostrophe questions a night (2 of each type) and uses all 16", () => {
    const expectApos = [
      [["I will", "they have"], ["don't", "what's"]],
      [["he is", "you are"], ["we're", "can't"]],
      [["would have", "does not"], ["he's", "where's"]],
      [["it is", "we are"], ["you'll", "I'd"]],
    ];
    plans.forEach((p, n) => {
      expect(shows(p, "contract")).toEqual(expectApos[n][0]);
      expect(shows(p, "expand")).toEqual(expectApos[n][1]);
      expect(p.spell).toBeUndefined();
    });
    expect(new Set(plans.flatMap((p) => [...p.contract, ...p.expand].map((q) => q.id))).size).toBe(16);
  });

  it("gives 2 shapes a night and uses all 8", () => {
    expect(plans.map((p) => p.shapes.map((s) => s.name))).toEqual([
      ["triangle", "square"], ["rectangle", "pentagon"], ["hexagon", "trapezium"], ["octagon", "rhombus"],
    ]);
    for (const p of plans) expect(p.maths).toBeUndefined();
  });

  it("asks each shape its name, sides and vertices, after the apostrophes and before grammar", () => {
    for (const p of plans) {
      const qs = nightQuestions(p);
      expect(qs).toHaveLength(4 + 6 + 4);
      expect(qs.map((q) => q.kind)).toEqual([
        "contract", "contract", "expand", "expand",
        "shape", "shape", "shape", "shape", "shape", "shape",
        "command", "noun", "suffix", "join",
      ]);
      expect(qs.filter((q) => q.kind === "shape").map((q) => q.part)).toEqual(["name", "sides", "vertices", "name", "sides", "vertices"]);
      expect(qs.some((q) => q.kind === "world" || q.kind === "hw")).toBe(false);
    }
  });

  it("night ticks reset: signatures differ from last week's spelling nights", () => {
    const lastWeekWords = ["skin", "kettle", "unfair", "unlock", "unlike", "unsafe", "quite", "quiet", "Christmas", "more"];
    const lastWeek = planNights({ spell: lastWeekWords, maths: parseMaths(["36+27", "74-38", "45+35", "28+46", "63-29", "92-57", "57+26", "80-34", "68+17", "91-64"]), ...grammar });
    plans.forEach((p, n) => expect(nightSignature(p)).not.toBe(nightSignature(lastWeek[n])));
    expect(new Set(plans.map((p) => nightSignature(p))).size).toBe(4);
  });

  it("a normal spelling week still plans the same way", () => {
    const normal = planNights({ spell: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"], maths: [{ text: "1 + 1" }], ...grammar });
    expect(normal[0].spell).toHaveLength(5);
    expect(nightQuestions(normal[0])[0].kind).toBe("spell");
  });
});

describe("Big Apostrophe Test", () => {
  it("uses all 16 questions once, mixed up", () => {
    const plan = bigApostrophePlan(CONTRACTIONS, EXPANDED);
    const qs = nightQuestions(plan);
    expect(qs).toHaveLength(16);
    expect(new Set(qs.map((q) => q.item.id)).size).toBe(16);
    expect(qs.every((q) => q.kind === "contract" || q.kind === "expand")).toBe(true);
    const orders = new Set(Array.from({ length: 20 }, () => nightQuestions(bigApostrophePlan(CONTRACTIONS, EXPANDED)).map((q) => q.item.id).join(",")));
    expect(orders.size).toBeGreaterThan(1);
  });
  it("is always unlocked and its tick is separate from last week's Big Spelling Test", () => {
    expect(bigApostropheSignature(CONTRACTIONS, EXPANDED)).not.toBe(bigSignature(["skin", "kettle"]));
    expect(src).toContain("bigApostrophePlan(CONTRACTIONS, EXPANDED)");
  });
});

describe("weekly modes in main.js", () => {
  it("is set to apostrophe and shapes this week, with spelling code kept", () => {
    expect(src).toMatch(/const englishMode = "apostrophe";/);
    expect(src).toMatch(/const mathsMode = "shapes";/);
    expect(src).toContain('data-act="spell">Spellings');
    expect(src).toContain('data-act="sums">Adding &amp; taking away');
    expect(src).toContain("Andrew Apostrophe");
    expect(src).toContain("🔷 2D shapes");
    expect(src).toContain('data-act="apos-insert"');
  });
});
