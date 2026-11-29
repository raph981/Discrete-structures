/**
 * Matchings (lectures 9, 10 and 12).
 *
 * A matching M is a set of edges, no two sharing a vertex. Matchings are passed around as arrays of
 * edges [u, v]; helper `matchingMap` turns them into "mate" maps.
 */
import { Graph, edgeKey } from './graph.js';
import { components } from './paths.js';
import { eulerTourSteps } from './euler.js';

/** Mate map v → partner for a matching. */
export function matchingMap(M) {
  const mate = new Map();
  for (const [u, v] of M) { mate.set(u, v); mate.set(v, u); }
  return mate;
}

/** Is M a matching of G (edges of G, pairwise disjoint)? */
export function isMatching(G, M) {
  const seen = new Set();
  for (const [u, v] of M) {
    if (!G.hasEdge(u, v) || seen.has(u) || seen.has(v)) return false;
    seen.add(u); seen.add(v);
  }
  return true;
}

/** Is M maximal, i.e. no edge of G can be added? */
export function isMaximal(G, M) {
  const mate = matchingMap(M);
  return G.edges.every(([u, v]) => mate.has(u) || mate.has(v));
}

/** Unmatched vertices. */
export function unmatched(G, M) {
  const mate = matchingMap(M);
  return G.vertices.filter((v) => !mate.has(v));
}

/** M Δ E(P): swap matched and unmatched edges along an augmenting path P (vertex sequence). */
export function augment(M, path) {
  const keys = new Set(M.map(([u, v]) => edgeKey(u, v)));
  for (let i = 1; i < path.length; i++) {
    const k = edgeKey(path[i - 1], path[i]);
    if (keys.has(k)) keys.delete(k); else keys.add(k);
  }
  return [...keys].map((k) => k.split('|'));
}

/** Is P (vertex sequence) an M-augmenting path in G? */
export function isAugmentingPath(G, M, P) {
  if (P.length < 2 || P.length % 2 !== 0 || new Set(P).size !== P.length) return false;
  const mate = matchingMap(M);
  if (mate.has(P[0]) || mate.has(P.at(-1))) return false;
  for (let i = 1; i < P.length; i++) {
    if (!G.hasEdge(P[i - 1], P[i])) return false;
    const inM = mate.get(P[i - 1]) === P[i];
    if (inM !== (i % 2 === 0)) return false; // edges 1, 3, 5, … not in M; 2, 4, … in M
  }
  return true;
}

/** A maximal matching built greedily (edges in the order of G.edges). */
export function greedyMatching(G) {
  const used = new Set();
  const M = [];
  for (const [u, v] of G.edges) {
    if (used.has(u) || used.has(v)) continue;
    M.push([u, v]); used.add(u); used.add(v);
  }
  return M;
}

/** Maximum matching size by exhaustive search (for tests and small figures). */
export function maximumMatchingSize(G) {
  const edges = G.edges;
  let best = 0;
  const used = new Set();
  (function go(i, size) {
    if (size + Math.floor((G.order - used.size) / 2) <= best) return;
    best = Math.max(best, size);
    for (let k = i; k < edges.length; k++) {
      const [u, v] = edges[k];
      if (used.has(u) || used.has(v)) continue;
      used.add(u); used.add(v);
      go(k + 1, size + 1);
      used.delete(u); used.delete(v);
    }
  }(0, 0));
  return best;
}

/** A maximum matching by exhaustive search (small graphs only). */
export function maximumMatching(G) {
  const edges = G.edges;
  let best = [];
  const used = new Set();
  const chosen = [];
  (function go(i) {
    if (chosen.length + Math.floor((G.order - used.size) / 2) <= best.length) return;
    if (chosen.length > best.length) best = chosen.map((e) => [...e]);
    for (let k = i; k < edges.length; k++) {
      const [u, v] = edges[k];
      if (used.has(u) || used.has(v)) continue;
      used.add(u); used.add(v); chosen.push(edges[k]);
      go(k + 1);
      used.delete(u); used.delete(v); chosen.pop();
    }
  }(0));
  return best;
}

