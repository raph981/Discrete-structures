/**
 * Widget: a 2k-regular graph has a 2-factor (lecture 10), in four stages:
 *   1. the graph, 2. directed along an Eulerian tour (in-degree = out-degree = k),
 *   3. every v split into v⁺ (out) and v⁻ (in): a k-regular bipartite graph with a perfect matching,
 *   4. merged back: every vertex lies on exactly two chosen edges – disjoint cycles covering all vertices.
 */
import { h, setChildren, chips } from '../core/dom.js';
import { graphView } from '../core/graph-view.js';
import { createStepper } from '../core/stepper.js';
import { exampleChoices, loadExample } from '../data/graphs.js';
import { Graph, edgeKey } from '../lib/graphs/graph.js';
import { twoFactor } from '../lib/graphs/matching.js';

const COLORS = 8;

export default function mount(el, { example = 'circulant8' } = {}) {
  let graph; let positions; let result;
  const view = graphView({ ariaLabel: '2-factor construction', radius: 16 });
  const note = h('p', { class: 'verdict' });

  function load(key) {
    ({ graph, positions } = loadExample(key));
    const degs = new Set(graph.vertices.map((v) => graph.degree(v)));
    const d = [...degs][0];
    if (degs.size !== 1 || d % 2 || d === 0) {
      result = null;
      view.update({ graph, positions, arcs: [] });
      note.textContent = 'This graph is not 2k-regular, so the corollary does not apply.';
      stepper.setCount(1);
      return;
    }
    result = twoFactor(graph);
    stepper.setCount(4);
  }

  const RESET = { arcs: [], edgeClass: undefined, vertexClass: undefined, vertexLabel: undefined };
  const draw = (state) => view.update({ ...RESET, ...state });

  function show(i) {
    if (!result) return;
    const k = graph.degree(graph.vertices[0]) / 2;
    const F = new Set(result.F.map((e) => edgeKey(...e)));
    if (i === 0) {
      draw({ graph, positions });
      note.textContent = `G is ${2 * k}-regular. We want edges F such that every vertex lies on exactly 2 of them.`;
    } else if (i === 1) {
      draw({ graph: new Graph(graph.vertices), positions, arcs: result.arcs.map(([u, v]) => ({ u, v })) });
      note.textContent = `All degrees are even, so (Euler) there is an Eulerian tour. Directing every edge along it, each vertex is entered and left equally often: d⁺(v) = d⁻(v) = ${k}.`;
    } else if (i === 2) {
      const pos = {};
      const n = graph.order;
      graph.vertices.forEach((v, j) => {
        pos[`${v}+`] = { x: 150, y: 30 + (300 * (j + 0.5)) / n };
        pos[`${v}−`] = { x: 450, y: 30 + (300 * (j + 0.5)) / n };
      });
      const M = new Set(result.matching.map((e) => edgeKey(...e)));
      draw({
        graph: result.split, positions: pos,
        edgeClass: (u, v) => (M.has(edgeKey(u, v)) ? 'is-matched' : 'is-muted'),
        vertexClass: (v) => (v.endsWith('+') ? 'side-a' : 'side-b'),
      });
      note.textContent = `Split each v into v⁺ (keeps the outgoing edges, left) and v⁻ (keeps the incoming edges, right). This bipartite graph is ${k}-regular, so by the previous corollary (Hall) it has a perfect matching (red).`;
    } else {
      const cycleOf = new Map();
      result.cycles.forEach((c, j) => c.forEach((v) => cycleOf.set(v, j)));
      draw({
        graph, positions,
        edgeClass: (u, v) => (F.has(edgeKey(u, v)) ? `ecolor-${(cycleOf.get(u) % COLORS) + 1} is-current-ear` : 'is-muted'),
        vertexClass: (v) => `color-${(cycleOf.get(v) % COLORS) + 1}`,
      });
      note.textContent = `Merge v⁺ and v⁻ again. Each vertex had one matching edge at v⁺ and one at v⁻, so it lies on exactly 2 edges of F. F splits into ${result.cycles.length} disjoint cycle${result.cycles.length > 1 ? 's' : ''}: ${result.cycles.map((c) => `{${c.join(', ')}}`).join(', ')}.`;
    }
  }

  const stepper = createStepper({ onStep: show });
  setChildren(el, chips('Graph:', exampleChoices(['circulant8', 'k5', 'eulerian', 'c6']), (item) => load(item.key)), view.element, stepper.element, note);
  load(example);
}
