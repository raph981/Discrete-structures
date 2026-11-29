/**
 * Network flows (lectures 11 and 12): Ford–Fulkerson, Edmonds–Karp, minimum cuts, path decomposition
 * for unit capacities and Menger's theorem via vertex splitting.
 *
 * A network is { vertices: string[], cap: Map<"u>v", number>, s: string, t: string }.
 * A flow is a Map<"u>v", number> (missing arcs have flow 0).
 */
import { Graph } from './graph.js';

export const arcKey = (u, v) => `${u}>${v}`;
export const splitArc = (k) => k.split('>');

/** Builds a network from a list of arcs [u, v, capacity]. */
export function makeNetwork(vertices, arcs, s, t) {
  return { vertices: [...vertices], cap: new Map(arcs.map(([u, v, c]) => [arcKey(u, v), c])), s, t };
}

const capOf = (net, u, v) => net.cap.get(arcKey(u, v)) ?? 0;
const flowOf = (f, u, v) => f.get(arcKey(u, v)) ?? 0;

/** Residual capacity c′(u, v) = c(u, v) − f(u, v) + f(v, u). */
export function residual(net, f, u, v) {
  return capOf(net, u, v) - flowOf(f, u, v) + flowOf(f, v, u);
}

/** Vertices joined to v by an arc in either direction (candidates for residual arcs). */
function neighborsOf(net) {
  const nb = new Map(net.vertices.map((v) => [v, new Set()]));
  for (const k of net.cap.keys()) {
    const [u, v] = splitArc(k);
    nb.get(u).add(v); nb.get(v).add(u);
  }
  return new Map([...nb].map(([v, set]) => [v, [...set].sort()]));
}

/** Value |f| = flow out of s minus flow into s. */
export function flowValue(net, f) {
  let value = 0;
  for (const [k, x] of f) {
    const [u, v] = splitArc(k);
    if (u === net.s) value += x;
    if (v === net.s) value -= x;
  }
  return value;
}

/** Checks capacity constraints and conservation at every vertex except s and t. */
export function isValidFlow(net, f, eps = 1e-9) {
  for (const [k, x] of f) if (x < -eps || x > (net.cap.get(k) ?? 0) + eps) return false;
  const balance = new Map(net.vertices.map((v) => [v, 0]));
  for (const [k, x] of f) {
    const [u, v] = splitArc(k);
    balance.set(u, balance.get(u) - x);
    balance.set(v, balance.get(v) + x);
  }
  return net.vertices.every((v) => v === net.s || v === net.t || Math.abs(balance.get(v)) < eps);
}

/** c(S, T): total capacity of arcs from S to its complement. */
export function cutCapacity(net, S) {
  const inS = new Set(S);
  let total = 0;
  for (const [k, c] of net.cap) {
    const [u, v] = splitArc(k);
    if (inS.has(u) && !inS.has(v)) total += c;
  }
  return total;
}

/**
 * Explores the residual network from s.
 * @param {'bfs'|'dfs'} strategy  bfs finds a shortest s–t path (Edmonds–Karp)
 * @returns {{R: string[], path: string[]|null, dist: Map<string, number>}}
 */
export function residualSearch(net, f, strategy = 'bfs', nb = neighborsOf(net)) {
  const parent = new Map([[net.s, null]]);
  const dist = new Map([[net.s, 0]]);
  const frontier = [net.s];
  while (frontier.length) {
    const u = strategy === 'dfs' ? frontier.pop() : frontier.shift();
    const next = strategy === 'dfs' ? [...nb.get(u)].reverse() : nb.get(u);
    for (const v of next) {
      if (parent.has(v) || residual(net, f, u, v) <= 1e-12) continue;
      parent.set(v, u);
      dist.set(v, dist.get(u) + 1);
      frontier.push(v);
    }
  }
  let path = null;
  if (parent.has(net.t)) {
    path = [net.t];
    while (path[0] !== net.s) path.unshift(parent.get(path[0]));
  }
  return { R: [...parent.keys()], path, dist };
}

/** All simple s–t paths in the residual network (small networks only). */
function residualPaths(net, f, nb) {
  const result = [];
  const path = [net.s];
  const on = new Set(path);
  (function go(u) {
    if (result.length > 2000) return;
    if (u === net.t) { result.push([...path]); return; }
    for (const v of nb.get(u)) {
      if (on.has(v) || residual(net, f, u, v) <= 1e-12) continue;
      path.push(v); on.add(v); go(v); path.pop(); on.delete(v);
    }
  }(net.s));
  return result;
}