/**
 * A smallest maximal matching (exhaustive search; small graphs only). Maximal but usually far from maximum,
 * so it makes a good starting point to show augmenting paths.
 */
export function smallestMaximalMatching(G) {
  const edges = G.edges;
  let best = null;
  const used = new Set();
  const chosen = [];
  (function go(i) {
    if (best && chosen.length >= best.length) return;
    if (i === edges.length) {
      if (edges.every(([u, v]) => used.has(u) || used.has(v))) best = chosen.map((e) => [...e]);
      return;
    }
    const [u, v] = edges[i];
    if (!used.has(u) && !used.has(v)) {
      used.add(u); used.add(v); chosen.push(edges[i]);
      go(i + 1);
      used.delete(u); used.delete(v); chosen.pop();
    }
    // skipping edge i is only allowed if it can still end up covered
    go(i + 1);
  }(0));
  return best ?? [];
}

/** Some M-augmenting path (exhaustive search over alternating paths; small graphs only), or null. */
export function findAugmentingPath(G, M) {
  const mate = matchingMap(M);
  for (const s of G.vertices.filter((v) => !mate.has(v)).sort()) {
    const path = [s];
    const on = new Set(path);
    const found = (function go(x) {
      const needMatched = path.length % 2 === 0; // next edge index is even → must be in M
      const next = needMatched ? (mate.has(x) ? [mate.get(x)] : []) : [...G.neighbors(x)].sort().filter((w) => mate.get(x) !== w);
      for (const w of next) {
        if (on.has(w)) continue;
        path.push(w); on.add(w);
        if (!needMatched && !mate.has(w)) return true;
        if (go(w)) return true;
        path.pop(); on.delete(w);
      }
      return false;
    }(s));
    if (found) return path;
  }
  return null;
}

/**
 * Components of M Δ M′ (proof of the Claim): every component is an alternating path or an even cycle.
 * @returns {{vertices: string[], edges: {u: string, v: string, from: 'M'|'M2'}[], kind: 'path'|'cycle', countM: number, countM2: number}[]}
 */
export function symmetricDifference(M, M2) {
  const k1 = new Set(M.map(([u, v]) => edgeKey(u, v)));
  const k2 = new Set(M2.map(([u, v]) => edgeKey(u, v)));
  const edges = [
    ...M.filter(([u, v]) => !k2.has(edgeKey(u, v))).map(([u, v]) => ({ u, v, from: 'M' })),
    ...M2.filter(([u, v]) => !k1.has(edgeKey(u, v))).map(([u, v]) => ({ u, v, from: 'M2' })),
  ];
  const H = new Graph([...new Set(edges.flatMap((e) => [e.u, e.v]))], edges.map((e) => [e.u, e.v]));
  return components(H).map((vs) => {
    const set = new Set(vs);
    const es = edges.filter((e) => set.has(e.u));
    return {
      vertices: vs,
      edges: es,
      kind: es.length === vs.length ? 'cycle' : 'path',
      countM: es.filter((e) => e.from === 'M').length,
      countM2: es.filter((e) => e.from === 'M2').length,
    };
  });
}

/**
 * Directed exploration for bipartite graphs (lecture 9): edges not in M point A → B, edges in M point B → A.
 * Start from all unmatched vertices A′ of A. Reaching an unmatched vertex of B′ gives an augmenting path.
 * @returns {{R: string[], parent: Map<string, string|null>, events: {v: string|null, w: string}[],
 *            end: string|null, path: string[]|null, arcs: {u: string, v: string, inM: boolean}[]}}
 */
