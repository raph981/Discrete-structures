/**
 * 2-connectivity (lecture 8): ear decompositions, cut vertices, cut edges, blocks and the block tree.
 */
import { Graph, edgeKey } from './graph.js';
import { allCycles, components } from './paths.js';
import { isKConnected } from './connectivity.js';

/**
 * Ear decomposition following the proof of the theorem: start with a cycle H₁; while H ≠ G, add
 *   - an edge uv ∉ E(H) with u, v ∈ V(H) (a one-edge ear), or else
 *   - for an edge uv with u ∈ V(H), v ∉ V(H): the ear u + P, where P is a path from v back to H avoiding u
 *     (it exists because G is 2-connected).
 * @returns {string[][]|null}  [cycle (closed: first = last), ear₁, ear₂, …] as vertex sequences; null if G is not 2-connected
 */
export function earDecomposition(G) {
  if (!isKConnected(G, 2)) return null;
  // a shortest cycle makes the pictures tidy
  const first = allCycles(G).reduce((best, c) => (!best || c.length < best.length ? c : best), null);
  const inH = new Set(first);
  const edgesH = new Set(first.map((v, i) => edgeKey(v, first[(i + 1) % first.length])));
  const ears = [[...first, first[0]]];

  const addEar = (ear) => {
    ear.forEach((v) => inH.add(v));
    ear.slice(1).forEach((v, i) => edgesH.add(edgeKey(ear[i], v)));
    ears.push(ear);
  };

  while (edgesH.size < G.size) {
    const chord = G.edges.find(([u, v]) => inH.has(u) && inH.has(v) && !edgesH.has(edgeKey(u, v)));
    if (chord) { addEar(chord); continue; }
    const [u, v] = G.edges.map(([a, b]) => (inH.has(a) ? [a, b] : [b, a])).find(([a, b]) => inH.has(a) && !inH.has(b));
    // BFS from v in G − u until we hit a vertex of H
    const parent = new Map([[v, null]]);
    const queue = [v];
    let end = null;
    while (queue.length && end === null) {
      const x = queue.shift();
      for (const y of [...G.neighbors(x)].sort()) {
        if (y === u || parent.has(y)) continue;
        parent.set(y, x);
        if (inH.has(y)) { end = y; break; }
        queue.push(y);
      }
    }
    const path = [end];
    while (path[0] !== v) path.unshift(parent.get(path[0]));
    addEar([u, ...path]);
  }
  return ears;
}

/** Cut vertices: vertices whose removal increases the number of components. */
export function cutVertices(G) {
  const c = components(G).length;
  return G.vertices.filter((v) => components(G.without(v)).length > c);
}

/** Cut edges (bridges): edges contained in no cycle. */
export function cutEdges(G) {
  const c = components(G).length;
  return G.edges.filter(([u, v]) => components(G.clone().removeEdge(u, v)).length > c);
}

/**
 * Blocks: maximal non-separable subgraphs. Found with the classic depth-first search
 * (Hopcroft–Tarjan): edges are pushed on a stack, and a block is popped whenever a vertex u has a
 * child w from whose subtree no edge climbs above u. Isolated vertices form blocks of their own.
 * @returns {{vertices: string[], edges: [string, string][]}[]}
 */
export function blocks(G) {
  const index = new Map();
  const low = new Map();
  const stack = [];
  const result = [];
  let counter = 0;

  const visit = (u, parent) => {
    index.set(u, counter); low.set(u, counter); counter++;
    for (const w of [...G.neighbors(u)].sort()) {
      if (!index.has(w)) {
        stack.push([u, w]);
        visit(w, u);
        low.set(u, Math.min(low.get(u), low.get(w)));
        if (low.get(w) >= index.get(u)) {
          const edges = [];
          let e;
          do { e = stack.pop(); edges.push(e); } while (!(e[0] === u && e[1] === w));
          const vertices = [...new Set(edges.flat())];
          result.push({ vertices: G.vertices.filter((x) => vertices.includes(x)), edges });
        }
      } else if (w !== parent && index.get(w) < index.get(u)) {
        stack.push([u, w]);
        low.set(u, Math.min(low.get(u), index.get(w)));
      }
    }
  };

  for (const v of G.vertices) {
    if (index.has(v)) continue;
    if (G.degree(v) === 0) { index.set(v, counter++); result.push({ vertices: [v], edges: [] }); continue; }
    visit(v, null);
  }
  return result;
}

/** Is G non-separable: connected with no cut vertex (2-connected, a single edge, or a single vertex)? */
export function isNonSeparable(G) {
  return G.order >= 1 && components(G).length === 1 && cutVertices(G).length === 0;
}

/** Kind of a block: '2-connected', 'cut edge' or 'isolated vertex'. */
export function blockKind(block) {
  if (block.vertices.length === 1) return 'isolated vertex';
  if (block.edges.length === 1) return 'cut edge';
  return '2-connected';
}

/**
 * The block graph B_G: one vertex per cut vertex and per block, and an edge {x, b} whenever the cut vertex x
 * lies in block b. For a connected G it is a tree (block tree theorem).
 * Block vertices are named "B1", "B2", …; cut vertices keep their names.
 */
export function blockTree(G) {
  const bs = blocks(G);
  const cuts = cutVertices(G);
  const names = bs.map((_, i) => `B${i + 1}`);
  const T = new Graph([...cuts, ...names]);
  bs.forEach((b, i) => b.vertices.forEach((v) => { if (cuts.includes(v)) T.addEdge(v, names[i]); }));
  return { tree: T, blocks: bs, names, cuts };
}