/** Pushes `amount` along the path: on each arc first cancel reverse flow, then add forward flow. */
export function pushAlong(f, path, amount) {
  const g = new Map(f);
  for (let i = 1; i < path.length; i++) {
    const [u, v] = [path[i - 1], path[i]];
    const back = g.get(arcKey(v, u)) ?? 0;
    const cancel = Math.min(back, amount);
    if (cancel) g.set(arcKey(v, u), back - cancel);
    if (amount - cancel) g.set(arcKey(u, v), (g.get(arcKey(u, v)) ?? 0) + amount - cancel);
  }
  for (const [k, x] of g) if (Math.abs(x) < 1e-12) g.delete(k);
  return g;
}

/**
 * Ford–Fulkerson with a choice of augmenting paths:
 *   'bfs'   shortest path (Edmonds–Karp),
 *   'dfs'   depth-first search,
 *   'worst' the path with the smallest bottleneck (an "unlucky" choice, to show why the choice matters).
 * @returns {{steps: {flow: Map<string, number>, path: string[]|null, bottleneck: number, value: number, dist: number}[],
 *            flow: Map<string, number>, value: number, cut: string[]}}
 */
export function maxFlow(net, { strategy = 'bfs', maxSteps = 10000 } = {}) {
  const nb = neighborsOf(net);
  let f = new Map();
  const steps = [];
  for (let k = 0; k < maxSteps; k++) {
    let path;
    if (strategy === 'worst') {
      const paths = residualPaths(net, f, nb);
      const bott = (p) => Math.min(...p.slice(1).map((v, i) => residual(net, f, p[i], v)));
      path = paths.length ? paths.reduce((a, b) => (bott(b) < bott(a) ? b : a)) : null;
    } else {
      path = residualSearch(net, f, strategy, nb).path;
    }
    const value = flowValue(net, f);
    if (!path) {
      const { R } = residualSearch(net, f, 'bfs', nb);
      steps.push({ flow: f, path: null, bottleneck: 0, value, dist: Infinity });
      return { steps, flow: f, value, cut: R };
    }
    const bottleneck = Math.min(...path.slice(1).map((v, i) => residual(net, f, path[i], v)));
    steps.push({ flow: f, path, bottleneck, value, dist: path.length - 1 });
    f = pushAlong(f, path, bottleneck);
  }
  return { steps, flow: f, value: flowValue(net, f), cut: residualSearch(net, f, 'bfs', nb).R };
}

/**
 * Corollary for unit capacities: an integral flow splits into |f| edge-disjoint s–t paths.
 * Repeatedly find an s–t path along arcs with positive flow and subtract one unit.
 */
export function decomposeUnitFlow(net, flow) {
  let f = new Map(flow);
  const paths = [];
  for (;;) {
    const parent = new Map([[net.s, null]]);
    const queue = [net.s];
    while (queue.length && !parent.has(net.t)) {
      const u = queue.shift();
      for (const [k, x] of f) {
        const [a, b] = splitArc(k);
        if (a === u && x > 0 && !parent.has(b)) { parent.set(b, u); queue.push(b); }
      }
    }
    if (!parent.has(net.t)) return paths;
    const path = [net.t];
    while (path[0] !== net.s) path.unshift(parent.get(path[0]));
    for (let i = 1; i < path.length; i++) {
      const k = arcKey(path[i - 1], path[i]);
      f.set(k, f.get(k) - 1);
      if (f.get(k) === 0) f.delete(k);
    }
    f = new Map(f);
    paths.push(path);
  }
}

/**
 * Menger's theorem via max flow. Every vertex v becomes v⁻ → v⁺ (edges arrive at v⁻ and leave from v⁺),
 * every edge uv becomes u⁺ → v⁻ and v⁺ → u⁻, plus s⁺ → a⁻ for a ∈ A and b⁺ → t⁻ for b ∈ B; all capacities 1.
 * @returns {{paths: string[][], separator: string[], network: object, flow: Map<string, number>}}
 *   paths: vertex-disjoint A–B paths in G; separator: an A–B separator of the same size
 */
