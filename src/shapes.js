// 2D shapes (week of 14 Dec 2026): name the shape, count its sides and its vertices.
// Shapes are drawn as inline SVGs (no pictures to download). Pure helpers so they are easy to test.

export const SHAPES = [
  { id: "triangle", name: "triangle", sides: 3, vertices: 3 },
  { id: "square", name: "square", sides: 4, vertices: 4 },
  { id: "rectangle", name: "rectangle", sides: 4, vertices: 4 },
  { id: "pentagon", name: "pentagon", sides: 5, vertices: 5 },
  { id: "hexagon", name: "hexagon", sides: 6, vertices: 6 },
  { id: "trapezium", name: "trapezium", sides: 4, vertices: 4 },
  { id: "octagon", name: "octagon", sides: 8, vertices: 8 },
  { id: "rhombus", name: "rhombus", sides: 4, vertices: 4, also: ["diamond"] },
];
export const SHAPE_NAMES = SHAPES.map((s) => s.name);
export const SHAPES_PER_NIGHT = 2;
// Nightly order (2 a night): Monday triangle, square · Tuesday rectangle, pentagon
// Wednesday hexagon, trapezium · Thursday octagon, rhombus

export const SHAPE_EXPLAINER = "Sides are the straight lines. Vertices are the corners (the pointy bits).";

export function shapeById(id) { return SHAPES.find((s) => s.id === id) || null; }

// Name choices: the right name plus 3 other shape names, shuffled.
export function shapeNameChoices(shape, rand = Math.random) {
  const others = SHAPE_NAMES.filter((n) => n !== shape.name);
  for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
  const picks = [shape.name, ...others.slice(0, 3)];
  for (let i = picks.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [picks[i], picks[j]] = [picks[j], picks[i]]; }
  return picks;
}

// If a name is ever typed: case and spaces don't matter, and a rhombus can be called a diamond.
export function checkShapeName(shape, typed) {
  const t = String(typed ?? "").trim().toLowerCase().replace(/\s+/g, " ");
  return !!t && [shape.name, ...(shape.also || [])].includes(t);
}

export function checkCount(typed, answer) {
  const t = String(typed ?? "").trim();
  return /^\d+$/.test(t) && Number(t) === answer;
}

function regular(n, startDeg, cx = 100, cy = 100, r = 82) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = ((startDeg + (360 / n) * i) * Math.PI) / 180;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

// Corner points of each shape, in a 200 x 200 box. Regular polygons; flat-topped hexagon and
// octagon like the sheet; isosceles trapezium; rhombus as a tilted diamond like the sheet.
export function shapePoints(id) {
  switch (id) {
    case "triangle": return [[100, 16], [186, 176], [14, 176]];
    case "square": return [[30, 30], [170, 30], [170, 170], [30, 170]];
    case "rectangle": return [[12, 50], [188, 50], [188, 150], [12, 150]];
    case "pentagon": return regular(5, -90);
    case "hexagon": return regular(6, 0);
    case "octagon": return regular(8, 22.5);
    case "trapezium": return [[58, 42], [142, 42], [188, 162], [12, 162]];
    case "rhombus": return [[36, 34], [188, 72], [164, 168], [12, 130]];
    default: return [];
  }
}

const COLOURS = { triangle: "#ffd65a", square: "#7dff9a", rectangle: "#5aa7ff", pentagon: "#ff9fce", hexagon: "#ffb36b", trapezium: "#c9a0ff", octagon: "#7fd6ff", rhombus: "#f4d35e" };

export function shapeSvg(shape, size = 200) {
  const pts = shapePoints(shape.id).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return `<svg class="shape-svg" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="a shape"><polygon points="${pts}" fill="${COLOURS[shape.id] || "#ffd65a"}" stroke="#0b1b4a" stroke-width="5" stroke-linejoin="round"/></svg>`;
}
