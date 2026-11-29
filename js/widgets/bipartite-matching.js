/**
 * Widget: maximum matching in a bipartite graph by augmenting paths (lecture 9).
 * Non-matching edges are one-way streets A → B, matching edges B → A. A directed exploration starts at all
 * unmatched vertices of A. Reaching an unmatched vertex of B gives an augmenting path; if none is reached,
 * M is maximum and (A \ R) ∪ (B ∩ R) is a vertex cover of the same size (König).
 */
import { h, setChildren, chips, stat, stats } from '../core/dom.js';
import { graphView } from '../core/graph-view.js';
import { createStepper } from '../core/stepper.js';
import { BIPARTITE, loadBipartite } from '../data/graphs.js';
import { Graph } from '../lib/graphs/graph.js';
import { maximumBipartiteMatching, matchingMap } from '../lib/graphs/matching.js';

export default function mount(el, { example = 'teams', cover = true } = {}) {
  let graph; let vertexOnly; let positions; let A; let B; let result; let frames = [];
  const view = graphView({ ariaLabel: 'Bipartite graph with directed exploration', radius: 20 });
  view.element.classList.add('graph--large');
  const figures = h('div');
  const note = h('p', { class: 'verdict' });

  function load(key) {
    ({ graph, positions, A, B } = loadBipartite(key));
    vertexOnly = new Graph(graph.vertices); // edges are drawn as arcs instead
    result = maximumBipartiteMatching(graph, A, B);
    // one frame per reached vertex, plus an "augment" frame at the end of each round
    frames = [];
    result.rounds.forEach((round, r) => {
      round.search.events.forEach((_, k) => frames.push({ r, k, kind: 'explore' }));
      frames.push({ r, k: round.search.events.length - 1, kind: round.search.path ? 'augment' : 'done' });
    });
    stepper.setCount(frames.length);
  }

  function show(i) {
    const { r, k, kind } = frames[i];
    const { M, search } = result.rounds[r];
    const reached = new Set(search.events.slice(0, k + 1).map((e) => e.w));
    const treeArcs = new Set(search.events.slice(0, k + 1).filter((e) => e.v).map((e) => `${e.v}>${e.w}`));
    const pathArcs = new Set(kind === 'augment' ? search.path.slice(1).map((v, j) => `${search.path[j]}>${v}`) : []);
    const mate = matchingMap(M);
    const C = new Set(kind === 'done' && cover ? result.cover : []);
    view.update({
      graph: vertexOnly,
      positions,
      arcs: search.arcs.map((a) => {
        const key = `${a.u}>${a.v}`;
        const cls = pathArcs.has(key) ? 'is-path' : a.inM ? 'is-matching' : treeArcs.has(key) ? 'is-flow' : '';
        return { u: a.u, v: a.v, className: cls };
      }),
      vertexClass: (v) => [
        reached.has(v) ? 'is-reached' : '',
        !mate.has(v) ? 'is-unmatched' : '',
        C.has(v) ? 'in-cover' : '',
      ].join(' '),
    });
    setChildren(figures, stats(
      stat('round', `${r + 1} of ${result.rounds.length}`),
      stat('|M|', String(M.length), `maximum: ${result.M.length}`),
      stat('reached R', String(reached.size)),
    ));
    const unmatchedA = A.filter((a) => !mate.has(a));
    if (kind === 'explore' && k < unmatchedA.length) note.textContent = `Start: R := A′ = unmatched vertices of A = {${unmatchedA.join(', ')}}.`;
    else if (kind === 'explore') {
      const e = search.events[k];
      note.textContent = `${e.w} is reached from ${e.v} along a ${mate.get(e.v) === e.w ? 'matching edge (B → A)' : 'non-matching edge (A → B)'}.`;
    } else if (kind === 'augment') {
      note.textContent = `${search.end} ∈ B′ is unmatched and reached! Walk back along the parents: ${search.path.join(' → ')} is an augmenting path (red). Flipping it gives a matching with ${M.length + 1} edges.`;
    } else {
      note.textContent = `No unmatched vertex of B was reached, so there is no augmenting path: M is maximum (${M.length} edges).`
        + (cover ? ` The outlined vertices (A \\ R) ∪ (B ∩ R) = {${result.cover.join(', ')}} form a vertex cover of the same size – König's theorem.` : '');
    }
  }

  const stepper = createStepper({ onStep: show });
  setChildren(el,
    chips('Example:', Object.entries(BIPARTITE).map(([key, b]) => ({ key, label: b.label })), (item) => load(item.key)),
    view.element, stepper.element, figures, note,
    h('p', { class: 'widget__hint' }, 'Left: A, right: B. Green arrows: matching edges (B → A) · blue: edges used by the exploration · dashed outline: unmatched · filled: reached.'));
  load(example);
}