export function bipartiteSearch(G, A, M) {
  const inA = new Set(A);
  const mate = matchingMap(M);
  const arcs = G.edges.map(([u, v]) => {
    const [a, b] = inA.has(u) ? [u, v] : [v, u];
    return mate.get(a) === b ? { u: b, v: a, inM: true } : { u: a, v: b, inM: false };
  });
  const out = new Map(G.vertices.map((v) => [v, []]));
  for (const arc of arcs) out.get(arc.u).push(arc.v);
  for (const list of out.values()) list.sort();

  const starts = A.filter((a) => !mate.has(a));
  const parent = new Map(starts.map((s) => [s, null]));
  const events = starts.map((s) => ({ v: null, w: s }));
  const queue = [...starts];
  let end = null;
  while (queue.length && end === null) {
    const v = queue.shift();
    for (const w of out.get(v)) {
      if (parent.has(w)) continue;
      parent.set(w, v);
      events.push({ v, w });
      if (!inA.has(w) && !mate.has(w)) { end = w; break; }
      queue.push(w);
    }
  }
  let path = null;
  if (end !== null) {
    path = [end];
    while (parent.get(path[0]) !== null) path.unshift(parent.get(path[0]));
  }
  return { R: [...parent.keys()], parent, events, end, path, arcs };
}

/**
 * Maximum bipartite matching by repeated augmentation; at the end the reached set R gives the
 * König vertex cover C = (A \ R) ∪ (B ∩ R) with |C| = |M|.
 * @returns {{rounds: {M: [string, string][], search: ReturnType<typeof bipartiteSearch>}[], M: [string, string][],
 *            cover: string[], R: string[]}}
 */
export function maximumBipartiteMatching(G, A, B, start = []) {
  let M = start.map((e) => [...e]);
  const rounds = [];
  for (;;) {
    const search = bipartiteSearch(G, A, M);
    rounds.push({ M, search });
    if (!search.path) break;
    M = augment(M, search.path);
  }
  const R = new Set(rounds.at(-1).search.R);
  const cover = [...A.filter((a) => !R.has(a)), ...B.filter((b) => R.has(b))];
  return { rounds, M, cover, R: [...R] };
}

/** Is C a vertex cover (every edge has an end in C)? */
export function isVertexCover(G, C) {
  const set = new Set(C);
  return G.edges.every(([u, v]) => set.has(u) || set.has(v));
}

/** N(S): all vertices adjacent to some vertex of S. */
export function neighborhoodOf(G, S) {
  const set = new Set(S);
  const result = new Set();
  for (const v of S) for (const w of G.neighbors(v)) if (!set.has(w)) result.add(w);
  return G.vertices.filter((v) => result.has(v));
}

/**
 * Hall's theorem: a matching covering A exists iff |N(S)| ≥ |S| for all S ⊆ A.
 * If not, a violating set is found as in the proof: S = A \ C for a minimum vertex cover C.
 * @returns {{covered: boolean, M: [string, string][], violator: string[]|null, cover: string[]}}
 */
export function hallCheck(G, A, B) {
  const { M, cover } = maximumBipartiteMatching(G, A, B);
  if (M.length === A.length) return { covered: true, M, violator: null, cover };
  const C = new Set(cover);
  return { covered: false, M, violator: A.filter((a) => !C.has(a)), cover };
}

/**
 * 2-factor of a 2k-regular graph (lecture 10): orient every component along an Eulerian tour, split each
 * vertex v into v⁺ (outgoing) and v⁻ (incoming), find a perfect matching in the k-regular bipartite graph
 * and merge v⁺, v⁻ back. Each vertex is then incident to exactly 2 chosen edges.
 * @returns {{arcs: [string, string][], split: Graph, plus: string[], minus: string[], matching: [string, string][],
 *            F: [string, string][], cycles: string[][]}}
 */
export function twoFactor(G) {
  const arcs = [];
  for (const comp of components(G)) {
    if (comp.length < 2) continue;
    const H = G.induced(comp);
    const W = eulerTourSteps(H, comp[0]).at(-1).W;
    for (let i = 1; i < W.length; i++) arcs.push([W[i - 1], W[i]]);
  }
  const plus = G.vertices.map((v) => `${v}+`);
  const minus = G.vertices.map((v) => `${v}−`);
  const split = new Graph([...plus, ...minus], arcs.map(([u, v]) => [`${u}+`, `${v}−`]));
  const { M } = maximumBipartiteMatching(split, plus, minus);
  const F = M.map(([a, b]) => [a.slice(0, -1), b.slice(0, -1)]);
  const factor = new Graph(G.vertices, F);
  return { arcs, split, plus, minus, matching: M, F, cycles: components(factor) };
}

