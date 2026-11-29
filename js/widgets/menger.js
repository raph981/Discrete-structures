/**
 * Widget: Menger's theorem. Choose sets A and B; the widget finds as many vertex-disjoint A–B paths as possible
 * (via max flow in the split network) and an A–B separator of exactly the same size.
 */
import { h, setChildren, stat, stats, button } from '../core/dom.js';
import { graphEditor } from '../core/graph-editor.js';
import { edgeKey } from '../lib/graphs/graph.js';
import { mengerPaths } from '../lib/graphs/flow.js';

const COLORS = 8;
const DEFAULTS = { grid: [['a', 'e', 'i'], ['d', 'h', 'l']], petersen: [['1', '2', '3'], ['8', '9', '10']], bowtie: [['a', 'b'], ['e', 'f']], cube: [['a'], ['g']] };

export default function mount(el, { example = 'grid' } = {}) {
  const A = new Set();
  const B = new Set();
  let result = null;
  let showSeparator = false;
  const figures = h('div');
  const status = h('div', { class: 'verdict' });

  const toggle = (set) => (v) => { if (set.has(v)) set.delete(v); else set.add(v); compute(); };
  const editor = graphEditor({
    example,
    examples: ['grid', 'petersen', 'bowtie', 'cube'],
    maxVertices: 14,
    tools: [
      { value: 'A', label: 'Pick A', hint: 'Click vertices to add them to A (or remove them).', onVertexClick: toggle(A) },
      { value: 'B', label: 'Pick B', hint: 'Click vertices to add them to B (or remove them).', onVertexClick: toggle(B) },
      'edit', 'delete',
    ],
    decorate: () => {
      if (!result) return {};
      const pathOf = new Map();
      const edgePath = new Map();
      result.paths.forEach((p, i) => {
        p.forEach((v) => pathOf.set(v, i));
        p.slice(1).forEach((v, j) => edgePath.set(edgeKey(p[j], v), i));
      });
      const X = new Set(showSeparator ? result.separator : []);
      return {
        vertexClass: (v) => [
          X.has(v) ? 'is-removed-x' : pathOf.has(v) ? `color-${(pathOf.get(v) % COLORS) + 1}` : '',
          A.has(v) ? 'in-set-a' : '', B.has(v) ? 'in-set-b' : '',
        ].join(' '),
        edgeClass: (u, v) => (edgePath.has(edgeKey(u, v)) ? `ecolor-${(edgePath.get(edgeKey(u, v)) % COLORS) + 1} is-current-ear` : 'is-muted'),
      };
    },
    onChange: (G) => {
      for (const v of [...A]) if (!G.hasVertex(v)) A.delete(v);
      for (const v of [...B]) if (!G.hasVertex(v)) B.delete(v);
      if (!A.size && !B.size) {
        // a new example was loaded: use its default A and B, if it has some
        const fits = Object.values(DEFAULTS).find(([a, b]) => [...a, ...b].every((v) => G.hasVertex(v)));
        if (fits) { fits[0].forEach((v) => A.add(v)); fits[1].forEach((v) => B.add(v)); }
      }
      compute();
    },
  });

  function compute() {
    const G = editor.graph;
    result = mengerPaths(G, G.vertices.filter((v) => A.has(v)), G.vertices.filter((v) => B.has(v)));
    setChildren(figures, stats(
      stat('disjoint A–B paths', String(result.paths.length)),
      stat('smallest A–B separator', String(result.separator.length), `{${result.separator.join(', ')}}`),
    ));
    setChildren(status,
      h('p', {}, `A = {${[...A].join(', ')}} (thick left ring), B = {${[...B].join(', ')}} (thick right ring).`),
      result.paths.length
        ? h('ol', { class: 'mono' }, result.paths.map((p) => h('li', {}, p.join(' – '))))
        : h('p', {}, 'No A–B path at all.'),
      h('p', {}, `Maximum number of vertex-disjoint A–B paths = ${result.paths.length} = minimum size of an A–B separator. `
        + (showSeparator ? 'The separator is shown crossed out: every A–B path must use one of its vertices.' : '')),
    );
    editor.redraw();
  }

  setChildren(el, editor.element,
    h('div', { class: 'button-row' },
      button('Show / hide separator', () => { showSeparator = !showSeparator; compute(); }),
      button('Clear A and B', () => { A.clear(); B.clear(); compute(); }, { secondary: true })),
    figures, status);
  editor.start();
}
