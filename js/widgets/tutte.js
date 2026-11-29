/**
 * Widget: Tutte's condition and the Tutte–Berge formula. Choose S by clicking; the components of G − S are
 * colored, odd ones with a solid ring, even ones dashed. Every matching leaves at least odd(G − S) − |S|
 * vertices unmatched – and for the best S this bound is exactly attained.
 */
import { h, setChildren, stat, stats, button } from '../core/dom.js';
import { graphEditor } from '../core/graph-editor.js';
import { maximumMatching } from '../lib/graphs/matching.js';
import { edgeKey } from '../lib/graphs/graph.js';
import { componentsAfter, tutteBergeWitness } from '../lib/graphs/tutte.js';

const COLORS = 8;

export default function mount(el, { example = 'blocky', examples = ['blocky', 'star', 'petersen', 'blossom', 'k4'] } = {}) {
  let S = new Set();
  let showMatching = false;
  const figures = h('div');
  const status = h('div', { class: 'verdict' });

  const editor = graphEditor({
    example,
    examples,
    maxVertices: 13,
    tools: [{
      value: 'S', label: 'Choose S', hint: 'Click vertices to put them into S (black) or take them out.',
      onVertexClick: (v) => { if (S.has(v)) S.delete(v); else S.add(v); describe(); },
    }, 'edit', 'delete'],
    decorate: () => {
      const G = editor.graph;
      const { odd, even } = componentsAfter(G, [...S]);
      const color = new Map();
      [...odd, ...even].forEach((c, i) => c.forEach((v) => color.set(v, i)));
      const oddSet = new Set(odd.flat());
      const M = showMatching ? new Set(maximumMatching(G).map((e) => edgeKey(...e))) : new Set();
      return {
        vertexClass: (v) => (S.has(v) ? 'in-s' : `color-${(color.get(v) % COLORS) + 1} ${oddSet.has(v) ? 'is-odd-comp' : 'is-even-comp'}`),
        edgeClass: (a, b) => (M.has(edgeKey(a, b)) ? 'is-matched' : S.has(a) || S.has(b) ? 'is-muted' : ''),
      };
    },
    onChange: (G) => { for (const v of [...S]) if (!G.hasVertex(v)) S.delete(v); describe(); },
  });

  function describe() {
    const G = editor.graph;
    const { odd, even } = componentsAfter(G, [...S]);
    const best = tutteBergeWitness(G);
    const def = odd.length - S.size;
    const fullDegree = G.vertices.filter((v) => G.degree(v) === G.order - 1);
    setChildren(figures, stats(
      stat('|S|', String(S.size), S.size ? `{${[...S].join(', ')}}` : 'S = ∅'),
      stat('odd(G − S)', String(odd.length), `${even.length} even component${even.length === 1 ? '' : 's'}`),
      stat('odd(G − S) − |S|', String(def), 'unmatched vertices forced by S'),
      stat('maximum matching leaves', `${best.unmatched} unmatched`, `n = ${G.order}`),
    ));
    setChildren(status,
      h('p', {}, odd.length > S.size
        ? h('span', { class: 'bad' }, `|S| = ${S.size} < ${odd.length} = odd(G − S): S breaks Tutte's condition, so G has no perfect matching.`)
        : `|S| = ${S.size} ≥ ${odd.length} = odd(G − S): this S does not break Tutte's condition.`),
      h('p', {}, def === best.unmatched
        ? h('span', { class: 'good' }, `This S attains the Tutte–Berge bound: odd(G − S) − |S| = ${def} = number of vertices a maximum matching leaves unmatched.`)
        : `The best S gives ${best.value} (e.g. S = {${best.S.join(', ')}}).`),
      fullDegree.length ? h('p', { class: 'widget__hint' }, `Vertices of degree n − 1 = ${G.order - 1}: ${fullDegree.join(', ')}.`) : null,
    );
    editor.redraw();
  }

  setChildren(el, editor.element,
    h('div', { class: 'button-row' },
      button('Find the best S', () => { S = new Set(tutteBergeWitness(editor.graph).S); describe(); }),
      button('Show / hide a maximum matching', () => { showMatching = !showMatching; describe(); }, { secondary: true }),
      button('Clear S', () => { S = new Set(); describe(); }, { secondary: true })),
    figures, status);
  editor.start();
}
