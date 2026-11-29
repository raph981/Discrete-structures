/**
 * Widget: Hall's condition. Click vertices of A to form S; the widget highlights N(S) and compares |N(S)|
 * with |S|. "Find a violating S" uses the proof: S = A \ C for a minimum vertex cover C (König).
 */
import { h, setChildren, chips, button, stat, stats } from '../core/dom.js';
import { graphView } from '../core/graph-view.js';
import { BIPARTITE, loadBipartite } from '../data/graphs.js';
import { edgeKey } from '../lib/graphs/graph.js';
import { hallCheck, neighborhoodOf } from '../lib/graphs/matching.js';

export default function mount(el, { example = 'hallFails' } = {}) {
  let graph; let positions; let A; let B; let check; let S = new Set(); let showMatching = false;
  const view = graphView({ ariaLabel: "Hall's condition", radius: 20, onVertexClick: toggle });
  view.element.classList.add('graph--large');
  const figures = h('div');
  const status = h('div', { class: 'verdict' });

  function load(key) {
    ({ graph, positions, A, B } = loadBipartite(key));
    check = hallCheck(graph, A, B);
    S = new Set();
    showMatching = false;
    render();
  }

  function toggle(v) {
    if (!A.includes(v)) return;
    if (S.has(v)) S.delete(v); else S.add(v);
    showMatching = false;
    render();
  }

  function render() {
    const NS = new Set(neighborhoodOf(graph, [...S]));
    const M = new Set(check.M.map((e) => edgeKey(...e)));
    view.update({
      graph, positions,
      vertexClass: (v) => (S.has(v) ? 'is-focus' : NS.has(v) ? 'is-neighbor' : A.includes(v) ? 'side-a' : 'side-b'),
      edgeClass: (u, v) => {
        if (showMatching) return M.has(edgeKey(u, v)) ? 'is-matched' : 'is-muted';
        return S.has(u) || S.has(v) ? 'is-incident' : S.size ? 'is-muted' : '';
      },
    });
    setChildren(figures, stats(
      stat('|S|', String(S.size), `S = {${[...S].join(', ')}}`),
      stat('|N(S)|', String(NS.size), `N(S) = {${[...NS].join(', ')}}`),
      stat('maximum matching', `${check.M.length} of |A| = ${A.length}`),
    ));
    const ok = NS.size >= S.size;
    setChildren(status,
      h('p', {}, S.size === 0 ? 'Click vertices on the left (A) to choose S.' : ok
        ? h('span', { class: 'good' }, `|N(S)| = ${NS.size} ≥ ${S.size} = |S|: this S satisfies Hall's condition.`)
        : h('span', { class: 'bad' }, `|N(S)| = ${NS.size} < ${S.size} = |S|: the ${S.size} vertices of S have only ${NS.size} possible partners – they cannot all be matched.`)),
      h('p', {}, check.covered
        ? h('span', { class: 'good' }, '✓ Hall\'s condition holds for every S, and indeed some matching covers all of A.')
        : h('span', {}, `Some S violates the condition; the largest matching covers only ${check.M.length} of the ${A.length} vertices of A.`)),
    );
  }

  setChildren(el,
    chips('Example:', Object.entries(BIPARTITE).map(([key, b]) => ({ key, label: b.label })), (item) => load(item.key)),
    view.element,
    h('div', { class: 'button-row' },
      button('Find a violating S', () => {
        // from the proof: S = A \ C for a minimum vertex cover C; if A can be covered there is none
        S = new Set(check.violator ?? []);
        showMatching = !check.violator;
        render();
      }),
      button('Show a maximum matching', () => { showMatching = true; render(); }, { secondary: true }),
      button('Clear S', () => { S = new Set(); showMatching = false; render(); }, { secondary: true })),
    figures, status);
  load(example);
}