/* ---------- General graphs: alternating search and blossoms (lecture 12) ---------- */

/**
 * Alternating BFS from all unmatched vertices N₀ (label 0). From a vertex with even label only non-matching
 * edges are used, from an odd label only its matching edge. The search halts at an explored edge inside an
 * even layer (non-matching edge between two even vertices) or a matching edge between two odd vertices.
 * @returns {{label: Map<string, number>, parent: Map<string, string|null>, events: {v: string|null, w: string, label: number}[],
 *            halt: [string, string]|null, result: 'maximum'|'augmenting'|'blossom',
 *            path: string[]|null, blossom: string[]|null, stem: string[]|null, base: string|null}}
 */
export function alternatingSearch(G, M) {
  const mate = matchingMap(M);
  const label = new Map();
  const parent = new Map();
  const events = [];
  const queue = [];
  for (const v of G.vertices) {
    if (!mate.has(v)) { label.set(v, 0); parent.set(v, null); queue.push(v); events.push({ v: null, w: v, label: 0 }); }
  }
  let halt = null;
  while (queue.length && !halt) {
    const x = queue.shift();
    const i = label.get(x);
    const targets = i % 2 === 0
      ? [...G.neighbors(x)].sort().filter((w) => mate.get(x) !== w)
      : [mate.get(x)];
    for (const w of targets) {
      if (!label.has(w)) {
        label.set(w, i + 1); parent.set(w, x); queue.push(w);
        events.push({ v: x, w, label: i + 1 });
      } else if (label.get(w) % 2 === i % 2 && parent.get(x) !== w && parent.get(w) !== x) {
        halt = [x, w];
        break;
      }
    }
  }
  if (!halt) return { label, parent, events, halt: null, result: 'maximum', path: null, blossom: null, stem: null, base: null };

  const toRoot = (v) => { const p = [v]; while (parent.get(p.at(-1)) !== null) p.push(parent.get(p.at(-1))); return p; };
  const [u, v] = halt;
  const pu = toRoot(u);
  const pv = toRoot(v);
  const onPv = new Set(pv);
  const base = pu.find((x) => onPv.has(x));
  if (base === undefined) {
    return { label, parent, events, halt, result: 'augmenting', path: [...pu.reverse(), ...pv], blossom: null, stem: null, base: null };
  }
  // the odd cycle in order: base → … → u (down the tree), then v → … → (child of base) back up
  const blossom = [...pu.slice(0, pu.indexOf(base) + 1).reverse(), ...pv.slice(0, pv.indexOf(base))];
  const stem = toRoot(base); // base → … → unmatched root (a single vertex if base is itself unmatched)
  return { label, parent, events, halt, result: 'blossom', path: null, blossom, stem, base };
}

/**
 * Contract a blossom to a single vertex b. Edges into the blossom become edges into b; the matching keeps
 * its edges outside the blossom (the matched stem edge, if any, now ends in b).
 * @returns {{graph: Graph, matching: [string, string][], name: string}}
 */
export function contractBlossom(G, M, blossom, name = 'b′') {
  const inside = new Set(blossom);
  const map = (x) => (inside.has(x) ? name : x);
  const H = new Graph([...G.vertices.filter((v) => !inside.has(v)), name]);
  for (const [u, v] of G.edges) {
    const [a, b] = [map(u), map(v)];
    if (a !== b) H.addEdge(a, b);
  }
  const matching = M.filter(([u, v]) => !(inside.has(u) && inside.has(v))).map(([u, v]) => [map(u), map(v)]);
  return { graph: H, matching, name };
}