export function mengerPaths(G, A, B) {
  const vs = ['s+', 't−', ...G.vertices.flatMap((v) => [`${v}−`, `${v}+`])];
  const arcs = [
    ...G.vertices.map((v) => [`${v}−`, `${v}+`, 1]),
    ...G.edges.flatMap(([u, v]) => [[`${u}+`, `${v}−`, 1], [`${v}+`, `${u}−`, 1]]),
    ...A.map((a) => ['s+', `${a}−`, 1]),
    ...B.map((b) => [`${b}+`, 't−', 1]),
  ];
  const network = makeNetwork(vs, arcs, 's+', 't−');
  const { flow, cut } = maxFlow(network);
  const strip = (x) => x.slice(0, -1);
  const paths = decomposeUnitFlow(network, flow).map((p) => {
    const inner = p.slice(1, -1).map(strip);
    return inner.filter((v, i) => i === 0 || inner[i - 1] !== v);
  });
  const R = new Set(cut);
  const separator = new Set();
  for (const k of network.cap.keys()) {
    const [x, y] = splitArc(k);
    if (!R.has(x) || R.has(y)) continue;
    if (x === 's+') separator.add(strip(y));
    else if (y === 't−') separator.add(strip(x));
    else if (strip(x) === strip(y)) separator.add(strip(x));
    else separator.add(strip(y));
  }
  return { paths, separator: G.vertices.filter((v) => separator.has(v)), network, flow };
}

/** Is X an A–B separator in G (no A–B path in G − X)? */
export function isABSeparator(G, A, B, X) {
  const drop = new Set(X);
  const H = new Graph(G.vertices.filter((v) => !drop.has(v)), G.edges.filter(([u, v]) => !drop.has(u) && !drop.has(v)));
  const seen = new Set(A.filter((a) => !drop.has(a)));
  const queue = [...seen];
  while (queue.length) {
    const u = queue.shift();
    for (const w of H.neighbors(u)) if (!seen.has(w)) { seen.add(w); queue.push(w); }
  }
  return !B.some((b) => seen.has(b));
}

/**
 * The irrational example (lecture 12): residual capacities [c′(w,x), c′(y,x), c′(y,z)] start at [φ, 0, 1];
 * the augmenting paths Q₁, Q₂, Q₁, Q₃ are used over and over. Ford–Fulkerson never stops and the flow
 * value converges to 1 + √5, although the maximum flow is much larger.
 * @returns {{step: number, path: 'Q1'|'Q2'|'Q3', before: number[], amount: number, after: number[], total: number}[]}
 */
export function irrationalExample(steps = 24) {
  // Every residual capacity is 0 or a power φ^e. Computing with exponents avoids rounding errors:
  //   min(φ^a, φ^b) = φ^max(a, b),   φ^a − φ^(a+1) = φ^a (1 − φ) = φ^(a+2)   (because 1 − φ = φ²).
  const phi = (Math.sqrt(5) - 1) / 2;
  const sub = (x, y) => { // x − y for x ≥ y, both exponents (null = 0)
    if (y === null) return x;
    if (x === y) return null;
    if (y === x + 1) return x + 2;
    throw new Error('unexpected residual capacities');
  };
  const add = (x, y) => { // only ever adds to 0 in this example
    if (x === null) return y;
    if (y === null) return x;
    throw new Error('unexpected residual capacities');
  };
  const minExp = (x, y) => (x === null || y === null ? null : Math.max(x, y));
  let r = [1, null, 0]; // [c′(w,x), c′(y,x), c′(y,z)] = [φ, 0, 1]
  let total = 0;
  const pattern = ['Q1', 'Q2', 'Q1', 'Q3'];
  const rows = [];
  const value = (e) => (e === null ? 0 : phi ** e);
  for (let i = 0; i < steps; i++) {
    const path = pattern[i % 4];
    const before = [...r];
    let m;
    if (path === 'Q1') { m = minExp(r[0], r[2]); r = [sub(r[0], m), add(r[1], m), sub(r[2], m)]; }
    else if (path === 'Q2') { m = r[1]; r = [add(r[0], m), null, r[2]]; }
    else { m = r[1]; r = [r[0], null, add(r[2], m)]; }
    total += value(m);
    rows.push({ step: i + 1, path, before: before.map(value), beforeExp: before, amount: value(m), amountExp: m, after: r.map(value), afterExp: [...r], total });
  }
  return rows;
}
