/**
 * Widget: an ear decomposition H₁ ⊊ H₂ ⊊ … ⊊ H_k = G, built as in the proof. H₁ is a cycle; each step adds
 * an ear – an H_i-path whose endpoints lie in H_i and whose interior vertices and edges are new.
 */
import { h, setChildren, chips } from '../core/dom.js';
import { graphView } from '../core/graph-view.js';
import { createStepper } from '../core/stepper.js';
import { exampleChoices, loadExample } from '../data/graphs.js';
import { edgeKey } from '../lib/graphs/graph.js';
import { earDecomposition } from '../lib/graphs/blocks.js';
import { connectivity } from '../lib/graphs/connectivity.js';

const COLORS = 8;

export default function mount(el, { example = 'petersen' } = {}) {
  let graph; let positions; let ears = [];
  const view = graphView({ ariaLabel: 'Ear decomposition' });
  const note = h('p', { class: 'verdict' });
  const list = h('ol', { class: 'ear-list mono', start: 1 });

  function load(key) {
    ({ graph, positions } = loadExample(key));
    ears = earDecomposition(graph) ?? [];
    if (!ears.length) {
      view.update({ graph, positions, edgeClass: undefined, vertexClass: undefined });
      const { separator } = connectivity(graph);
      note.textContent = `Not 2-connected${separator ? `: deleting {${separator.join(', ')}} disconnects it` : ''} – so by the theorem there is no ear decomposition.`;
      setChildren(list);
      stepper.setCount(1);
      return;
    }
    stepper.setCount(ears.length);
  }

  function show(i) {
    if (!ears.length) return;
    const earOf = new Map();
    const vertexEar = new Map();
    ears.slice(0, i + 1).forEach((ear, k) => {
      ear.slice(1).forEach((v, j) => earOf.set(edgeKey(ear[j], v), k));
      ear.forEach((v) => { if (!vertexEar.has(v)) vertexEar.set(v, k); });
    });
    view.update({
      graph, positions,
      edgeClass: (u, v) => {
        const k = earOf.get(edgeKey(u, v));
        if (k === undefined) return 'is-muted';
        return `ecolor-${(k % COLORS) + 1}${k === i ? ' is-current-ear' : ''}`;
      },
      vertexClass: (v) => (vertexEar.has(v) ? (vertexEar.get(v) === i && i > 0 ? 'is-neighbor' : '') : 'is-muted'),
    });
    const ear = ears[i];
    note.textContent = i === 0
      ? `H₁ is the cycle (${ear.join(', ')}).`
      : `H${i + 1} = H${i} + the ear (${ear.join(', ')}): its endpoints ${ear[0]} and ${ear.at(-1)} lie in H${i}, `
        + (ear.length === 2 ? 'and it is a single new edge (a chord).' : `its interior ${ear.slice(1, -1).join(', ')} is new.`)
        + (i === ears.length - 1 ? ` Now H${i + 1} = G.` : '');
    setChildren(list, ears.slice(0, i + 1).map((e, k) => h('li', { class: `ecolor-text-${(k % COLORS) + 1}` }, k === 0 ? `cycle (${e.join(', ')})` : `ear (${e.join(', ')})`)));
  }

  const stepper = createStepper({ onStep: show, nextLabel: 'Add next ear →' });
  setChildren(el,
    chips('Graph:', exampleChoices(['petersen', 'cube', 'k4', 'grid', 'bowtie', 'tree']), (item) => load(item.key)),
    view.element, stepper.element, note, list);
  load(example);
}