/* ---------- Edmonds' blossom algorithm (lecture 13) ---------- */

/**
 * Expands an augmenting path P′ of the contracted graph G′ back into G (proof of the blossom lemma, "⇐").
 * If P′ avoids b′ it is already a path of G. Otherwise b′ is entered by the matched stem edge at the base
 * (or b′ is an endpoint, when the base is unmatched) and left by a non-matching edge b′t. Choose a blossom
 * vertex t′ adjacent to t and walk around the blossom from the base to t′ along the side of even length –
 * that walk starts and ends with non-matching edges at the base and an M-edge at t′, so the result alternates.
 * @param {string[]} blossom  odd cycle [base, c₁, …, c₂ₖ] (closing edge c₂ₖ–base implied)
 */
export function liftPath(G, M, pathPrime, blossom, name) {
  const i = pathPrime.indexOf(name);
  if (i === -1) return [...pathPrime];
  const base = blossom[0];
  const stem = matchingMap(M).get(base); // undefined if the base is unmatched
  const before = pathPrime[i - 1];
  const after = pathPrime[i + 1];
  // t: the neighbour of b′ on P′ reached by a non-matching edge (not the base's mate)
  const t = [before, after].find((x) => x !== undefined && x !== stem);
  const tPrime = blossom.find((x) => G.hasEdge(x, t));
  const j = blossom.indexOf(tPrime);
  // two ways round the cycle from the base to t′; take the one with an even number of edges
  const inside = j % 2 === 0 ? blossom.slice(0, j + 1) : [base, ...blossom.slice(j).reverse()];
  const segment = t === before ? [...inside].reverse() : inside;
  return [...pathPrime.slice(0, i), ...segment, ...pathPrime.slice(i + 1)];
}

/** A vertex name not used in G. */
function freshName(G, prefix) {
  for (let k = 1; ; k++) if (!G.hasVertex(`${prefix}${k}`)) return `${prefix}${k}`;
}

/**
 * One phase of Edmonds' algorithm: search; while a blossom is found, contract it and search again.
 * When an augmenting path appears in the last graph, re-expand the blossoms one by one.
 * @returns {{levels: {graph: Graph, matching: [string, string][], search: ReturnType<typeof alternatingSearch>,
 *                     blossom: string[]|null, name: string|null}[],
 *            lifted: string[][], path: string[]|null}}
 *   levels[0] is G itself; lifted[k] is the augmenting path in levels[k].graph (empty if none was found)
 */
export function blossomPhase(G, M) {
  const levels = [];
  let graph = G;
  let matching = M;
  for (;;) {
    const search = alternatingSearch(graph, matching);
    const level = { graph, matching, search, blossom: null, name: null };
    levels.push(level);
    if (search.result !== 'blossom') break;
    const name = freshName(G, 'B');
    level.blossom = search.blossom;
    level.name = name;
    ({ graph, matching } = contractBlossom(graph, matching, search.blossom, name));
  }
  const last = levels.at(-1);
  if (last.search.result === 'maximum') return { levels, lifted: [], path: null };
  const lifted = new Array(levels.length);
  lifted[levels.length - 1] = last.search.path;
  for (let k = levels.length - 2; k >= 0; k--) {
    lifted[k] = liftPath(levels[k].graph, levels[k].matching, lifted[k + 1], levels[k].blossom, levels[k].name);
  }
  return { levels, lifted, path: lifted[0] };
}

/**
 * Edmonds' blossom algorithm: repeat phases, augmenting along each path found, until no path exists.
 * @returns {{phases: {M: [string, string][], phase: ReturnType<typeof blossomPhase>}[], M: [string, string][]}}
 */
export function edmonds(G, start = []) {
  let M = start.map((e) => [...e]);
  const phases = [];
  for (;;) {
    const phase = blossomPhase(G, M);
    phases.push({ M, phase });
    if (!phase.path) return { phases, M };
    M = augment(M, phase.path);
  }
}
