import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Graph, edgeKey } from '../js/lib/graphs/graph.js';
import { blockKind, blockTree, blocks, cutEdges, cutVertices, earDecomposition, isNonSeparable } from '../js/lib/graphs/blocks.js';
import {
  alternatingSearch, augment, bipartiteSearch, contractBlossom, greedyMatching, hallCheck, isAugmentingPath, isMatching,
  isMaximal, isVertexCover, maximumBipartiteMatching, maximumMatchingSize, neighborhoodOf, symmetricDifference, twoFactor,
} from '../js/lib/graphs/matching.js';
import {
  cutCapacity, decomposeUnitFlow, flowValue, irrationalExample, isABSeparator, isValidFlow, makeNetwork, maxFlow, mengerPaths,
} from '../js/lib/graphs/flow.js';
import { isTree } from '../js/lib/graphs/trees.js';
import { isConnected } from '../js/lib/graphs/paths.js';
import { BIPARTITE, EXAMPLES, NETWORKS, loadBipartite, loadExample } from '../js/data/graphs.js';

const ex = (key) => loadExample(key).graph;
const net = (key) => { const n = NETWORKS[key]; return makeNetwork(Object.keys(n.vertices), n.arcs, n.s, n.t); };

function randomGraph(n, p, seed) {
  let state = seed;
  const rand = () => ((state = (state * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const vs = Array.from({ length: n }, (_, i) => `v${String(i).padStart(2, '0')}`);
  const G = new Graph(vs);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (rand() < p) G.addEdge(vs[i], vs[j]);
  return G;
}

test('lecture 8: ear decompositions of 2-connected graphs', () => {
  for (const key of ['petersen', 'cube', 'k4', 'k5', 'c5', 'grid', 'heawood']) {
    const G = ex(key);
    const ears = earDecomposition(G);
    assert.ok(ears, key);
    const [cycle, ...rest] = ears;
    assert.equal(cycle[0], cycle.at(-1));
    const inH = new Set(cycle);
    const edges = new Set(cycle.slice(1).map((v, i) => edgeKey(cycle[i], v)));
    for (const ear of rest) {
      // an H-path: endpoints in H, interior outside H, no edge in E(H)
      assert.ok(inH.has(ear[0]) && inH.has(ear.at(-1)), key);
      ear.slice(1, -1).forEach((v) => assert.ok(!inH.has(v), key));
      ear.slice(1).forEach((v, i) => { assert.ok(G.hasEdge(ear[i], v)); assert.ok(!edges.has(edgeKey(ear[i], v))); edges.add(edgeKey(ear[i], v)); });
      ear.forEach((v) => inH.add(v));
    }
    assert.equal(edges.size, G.size, key);
  }
  assert.equal(earDecomposition(ex('tree')), null);
  assert.equal(earDecomposition(ex('bowtie')), null);
});

test('lecture 8: blocks partition the edges, share at most a cut vertex, and form a tree', () => {
  const G = ex('blocky');
  assert.deepEqual(cutVertices(G).sort(), ['c', 'd', 'f']);
  assert.deepEqual(cutEdges(G).map(([u, v]) => edgeKey(u, v)).sort(), ['c|d', 'c|j']);
  const bs = blocks(G);
  assert.equal(bs.length, 5);
  assert.deepEqual(bs.map(blockKind).sort(), ['2-connected', '2-connected', '2-connected', 'cut edge', 'cut edge']);
  for (const H of [G, ex('tree'), ex('bowtie'), ex('walks'), ex('components'), ...[1, 2, 3, 4, 5, 6].map((s) => randomGraph(10, 0.22, s))]) {
    const B = blocks(H);
    const count = new Map();
    for (const b of B) {
      for (const [u, v] of b.edges) count.set(edgeKey(u, v), (count.get(edgeKey(u, v)) ?? 0) + 1);
      assert.ok(isNonSeparable(H.induced(b.vertices).clone()) || b.edges.length <= 1);
    }
    assert.equal(count.size, H.size);
    assert.ok([...count.values()].every((c) => c === 1));
    const cuts = new Set(cutVertices(H));
    for (let i = 0; i < B.length; i++) {
      for (let j = i + 1; j < B.length; j++) {
        const common = B[i].vertices.filter((v) => B[j].vertices.includes(v));
        assert.ok(common.length <= 1);
        if (common.length) assert.ok(cuts.has(common[0]));
      }
    }
    if (isConnected(H) && H.order > 0) assert.ok(isTree(blockTree(H).tree));
  }
});

test('lecture 9: matchings, augmenting paths and M Δ M′', () => {
  const G = ex('matchingNotes');
  const left = [['a', 'c'], ['e', 'f']];
  const right = [['a', 'd'], ['b', 'c'], ['e', 'f']];
  assert.ok(isMatching(G, left) && isMaximal(G, left));
  assert.ok(isMatching(G, right) && right.length === G.order / 2);
  assert.ok(!isMatching(G, [['a', 'b'], ['b', 'c']]));
  assert.ok(isAugmentingPath(G, left, ['d', 'a', 'c', 'b']));
  const bigger = augment(left, ['d', 'a', 'c', 'b']);
  assert.equal(bigger.length, 3);
  assert.ok(isMatching(G, bigger));
  const comps = symmetricDifference(left, right);
  assert.ok(comps.some((c) => c.kind === 'path' && c.countM2 > c.countM));
});

test('lecture 9: bipartite augmentation reaches a maximum matching and an equal vertex cover (König)', () => {
  for (const key of Object.keys(BIPARTITE)) {
    const { graph, A, B } = loadBipartite(key);
    const { M, cover } = maximumBipartiteMatching(graph, A, B);
    assert.ok(isMatching(graph, M), key);
    assert.equal(M.length, maximumMatchingSize(graph), key);
    assert.ok(isVertexCover(graph, cover), key);
    assert.equal(cover.length, M.length, key);
  }
  const { graph, A } = loadBipartite('ladder');
  const M = [['a1', 'b2'], ['a2', 'b3'], ['a3', 'b4']];
  const { path } = bipartiteSearch(graph, A, M);
  assert.ok(isAugmentingPath(graph, M, path));
  assert.equal(path.length, 8);
});

test("lecture 10: Hall's condition and the corollaries", () => {
  const ok = loadBipartite('teams');
  assert.ok(hallCheck(ok.graph, ok.A, ok.B).covered);
  const bad = loadBipartite('hallFails');
  const r = hallCheck(bad.graph, bad.A, bad.B);
  assert.ok(!r.covered);
  assert.ok(neighborhoodOf(bad.graph, r.violator).length < r.violator.length);
  // k-regular bipartite ⇒ perfect matching
  const cube = loadBipartite('cube');
  assert.equal(maximumBipartiteMatching(cube.graph, cube.A, cube.B).M.length, 4);
  // 2k-regular ⇒ 2-factor
  for (const key of ['k5', 'c5', 'square', 'eulerian']) {
    const G = ex(key);
    if (![...G.vertices].every((v) => G.degree(v) === G.degree(G.vertices[0]) && G.degree(v) % 2 === 0)) continue;
    const { F, cycles } = twoFactor(G);
    const deg = new Map(G.vertices.map((v) => [v, 0]));
    for (const [u, v] of F) { assert.ok(G.hasEdge(u, v)); deg.set(u, deg.get(u) + 1); deg.set(v, deg.get(v) + 1); }
    assert.ok([...deg.values()].every((d) => d === 2), key);
    assert.ok(cycles.every((c) => c.length >= 3));
  }
  const k9 = new Graph(Array.from({ length: 9 }, (_, i) => String(i)));
  for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) k9.addEdge(String(i), String(j));
  assert.equal(twoFactor(k9).F.length, 9);
});

test('lecture 11: max flow = min cut on the lecture network (value 23)', () => {
  for (const strategy of ['bfs', 'dfs', 'worst']) {
    const N = net('lecture');
    const { flow, value, cut } = maxFlow(N, { strategy });
    assert.equal(value, 23, strategy);
    assert.ok(isValidFlow(N, flow));
    assert.equal(cutCapacity(N, cut), 23);
  }
  assert.equal(cutCapacity(net('lecture'), ['s', 'a', 'f']), 26);
});

test('lecture 11: unit capacities decompose into edge-disjoint paths; Menger', () => {
  const N = net('layers');
  const { flow, value } = maxFlow(N);
  const paths = decomposeUnitFlow(N, flow);
  assert.equal(paths.length, value);
  const used = new Set();
  for (const p of paths) p.slice(1).forEach((v, i) => { const k = `${p[i]}>${v}`; assert.ok(!used.has(k)); used.add(k); });

  for (const [G, A, B] of [
    [ex('petersen'), ['1'], ['3', '8', '9']],
    [ex('grid'), ['a', 'e', 'i'], ['d', 'h', 'l']],
    [ex('bowtie'), ['a', 'b'], ['e', 'f']],
    ...[1, 2, 3, 4].map((s) => { const H = randomGraph(9, 0.3, s); return [H, H.vertices.slice(0, 3), H.vertices.slice(6)]; }),
  ]) {
    const { paths: ps, separator } = mengerPaths(G, A, B);
    assert.equal(ps.length, separator.length);
    assert.ok(isABSeparator(G, A, B, separator));
    const seen = new Set();
    for (const p of ps) {
      assert.ok(A.includes(p[0]) && B.includes(p.at(-1)));
      p.forEach((v) => { assert.ok(!seen.has(v)); seen.add(v); });
      p.slice(1).forEach((v, i) => assert.ok(G.hasEdge(p[i], v)));
    }
  }
  assert.deepEqual(mengerPaths(ex('bowtie'), ['a', 'b'], ['e', 'f']).separator, ['x']);
});

test('lecture 12: the irrational example converges to 1 + √5; Edmonds–Karp distances never decrease', () => {
  const rows = irrationalExample(400);
  const phi = (Math.sqrt(5) - 1) / 2;
  assert.ok(Math.abs(rows[3].after[0] - phi ** 3) < 1e-12 && rows[3].after[1] === 0 && Math.abs(rows[3].after[2] - phi ** 2) < 1e-12);
  assert.ok(Math.abs(rows.at(-1).total - (1 + Math.sqrt(5))) < 1e-9);
  assert.ok(rows.every((r) => r.total < 1 + Math.sqrt(5) + 1e-12)); // (floating-point sum)

  const { steps } = maxFlow(net('lecture'), { strategy: 'bfs' });
  const d = steps.filter((s) => s.path).map((s) => s.dist);
  for (let i = 1; i < d.length; i++) assert.ok(d[i] >= d[i - 1]);
  assert.equal(maxFlow(net('diamond'), { strategy: 'worst' }).steps.length - 1, 200);
  assert.equal(maxFlow(net('diamond'), { strategy: 'bfs' }).steps.length - 1, 2);
});

test('lecture 12: alternating search – maximum, augmenting path or blossom', () => {
  const G = ex('blossom');
  const M = [['s1', 'b'], ['c1', 'c2'], ['c3', 'c4'], ['x', 'y']];
  const r = alternatingSearch(G, M);
  assert.equal(r.result, 'blossom');
  assert.equal(r.blossom.length % 2, 1);
  assert.equal(r.base, 'b');
  r.blossom.forEach((v, i) => assert.ok(G.hasEdge(v, r.blossom[(i + 1) % r.blossom.length])));
  const { graph, matching } = contractBlossom(G, M, r.blossom);
  assert.ok(isMatching(graph, matching));
  assert.equal(graph.order, G.order - r.blossom.length + 1);

  for (let s = 1; s <= 25; s++) {
    const H = randomGraph(9, 0.3, s);
    const Mg = greedyMatching(H);
    const res = alternatingSearch(H, Mg);
    const max = maximumMatchingSize(H);
    if (res.result === 'maximum') assert.equal(Mg.length, max, `seed ${s}`);
    if (res.result === 'augmenting') assert.ok(isAugmentingPath(H, Mg, res.path), `seed ${s}`);
    if (res.result === 'blossom') {
      assert.equal(res.blossom.length % 2, 1);
      res.blossom.forEach((v, i) => assert.ok(H.hasEdge(v, res.blossom[(i + 1) % res.blossom.length])));
    }
  }
});

test('example data is consistent', () => {
  for (const key of Object.keys(EXAMPLES)) loadExample(key);
});

test('matching helpers: brute-force maximum matching and augmenting paths', async () => {
  const { maximumMatching, findAugmentingPath } = await import('../js/lib/graphs/matching.js');
  for (let s = 1; s <= 15; s++) {
    const H = randomGraph(8, 0.35, s);
    const M = greedyMatching(H);
    const best = maximumMatching(H);
    assert.ok(isMatching(H, best));
    const P = findAugmentingPath(H, M);
    assert.equal(P === null, M.length === best.length, `seed ${s}`);
    if (P) assert.ok(isAugmentingPath(H, M, P));
  }
  const { F } = twoFactor(ex('circulant8'));
  assert.equal(F.length, 8);
});

test('smallest maximal matching is maximal and can be smaller than maximum', async () => {
  const { smallestMaximalMatching } = await import('../js/lib/graphs/matching.js');
  for (const key of ['grid', 'petersen', 'cube', 'path4']) {
    const G = ex(key);
    const M = smallestMaximalMatching(G);
    assert.ok(isMatching(G, M) && isMaximal(G, M), key);
  }
  assert.equal(smallestMaximalMatching(ex('path4')).length, 1);
  assert.ok(smallestMaximalMatching(ex('grid')).length < maximumMatchingSize(ex('grid')));
});

test('lecture 13: Edmonds blossom algorithm finds maximum matchings; lifted paths are augmenting', async () => {
  const { edmonds, blossomPhase } = await import('../js/lib/graphs/matching.js');
  let contractions = 0;
  const graphs = [...['blossom', 'petersen', 'c5', 'k5', 'heawood', 'grid', 'matchingNotes', 'blocky'].map(ex),
    ...Array.from({ length: 60 }, (_, s) => randomGraph(10, 0.25 + (s % 4) * 0.08, s + 100))];
  for (const G of graphs) {
    const { phases, M } = edmonds(G, greedyMatching(G));
    assert.ok(isMatching(G, M));
    assert.equal(M.length, maximumMatchingSize(G));
    for (const { M: Mi, phase } of phases) {
      contractions += phase.levels.length - 1;
      if (phase.path) phase.lifted.forEach((p, k) => assert.ok(isAugmentingPath(phase.levels[k].graph, phase.levels[k].matching, p)));
    }
  }
  assert.ok(contractions > 5, `only ${contractions} contractions exercised`);
  const r = blossomPhase(ex('blossom'), [['s1', 'b'], ['c1', 'c2'], ['c3', 'c4'], ['x', 'y']]);
  assert.equal(r.levels.length, 2);
});

test('lecture 13: Tutte–Berge formula and Tutte condition', async () => {
  const { tutteBergeWitness, tutteViolator, deficiency } = await import('../js/lib/graphs/tutte.js');
  for (const G of [...['blossom', 'petersen', 'star', 'tree', 'blocky', 'path4'].map(ex), ...[1, 2, 3, 4, 5, 6].map((s) => randomGraph(9, 0.25, s))]) {
    const { value, unmatched, S } = tutteBergeWitness(G);
    assert.equal(value, unmatched);
    assert.equal(deficiency(G, S), value);
  }
  assert.equal(tutteViolator(ex('petersen')), null);
  assert.deepEqual(tutteViolator(ex('star')), ['c']);
});

test('lecture 14: faces and Euler formula on plane drawings', async () => {
  const { faces, drawingProblems } = await import('../js/lib/graphs/planar.js');
  const expect = { k4plane: 4, cubePlane: 6, tree: 1, c5: 2, triangulation: 2 * 7 - 4, glued: 7 };
  for (const [key, f] of Object.entries(expect)) {
    const { graph, positions } = loadExample(key);
    const probs = drawingProblems(graph, positions);
    assert.equal(probs.crossing.length + probs.through.length, 0, key);
    const r = faces(graph, positions);
    assert.equal(r.count, f, key);
    assert.equal(graph.order - graph.size + r.count, 1 + r.componentCount, key);
  }
  const { graph, positions } = loadExample('forest');
  const r = faces(graph, positions);
  assert.equal(r.count, 1);
  assert.ok(drawingProblems(ex('k5'), loadExample('k5').positions).crossing.length > 0);
});

test('lecture 14: art gallery visibility', async () => {
  const { seeAllPoints, isSimplePolygon } = await import('../js/lib/graphs/planar.js');
  const { POLYGONS } = await import('../js/data/graphs.js');
  for (const [key, spec] of Object.entries(POLYGONS)) {
    const poly = spec.points.map(([x, y]) => ({ x, y }));
    assert.ok(isSimplePolygon(poly), key);
    const pts = seeAllPoints(poly, 6);
    if (spec.points.length <= 5) assert.ok(pts.length > 0, key);
    if (spec.none) assert.equal(pts.length, 0, key);
  }
});
