/**
 * Example graphs with drawing positions.
 *
 * Positions refer to the default drawing area of core/graph-view.js (600 × 360 units).
 * Each example: { label, vertices: { id: [x, y] }, edges: [[u, v], …] }.
 * Use `loadExample(key)` to get a fresh Graph and a mutable copy of the positions.
 */
import { Graph } from '../lib/graphs/graph.js';

const ring = (ids, cx, cy, r, startDeg = -90) => Object.fromEntries(ids.map((id, i) => {
  const a = ((startDeg + (360 * i) / ids.length) * Math.PI) / 180;
  return [id, [Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))]];
}));

const cycleEdges = (ids) => ids.map((id, i) => [id, ids[(i + 1) % ids.length]]);

const completeEdges = (ids) => ids.flatMap((u, i) => ids.slice(i + 1).map((v) => [u, v]));

export const EXAMPLES = {
  /** The running example drawn throughout the lecture notes (pages 1–5). */
  lecture: {
    label: 'Lecture example',
    vertices: { u: [130, 100], t: [270, 100], v: [130, 280], x: [270, 280], w: [420, 70], y: [500, 220] },
    edges: [['u', 't'], ['u', 'v'], ['v', 'x'], ['t', 'x'], ['u', 'x'], ['t', 'w'], ['w', 'y']],
  },
  path4: {
    label: 'Path P₄',
    vertices: { a: [120, 180], b: [240, 180], c: [360, 180], d: [480, 180] },
    edges: [['a', 'b'], ['b', 'c'], ['c', 'd']],
  },
  star: {
    label: 'Star K₁,₃',
    vertices: { c: [300, 190], a: [300, 60], b: [180, 280], d: [420, 280] },
    edges: [['c', 'a'], ['c', 'b'], ['c', 'd']],
  },
  square: {
    label: 'Cycle C₄',
    vertices: { a: [200, 80], b: [400, 80], c: [400, 280], d: [200, 280] },
    edges: cycleEdges(['a', 'b', 'c', 'd']),
  },
  c5: {
    label: 'Cycle C₅',
    vertices: ring(['1', '2', '3', '4', '5'], 300, 185, 140),
    edges: cycleEdges(['1', '2', '3', '4', '5']),
  },
  k4: {
    label: 'Complete K₄',
    vertices: { a: [200, 80], b: [400, 80], c: [400, 280], d: [200, 280] },
    edges: completeEdges(['a', 'b', 'c', 'd']),
  },
  k5: {
    label: 'Complete K₅',
    vertices: ring(['a', 'b', 'c', 'd', 'e'], 300, 185, 140),
    edges: completeEdges(['a', 'b', 'c', 'd', 'e']),
  },
  cube: {
    label: 'Cube Q₃',
    vertices: {
      a: [150, 90], b: [370, 90], c: [370, 300], d: [150, 300],
      e: [230, 50], f: [450, 50], g: [450, 250], h: [230, 250],
    },
    edges: [
      ...cycleEdges(['a', 'b', 'c', 'd']), ...cycleEdges(['e', 'f', 'g', 'h']),
      ['a', 'e'], ['b', 'f'], ['c', 'g'], ['d', 'h'],
    ],
  },
  petersen: {
    label: 'Petersen graph',
    vertices: { ...ring(['1', '2', '3', '4', '5'], 300, 190, 150), ...ring(['6', '7', '8', '9', '10'], 300, 190, 70) },
    edges: [
      ...cycleEdges(['1', '2', '3', '4', '5']),
      ['1', '6'], ['2', '7'], ['3', '8'], ['4', '9'], ['5', '10'],
      ['6', '8'], ['8', '10'], ['10', '7'], ['7', '9'], ['9', '6'],
    ],
  },
  /** A dense core (K₄) with a sparse "tail": the min-degree deletion process peels the tail off. */
  coreWithTail: {
    label: 'K₄ with a tail',
    vertices: {
      a: [400, 90], b: [540, 90], c: [540, 260], d: [400, 260],
      p: [280, 175], q: [160, 175], r: [60, 100], s: [60, 250], z: [160, 300],
    },
    edges: [...completeEdges(['a', 'b', 'c', 'd']), ['a', 'p'], ['p', 'q'], ['q', 'r'], ['q', 's'], ['q', 'z']],
  },
  /** Lecture 2 example (walks, paths, cycles): square a–b–f–e with diagonal af and a tail b–c–d. */
  walks: {
    label: 'Lecture 2 example',
    vertices: { a: [130, 110], b: [290, 110], c: [400, 60], d: [510, 130], e: [130, 280], f: [290, 280] },
    edges: [['a', 'b'], ['a', 'e'], ['a', 'f'], ['b', 'f'], ['e', 'f'], ['b', 'c'], ['c', 'd']],
  },
  /** Lecture 2: a graph with five components (as in the notes). */
  components: {
    label: 'Five components',
    vertices: {
      a: [50, 120], b: [130, 90], c: [80, 250], d: [180, 110], e: [190, 270], f: [240, 130], g: [270, 270], h: [300, 130],
      i: [400, 70], j: [340, 180], k: [400, 180], l: [460, 180], m: [400, 290], n: [540, 90],
    },
    edges: [['a', 'b'], ['a', 'c'], ['b', 'c'], ['d', 'e'], ['f', 'g'], ['g', 'h'], ['i', 'k'], ['j', 'k'], ['k', 'l'], ['k', 'm']],
  },
  tree: {
    label: 'A tree',
    vertices: {
      a: [300, 60], b: [180, 150], c: [420, 150], d: [100, 250], e: [230, 260], f: [360, 260], g: [490, 250], h: [560, 330], i: [40, 330],
    },
    edges: [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e'], ['c', 'f'], ['c', 'g'], ['g', 'h'], ['d', 'i']],
  },
  forest: {
    label: 'A forest',
    vertices: { a: [90, 90], b: [60, 230], c: [170, 230], d: [300, 80], e: [300, 200], f: [300, 320], g: [440, 120], h: [540, 120], i: [490, 260] },
    edges: [['a', 'b'], ['a', 'c'], ['d', 'e'], ['e', 'f'], ['g', 'h'], ['g', 'i']],
  },
  k33: {
    label: 'K₃,₃',
    vertices: { a: [150, 80], b: [300, 80], c: [450, 80], x: [150, 290], y: [300, 290], z: [450, 290] },
    edges: ['a', 'b', 'c'].flatMap((u) => ['x', 'y', 'z'].map((v) => [u, v])),
  },
  heawood: {
    label: 'Heawood graph',
    vertices: ring(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'], 300, 182, 160),
    edges: [
      ...cycleEdges(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14']),
      ['1', '6'], ['3', '8'], ['5', '10'], ['7', '12'], ['9', '14'], ['11', '2'], ['13', '4'],
    ],
  },
  /** Lecture 4: the adjacency-list example (same shape as the lecture 2 example, labeled 1–6). */
  numbered: {
    label: 'Lecture 4 example',
    vertices: { 1: [130, 110], 2: [290, 110], 3: [400, 60], 4: [510, 130], 5: [130, 280], 6: [290, 280] },
    edges: [['1', '2'], ['1', '5'], ['1', '6'], ['2', '3'], ['2', '6'], ['3', '4'], ['5', '6']],
  },
  grid: {
    label: '3 × 4 grid',
    vertices: Object.fromEntries(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'].map((id, i) => [id, [120 + 120 * (i % 4), 70 + 110 * Math.floor(i / 4)]])),
    edges: [
      ['a', 'b'], ['b', 'c'], ['c', 'd'], ['e', 'f'], ['f', 'g'], ['g', 'h'], ['i', 'j'], ['j', 'k'], ['k', 'l'],
      ['a', 'e'], ['e', 'i'], ['b', 'f'], ['f', 'j'], ['c', 'g'], ['g', 'k'], ['d', 'h'], ['h', 'l'],
    ],
  },
  /** Lecture 7: Königsberg with the parallel bridges subdivided (blue vertices p, q in the notes). */
  konigsberg: {
    label: 'Königsberg (subdivided)',
    vertices: { N: [300, 50], I: [230, 190], E: [470, 190], S: [300, 320], p: [130, 110], q: [130, 260] },
    edges: [['N', 'I'], ['N', 'p'], ['p', 'I'], ['S', 'I'], ['S', 'q'], ['q', 'I'], ['I', 'E'], ['N', 'E'], ['S', 'E']],
  },
  /** Lecture 7: a graph with all degrees even (a triangle and a pentagon sharing vertex c). */
  eulerian: {
    label: 'All degrees even',
    vertices: { a: [90, 90], b: [90, 270], c: [230, 180], d: [370, 90], e: [370, 270], f: [510, 90], g: [510, 270] },
    edges: [['a', 'b'], ['b', 'c'], ['c', 'a'], ['c', 'd'], ['e', 'c'], ['d', 'f'], ['f', 'g'], ['g', 'e']],
  },
  /** Two K₄'s glued along a single vertex – that vertex is a separator of size 1. */
  bowtie: {
    label: 'Two K₄ sharing a vertex',
    vertices: { a: [80, 90], b: [80, 270], c: [200, 180], x: [300, 180], d: [400, 180], e: [520, 90], f: [520, 270] },
    edges: [
      ...completeEdges(['a', 'b', 'c', 'x']), ...completeEdges(['x', 'd', 'e', 'f']),
    ],
  },
  c6: {
    label: 'Cycle C₆',
    vertices: ring(['a', 'b', 'c', 'd', 'e', 'f'], 300, 185, 140),
    edges: cycleEdges(['a', 'b', 'c', 'd', 'e', 'f']),
  },
  /** Lecture 8: a connected graph with several blocks (two 2-connected blocks, cut edges, a pendant edge). */
  blocky: {
    label: 'Several blocks',
    vertices: {
      a: [60, 90], b: [60, 270], c: [170, 180], d: [280, 180], e: [360, 80], f: [450, 180], g: [360, 290], h: [550, 100], i: [550, 280], j: [170, 320],
    },
    edges: [['a', 'b'], ['b', 'c'], ['a', 'c'], ['c', 'd'], ['d', 'e'], ['e', 'f'], ['f', 'g'], ['g', 'd'], ['e', 'g'], ['f', 'h'], ['f', 'i'], ['h', 'i'], ['c', 'j']],
  },
  /** Lecture 9: the matching example (a square with a diagonal and a pendant path). */
  matchingNotes: {
    label: 'Lecture 9 example',
    vertices: { a: [120, 110], b: [260, 110], c: [260, 280], d: [120, 280], e: [400, 50], f: [520, 160] },
    edges: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'c'], ['b', 'e'], ['e', 'f']],
  },
  /** Lecture 12: a 5-cycle with a stem – the alternating search finds a blossom. */
  blossom: {
    label: 'Blossom with stem',
    vertices: { r: [50, 180], s1: [150, 180], b: [250, 180], c1: [330, 70], c2: [470, 90], c3: [470, 270], c4: [330, 290], x: [560, 200], y: [560, 320] },
    edges: [['r', 's1'], ['s1', 'b'], ['b', 'c1'], ['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'b'], ['c3', 'x'], ['x', 'y']],
  },
  /** A 4-regular graph: the circulant C₈(1, 2) (each vertex joined to the next two around a circle). */
  circulant8: {
    label: '4-regular C₈(1,2)',
    vertices: ring(['0', '1', '2', '3', '4', '5', '6', '7'], 300, 182, 150),
    edges: ['0', '1', '2', '3', '4', '5', '6', '7'].flatMap((v, i, a) => [[v, a[(i + 1) % 8]], [v, a[(i + 2) % 8]]]),
  },
  /** Lecture 14: plane drawings with straight edges. */
  k4plane: {
    label: 'K₄ (plane)',
    vertices: { a: [300, 40], b: [100, 320], c: [500, 320], d: [300, 220] },
    edges: completeEdges(['a', 'b', 'c', 'd']),
  },
  cubePlane: {
    label: 'Cube (plane)',
    vertices: { a: [100, 40], b: [500, 40], c: [500, 330], d: [100, 330], e: [220, 120], f: [380, 120], g: [380, 250], h: [220, 250] },
    edges: [...cycleEdges(['a', 'b', 'c', 'd']), ...cycleEdges(['e', 'f', 'g', 'h']), ['a', 'e'], ['b', 'f'], ['c', 'g'], ['d', 'h']],
  },
  triangulation: {
    label: 'A triangulation',
    vertices: { a: [300, 20], b: [40, 340], c: [560, 340], d: [300, 250], e: [220, 200], f: [300, 310], g: [380, 200] },
    edges: [['a', 'b'], ['b', 'c'], ['c', 'a'], ['d', 'a'], ['d', 'b'], ['d', 'c'], ['e', 'a'], ['e', 'b'], ['e', 'd'], ['f', 'b'], ['f', 'c'], ['f', 'd'], ['g', 'a'], ['g', 'c'], ['g', 'd']],
  },
  /** Exercise 7.3: two plane K₄'s glued together along the edge uv. */
  glued: {
    label: 'Two K₄ glued along uv',
    vertices: { u: [300, 40], v: [300, 330], p: [120, 190], q: [230, 190], r: [480, 190], s: [370, 190] },
    edges: [['u', 'v'], ['u', 'p'], ['v', 'p'], ['u', 'q'], ['v', 'q'], ['p', 'q'], ['u', 'r'], ['v', 'r'], ['u', 's'], ['v', 's'], ['r', 's']],
  },
  /** Lecture 13: the augmenting path h–e–c–f is only found after contracting the blossom (f, c, e). */
  blossomPath: {
    label: 'Triangle with stems',
    vertices: { b: [50, 180], g: [160, 180], f: [280, 180], c: [400, 70], e: [400, 290], h: [540, 290] },
    edges: [['b', 'g'], ['g', 'f'], ['f', 'c'], ['f', 'e'], ['c', 'e'], ['e', 'h']],
  },
  empty: {
    label: 'Empty',
    vertices: {},
    edges: [],
  },
};

/** Pairs of graphs for the isomorphism widget. Vertices of H use letters, those of G digits. */
export const ISOMORPHISM_PAIRS = {
  pentagram: {
    label: 'C₅ vs. pentagram',
    G: EXAMPLES.c5,
    H: {
      vertices: ring(['a', 'b', 'c', 'd', 'e'], 300, 185, 140),
      edges: [['a', 'c'], ['c', 'e'], ['e', 'b'], ['b', 'd'], ['d', 'a']],
    },
  },
  lectureRedrawn: {
    label: 'Lecture example, redrawn',
    G: {
      vertices: { 1: [130, 100], 2: [270, 100], 3: [130, 280], 4: [270, 280], 5: [420, 70], 6: [500, 220] },
      edges: [['1', '2'], ['1', '3'], ['3', '4'], ['2', '4'], ['1', '4'], ['2', '5'], ['5', '6']],
    },
    H: {
      vertices: { a: [90, 180], b: [210, 80], c: [210, 280], d: [330, 180], e: [450, 180], f: [550, 180] },
      edges: [['a', 'b'], ['a', 'c'], ['b', 'c'], ['b', 'd'], ['c', 'd'], ['d', 'e'], ['e', 'f']],
    },
  },
  k33: {
    label: 'K₃,₃ vs. hexagon with diagonals',
    G: {
      vertices: { 1: [150, 80], 2: [300, 80], 3: [450, 80], 4: [150, 290], 5: [300, 290], 6: [450, 290] },
      edges: ['1', '2', '3'].flatMap((u) => ['4', '5', '6'].map((v) => [u, v])),
    },
    H: {
      vertices: ring(['a', 'b', 'c', 'd', 'e', 'f'], 300, 185, 140),
      edges: [...cycleEdges(['a', 'b', 'c', 'd', 'e', 'f']), ['a', 'd'], ['b', 'e'], ['c', 'f']],
    },
  },
  prism: {
    label: 'K₃,₃ vs. prism (not isomorphic)',
    G: {
      vertices: { 1: [150, 80], 2: [300, 80], 3: [450, 80], 4: [150, 290], 5: [300, 290], 6: [450, 290] },
      edges: ['1', '2', '3'].flatMap((u) => ['4', '5', '6'].map((v) => [u, v])),
    },
    H: {
      vertices: { a: [300, 50], b: [140, 310], c: [460, 310], d: [300, 150], e: [230, 250], f: [370, 250] },
      edges: [...cycleEdges(['a', 'b', 'c']), ...cycleEdges(['d', 'e', 'f']), ['a', 'd'], ['b', 'e'], ['c', 'f']],
    },
  },
  c6: {
    label: 'C₆ vs. two triangles (not isomorphic)',
    G: { vertices: ring(['1', '2', '3', '4', '5', '6'], 300, 185, 140), edges: cycleEdges(['1', '2', '3', '4', '5', '6']) },
    H: {
      vertices: { ...ring(['a', 'b', 'c'], 170, 200, 100), ...ring(['d', 'e', 'f'], 430, 200, 100) },
      edges: [...cycleEdges(['a', 'b', 'c']), ...cycleEdges(['d', 'e', 'f'])],
    },
  },
};

/**
 * Turns an example description into a Graph and a fresh positions object.
 * @returns {{graph: Graph, positions: Record<string, {x: number, y: number}>}}
 */
export function fromSpec(spec) {
  const ids = Object.keys(spec.vertices);
  return {
    graph: new Graph(ids, spec.edges),
    positions: Object.fromEntries(ids.map((id) => [id, { x: spec.vertices[id][0], y: spec.vertices[id][1] }])),
  };
}

/** @param {keyof EXAMPLES} key */
export function loadExample(key) {
  const spec = EXAMPLES[key];
  if (!spec) throw new Error(`Unknown example graph "${key}"`);
  return fromSpec(spec);
}

/** Example list for chip rows: [{ key, label }]. */
export function exampleChoices(keys) {
  return keys.map((key) => ({ key, label: EXAMPLES[key].label }));
}

/**
 * Edge weights for the MST widgets, keyed by example. Keys are "u|v" with u < v (see edgeKey).
 */
export const WEIGHTS = {
  walks: { 'a|b': 4, 'a|e': 2, 'a|f': 3, 'b|f': 5, 'e|f': 6, 'b|c': 1, 'c|d': 7 },
  grid: {
    'a|b': 3, 'b|c': 5, 'c|d': 2, 'e|f': 4, 'f|g': 1, 'g|h': 6, 'i|j': 7, 'j|k': 2, 'k|l': 4,
    'a|e': 6, 'e|i': 1, 'b|f': 2, 'f|j': 5, 'c|g': 3, 'g|k': 4, 'd|h': 5, 'h|l': 3,
  },
  k5: { 'a|b': 3, 'a|c': 7, 'a|d': 4, 'a|e': 2, 'b|c': 1, 'b|d': 6, 'b|e': 5, 'c|d': 2, 'c|e': 8, 'd|e': 3 },
  petersen: {
    '1|2': 5, '2|3': 3, '3|4': 6, '4|5': 2, '1|5': 4, '1|6': 1, '2|7': 7, '3|8': 2, '4|9': 5, '10|5': 3,
    '6|8': 6, '10|8': 4, '10|7': 1, '7|9': 3, '6|9': 2,
  },
};

/**
 * Example graph together with its weights as a Map (missing weights default to 1).
 * @returns {{graph: Graph, positions: object, weights: Map<string, number>}}
 */
export function loadWeightedExample(key) {
  const { graph, positions } = loadExample(key);
  const given = WEIGHTS[key] ?? {};
  const weights = new Map(graph.edges.map(([u, v]) => {
    const k = u < v ? `${u}|${v}` : `${v}|${u}`;
    return [k, given[k] ?? 1];
  }));
  return { graph, positions, weights };
}

/**
 * Bipartite examples for matchings and Hall's theorem: vertices of A are drawn on the left, B on the right.
 * Each entry: { label, A: [...], B: [...], edges }.
 */
export const BIPARTITE = {
  teams: {
    label: 'Teams and projects',
    A: ['Ana', 'Ben', 'Cem', 'Dia', 'Eli'],
    B: ['P1', 'P2', 'P3', 'P4', 'P5'],
    edges: [['Ana', 'P1'], ['Ana', 'P2'], ['Ben', 'P1'], ['Cem', 'P2'], ['Cem', 'P3'], ['Cem', 'P4'], ['Dia', 'P3'], ['Dia', 'P5'], ['Eli', 'P4'], ['Eli', 'P5']],
  },
  hallFails: {
    label: 'Hall fails',
    A: ['a1', 'a2', 'a3', 'a4'],
    B: ['b1', 'b2', 'b3', 'b4'],
    edges: [['a1', 'b1'], ['a2', 'b1'], ['a2', 'b2'], ['a3', 'b1'], ['a3', 'b2'], ['a4', 'b2'], ['a4', 'b3'], ['a4', 'b4']],
  },
  cube: {
    label: '3-regular (cube)',
    A: ['a', 'c', 'f', 'h'],
    B: ['b', 'd', 'e', 'g'],
    edges: [['a', 'b'], ['a', 'd'], ['a', 'e'], ['c', 'b'], ['c', 'd'], ['c', 'g'], ['f', 'b'], ['f', 'e'], ['f', 'g'], ['h', 'd'], ['h', 'e'], ['h', 'g']],
  },
  ladder: {
    label: 'Long augmenting path',
    A: ['a1', 'a2', 'a3', 'a4'],
    B: ['b1', 'b2', 'b3', 'b4'],
    edges: [['a1', 'b1'], ['a1', 'b2'], ['a2', 'b2'], ['a2', 'b3'], ['a3', 'b3'], ['a3', 'b4'], ['a4', 'b4']],
  },
};

/** Graph + two-column positions for a bipartite example. */
export function loadBipartite(key) {
  const spec = BIPARTITE[key];
  const gap = (n, i) => 40 + ((360 - 80) * (i + 0.5)) / n;
  const positions = {
    ...Object.fromEntries(spec.A.map((v, i) => [v, { x: 150, y: gap(spec.A.length, i) }])),
    ...Object.fromEntries(spec.B.map((v, i) => [v, { x: 450, y: gap(spec.B.length, i) }])),
  };
  return { graph: new Graph([...spec.A, ...spec.B], spec.edges), positions, A: [...spec.A], B: [...spec.B] };
}

/** Flow networks: arcs [u, v, capacity] and positions. */
export const NETWORKS = {
  lecture: {
    label: 'Lecture network',
    s: 's', t: 't',
    vertices: { s: [50, 180], a: [210, 70], f: [210, 290], b: [400, 70], g: [400, 290], t: [550, 180] },
    arcs: [['s', 'a', 16], ['s', 'f', 13], ['a', 'f', 10], ['f', 'a', 4], ['a', 'b', 12], ['f', 'g', 14], ['g', 'b', 7], ['b', 't', 20], ['g', 't', 4]],
  },
  diamond: {
    label: 'Bad choices matter',
    s: 's', t: 't',
    vertices: { s: [70, 180], a: [300, 60], b: [300, 300], t: [530, 180] },
    arcs: [['s', 'a', 100], ['s', 'b', 100], ['a', 'b', 1], ['a', 't', 100], ['b', 't', 100]],
  },
  layers: {
    label: 'Unit capacities',
    s: 's', t: 't',
    vertices: { s: [50, 180], a: [180, 70], b: [180, 180], c: [180, 290], d: [380, 70], e: [380, 180], f: [380, 290], t: [550, 180] },
    arcs: [['s', 'a', 1], ['s', 'b', 1], ['s', 'c', 1], ['a', 'd', 1], ['a', 'e', 1], ['b', 'd', 1], ['c', 'e', 1], ['c', 'f', 1], ['b', 'f', 1], ['d', 't', 1], ['e', 't', 1], ['f', 't', 1]],
  },
};

/** Polygons for the art gallery lemma (lecture 14); `none: true` marks one with no point seeing every vertex. */
export const POLYGONS = {
  dart: { label: '4 vertices (dart)', points: [[100, 60], [520, 180], [100, 300], [260, 180]] },
  arrow: { label: '5 vertices', points: [[80, 40], [300, 190], [520, 40], [420, 330], [180, 330]] },
  tee: { label: '5 vertices (T)', points: [[60, 50], [540, 50], [330, 130], [300, 330], [270, 130]] },
  comb: {
    label: '12 vertices (comb)',
    none: true,
    points: [[40, 340], [560, 340], [560, 40], [500, 40], [500, 280], [330, 280], [330, 40], [270, 40], [270, 280], [100, 280], [100, 40], [40, 40]],
  },
};
