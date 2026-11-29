/**
 * Widget: the proof that a non-maximum matching has an augmenting path. Keep only the edges in exactly one
 * of M (red, maximal but small) and a maximum matching M′ (blue). Every component is an alternating path or an even cycle,
 * and one of them has more blue than red edges – an M-augmenting path.
 */
import { h, setChildren, chips, segmented } from '../core/dom.js';
import { graphView } from '../core/graph-view.js';
import { exampleChoices, loadExample } from '../data/graphs.js';
import { edgeKey } from '../lib/graphs/graph.js';
import { maximumMatching, smallestMaximalMatching, symmetricDifference } from '../lib/graphs/matching.js';

export default function mount(el, { example = 'grid' } = {}) {
  let graph; let positions; let M; let M2; let comps; let mode = 'both';
  const view = graphView({ ariaLabel: 'Two matchings and their symmetric difference' });
  const info = h('div', { class: 'verdict' });

  function load(key) {
    ({ graph, positions } = loadExample(key));
    M = smallestMaximalMatching(graph);
    M2 = maximumMatching(graph);
    comps = symmetricDifference(M, M2);
    render();
  }

  function render() {
    const red = new Set(M.map((e) => edgeKey(...e)));
    const blue = new Set(M2.map((e) => edgeKey(...e)));
    const good = comps.find((c) => c.countM2 > c.countM);
    const goodKeys = new Set(good ? good.edges.map((e) => edgeKey(e.u, e.v)) : []);
    view.update({
      graph, positions,
      edgeClass: (u, v) => {
        const k = edgeKey(u, v);
        const r = red.has(k); const b = blue.has(k);
        if (mode === 'diff' && r === b) return 'is-hidden';
        const cls = r && b ? 'in-both' : r ? 'is-red' : b ? 'is-blue' : 'is-muted';
        return `${cls}${mode === 'diff' && goodKeys.has(k) ? ' on-path' : ''}`;
      },
    });
    setChildren(info,
      h('p', {}, `M (red, a smallest maximal matching) has ${M.length} edges; M′ (blue, maximum) has ${M2.length}. Purple edges are in both.`),
      mode === 'diff'
        ? h('ul', {}, comps.map((c) => h('li', {}, `${c.kind === 'cycle' ? 'even cycle' : 'alternating path'} through ${c.vertices.join(', ')}: ${c.countM} red, ${c.countM2} blue`
          + (c === good ? ' ← more blue than red: an M-augmenting path (thick)' : ''))))
        : h('p', { class: 'widget__hint' }, 'Switch to “only M Δ M′” to delete every edge that is in both or in neither.'),
    );
  }

  setChildren(el,
    chips('Graph:', exampleChoices(['grid', 'petersen', 'cube', 'heawood']), (item) => load(item.key)),
    segmented({ label: 'Show', options: [{ value: 'both', label: 'M and M′' }, { value: 'diff', label: 'only M Δ M′' }], value: mode, onChange: (v) => { mode = v; render(); } }).element,
    view.element, info);
  load(example);
}
