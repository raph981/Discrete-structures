/**
 * Plane drawings with straight edges (lecture 14): crossings, faces and Euler's formula, plus the
 * visibility test behind the "art gallery" lemma used in the proof of Fáry's theorem.
 * Positions are { x, y } in drawing coordinates (y grows downwards, as on screen).
 */
import { components } from './paths.js';

const orient = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

/** Do the segments ab and cd cross in a point interior to both? */
export function segmentsCross(a, b, c, d) {
  const o1 = orient(a, b, c); const o2 = orient(a, b, d);
  const o3 = orient(c, d, a); const o4 = orient(c, d, b);
  return o1 * o2 < 0 && o3 * o4 < 0;
}

/** Distance from p to the segment ab. */
function distToSegment(p, a, b) {
  const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2));
  return Math.hypot(p.x - (a.x + t * (b.x - a.x)), p.y - (a.y + t * (b.y - a.y)));
}

/**
 * Problems that keep a straight-line drawing from being a plane drawing.
 * @returns {{crossing: [[string, string], [string, string]][], through: {vertex: string, edge: [string, string]}[]}}
 */
export function drawingProblems(G, pos, tolerance = 4) {
  const edges = G.edges;
  const crossing = [];
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const [a, b] = edges[i]; const [c, d] = edges[j];
      if (a === c || a === d || b === c || b === d) continue;
      if (segmentsCross(pos[a], pos[b], pos[c], pos[d])) crossing.push([edges[i], edges[j]]);
    }
  }
  const through = [];
  for (const v of G.vertices) {
    for (const [a, b] of edges) {
      if (v !== a && v !== b && distToSegment(pos[v], pos[a], pos[b]) < tolerance) through.push({ vertex: v, edge: [a, b] });
    }
  }
  return { crossing, through };
}

/** Signed area (shoelace); with y pointing down, positive means clockwise on screen. */
export function signedArea(points) {
  let s = 0;
  points.forEach((p, i) => { const q = points[(i + 1) % points.length]; s += p.x * q.y - q.x * p.y; });
  return s / 2;
}

/**
 * Faces of a plane straight-line drawing, found by walking around them: arriving at v from u, leave along
 * the next edge after vu in angular order around v. Every closed walk is the boundary of one face.
 * Each component has exactly one outer walk (the one with the smallest signed area); all components share
 * the outer face, so f = Σ (faces of each component) − (c − 1).
 * @returns {{faces: {walk: string[], points: {x: number, y: number}[], outer: boolean}[], count: number, componentCount: number}}
 */
export function faces(G, pos) {
  const angle = (v, w) => Math.atan2(pos[w].y - pos[v].y, pos[w].x - pos[v].x);
  const around = new Map(G.vertices.map((v) => [v, [...G.neighbors(v)].sort((a, b) => angle(v, a) - angle(v, b))]));
  const used = new Set();
  const walks = [];
  for (const [u0, v0] of G.edges.flatMap(([a, b]) => [[a, b], [b, a]])) {
    if (used.has(`${u0}>${v0}`)) continue;
    const walk = [];
    let [u, v] = [u0, v0];
    while (!used.has(`${u}>${v}`)) {
      used.add(`${u}>${v}`);
      walk.push(u);
      const list = around.get(v);
      const w = list[(list.indexOf(u) - 1 + list.length) % list.length];
      [u, v] = [v, w];
    }
    walks.push(walk);
  }
  const comps = components(G);
  const compOf = new Map();
  comps.forEach((c, i) => c.forEach((v) => compOf.set(v, i)));
  const result = walks.map((walk) => ({ walk, points: walk.map((v) => pos[v]), outer: false, area: signedArea(walk.map((v) => pos[v])) }));
  comps.forEach((c, i) => {
    const mine = result.filter((f) => compOf.get(f.walk[0]) === i);
    if (mine.length) mine.reduce((a, b) => (b.area < a.area ? b : a)).outer = true;
  });
  // isolated vertices contribute a component with a single (outer) face and no walk
  const perComponent = comps.map((c, i) => Math.max(1, result.filter((f) => compOf.get(f.walk[0]) === i).length));
  const count = perComponent.reduce((s, x) => s + x, 0) - Math.max(0, comps.length - 1);
  return { faces: result, count, componentCount: comps.length };
}

/** Is p strictly inside the polygon (ray casting)? */
export function pointInPolygon(p, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]; const b = poly[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Does p (inside the polygon) see the vertex q = poly[k], i.e. does the segment pq meet the polygon only at q? */
export function sees(p, poly, k) {
  const q = poly[k];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]; const b = poly[(i + 1) % poly.length];
    if (i === k || (i + 1) % poly.length === k) {
      // edges at q can only touch the segment at q itself, unless pq runs along them
      continue;
    }
    if (segmentsCross(p, q, a, b)) return false;
    if (distToSegment(a, p, q) < 1e-9 && a !== q) return false;
  }
  // the segment must leave q into the interior: check a point just before q
  const near = { x: q.x + (p.x - q.x) * 1e-3, y: q.y + (p.y - q.y) * 1e-3 };
  return pointInPolygon(near, poly);
}

/** Grid points inside the polygon that see every vertex (the eligible positions in the lemma). */
export function seeAllPoints(poly, step = 8, box = { w: 600, h: 360 }) {
  const result = [];
  for (let x = step / 2; x < box.w; x += step) {
    for (let y = step / 2; y < box.h; y += step) {
      const p = { x, y };
      if (pointInPolygon(p, poly) && poly.every((_, k) => sees(p, poly, k))) result.push(p);
    }
  }
  return result;
}

/** Is the polygon simple (no two non-adjacent sides cross)? */
export function isSimplePolygon(poly) {
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (segmentsCross(poly[i], poly[(i + 1) % n], poly[j], poly[(j + 1) % n])) return false;
    }
  }
  return true;
}
