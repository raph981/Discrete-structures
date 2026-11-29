/**
 * Widget: build a matching by clicking edges. The widget says whether the set is a matching, whether it is
 * maximal, maximum or perfect – and, if it is not maximum, shows an augmenting path and lets you flip it.
 */
import { h, setChildren, button, stat, stats } from '../core/dom.js';
import { graphEditor } from '../core/graph-editor.js';
import { edgeKey } from '../lib/graphs/graph.js';
import { findAugmentingPath, augment, isMatching, isMaximal, maximumMatchingSize, matchingMap } from '../lib/graphs/matching.js';

const START = { matchingNotes: [['a', 'c'], ['e', 'f']] };

export default function mount(el, { example = 'matchingNotes' } = {}) {
  let M = (START[example] ?? []).map((e) => [...e]);
  let path = null;
  const figures = h('div');
  const status = h('div', { class: 'verdict' });

  const editor = graphEditor({
    example,
    examples: ['matchingNotes', 'petersen', 'cube', 'blossom', 'grid'],
    maxVertices: 14,
    tools: [{
      value: 'match', label: 'Choose M', hint: 'Click edges to put them into M or take them out.',
      onEdgeClick: (u, v) => {
        const k = edgeKey(u, v);
        M = M.some((e) => edgeKey(...e) === k) ? M.filter((e) => edgeKey(...e) !== k) : [...M, [u, v]];
        path = null;
        describe();
      },
    }, 'edit', 'delete'],
    decorate: () => {
      const keys = new Set(M.map((e) => edgeKey(...e)));
      const pathKeys = new Set(path ? path.slice(1).map((v, i) => edgeKey(path[i], v)) : []);
      const mate = matchingMap(M);
      return {
        edgeClass: (u, v) => {
          const k = edgeKey(u, v);
          return [keys.has(k) ? 'is-matched' : '', pathKeys.has(k) ? 'on-path' : ''].join(' ');
        },
        vertexClass: (v) => (path && (v === path[0] || v === path.at(-1)) ? 'is-focus' : mate.has(v) ? '' : 'is-unmatched'),
      };
    },
    onChange: (G) => {
      M = M.filter(([u, v]) => G.hasEdge(u, v));
      path = null;
      describe();
    },
  });

  function describe() {
    const G = editor.graph;
    const valid = isMatching(G, M);
    const max = maximumMatchingSize(G);
    const perfect = valid && 2 * M.length === G.order;
    setChildren(figures, stats(
      stat('|M|', String(M.length), `maximum possible: ${max}`),
      stat('unmatched vertices (dashed)', valid ? String(G.order - 2 * M.length) : '–'),
    ));
    let lines;
    if (!valid) lines = [h('span', { class: 'bad' }, '✗ Not a matching: two chosen edges share a vertex.')];
    else {
      lines = [
        h('span', { class: 'good' }, '✓ A matching. '),
        isMaximal(G, M) ? 'It is maximal (no edge can be added). ' : 'It is not maximal – some edge can still be added. ',
        M.length === max ? h('strong', {}, 'It is maximum. ') : `It is not maximum (${max} is possible). `,
        perfect ? h('span', { class: 'good' }, 'It is perfect: every vertex is matched.') : '',
      ];
    }
    setChildren(status, h('p', {}, lines),
      path ? h('p', {}, `Augmenting path (thick, dashed): ${path.join(' – ')}. Its first and last vertex are unmatched and its edges alternate: not in M, in M, …, not in M.`) : null);
    showButton.disabled = !valid || M.length === max;
    flipButton.disabled = !path;
    editor.redraw();
  }

  const showButton = button('Find an augmenting path', () => { path = findAugmentingPath(editor.graph, M); describe(); });
  const flipButton = button('Flip it: M := M Δ P', () => { M = augment(M, path); path = null; describe(); });

  setChildren(el, editor.element, h('div', { class: 'button-row' }, showButton, flipButton,
    button('Clear M', () => { M = []; path = null; describe(); }, { secondary: true })), figures, status);
  editor.start();
}
