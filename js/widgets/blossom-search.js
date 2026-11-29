/**
 * Widget: the alternating search for general graphs (lecture 12). BFS from all unmatched vertices (label 0);
 * from even labels use non-matching edges, from odd labels the matching edge. The search ends
 *   - without HALT: M is maximum;
 *   - with HALT and two disjoint parent paths: an augmenting path;
 *   - with HALT and a common ancestor s: a blossom (odd cycle through s) with a stem – which can be contracted.
 */
import { h, setChildren, button } from '../core/dom.js';
import { graphEditor } from '../core/graph-editor.js';
import { graphView } from '../core/graph-view.js';
import { createStepper } from '../core/stepper.js';
import { edgeKey } from '../lib/graphs/graph.js';
import { alternatingSearch, augment, contractBlossom, matchingMap } from '../lib/graphs/matching.js';
import { cycleEdges } from '../lib/graphs/paths.js';

const START = { blossom: [['s1', 'b'], ['c1', 'c2'], ['c3', 'c4'], ['x', 'y']] };

export default function mount(el, { example = 'blossom' } = {}) {
  let M = (START[example] ?? []).map((e) => [...e]);
  let search = null;
  const note = h('div', { class: 'verdict' });
  const contracted = graphView({ ariaLabel: 'Graph with the blossom contracted', radius: 16 });
  const contractedBox = h('figure', { class: 'graph-figure', hidden: true }, h('figcaption', { class: 'graph-caption' }, 'G′: the blossom contracted to one vertex b′'), contracted.element);

  const editor = graphEditor({
    example,
    examples: ['blossom', 'petersen', 'c5', 'matchingNotes'],
    maxVertices: 14,
    tools: [{
      value: 'match', label: 'Choose M', hint: 'Click edges to change the matching M, then step through the search.',
      onEdgeClick: (u, v) => {
        const k = edgeKey(u, v);
        const mate = matchingMap(M);
        if (M.some((e) => edgeKey(...e) === k)) M = M.filter((e) => edgeKey(...e) !== k);
        else if (!mate.has(u) && !mate.has(v)) M = [...M, [u, v]];
        else return editor.say('That edge shares a vertex with M – remove the other edge first.');
        rebuild();
      },
    }, 'edit', 'delete'],
    decorate,
    onChange: (G) => { M = M.filter(([u, v]) => G.hasEdge(u, v)); rebuild(); },
  });

  function rebuild() {
    search = alternatingSearch(editor.graph, M);
    contractedBox.hidden = true;
    stepper.setCount(search.events.length + 1);
  }

  function decorate() {
    if (!search) return {};
    const i = stepper.index;
    const done = i >= search.events.length;
    const shown = search.events.slice(0, Math.min(i + 1, search.events.length));
    const label = new Map(shown.map((e) => [e.w, e.label]));
    const keys = new Set(M.map((e) => edgeKey(...e)));
    const tree = new Set(shown.filter((e) => e.v).map((e) => edgeKey(e.v, e.w)));
    const special = new Set();
    let stem = new Set();
    if (done && search.result === 'augmenting') search.path.slice(1).forEach((v, j) => special.add(edgeKey(search.path[j], v)));
    if (done && search.result === 'blossom') {
      cycleEdges(search.blossom).forEach(([a, b]) => special.add(edgeKey(a, b)));
      stem = new Set(search.stem.slice(1).map((v, j) => edgeKey(search.stem[j], v)));
    }
    const halt = done && search.halt ? edgeKey(...search.halt) : null;
    return {
      vertexLabel: (v) => (label.has(v) ? `${v}:${label.get(v)}` : v),
      vertexClass: (v) => (!label.has(v) ? 'is-muted' : label.get(v) % 2 === 0 ? 'side-a' : 'side-b')
        + (done && search.base === v ? ' is-selected' : ''),
      edgeClass: (a, b) => {
        const k = edgeKey(a, b);
        return [keys.has(k) ? 'is-matched' : '', special.has(k) ? 'on-path' : stem.has(k) ? 'is-stem' : '', k === halt ? 'is-halt' : '', tree.has(k) ? '' : 'is-faint'].join(' ');
      },
    };
  }

  function show(i) {
    if (!search) return;
    const done = i >= search.events.length;
    let text;
    if (!done) {
      const e = search.events[i];
      text = e.v === null
        ? `${e.w} is unmatched: label 0 (N₀).`
        : `From ${e.v} (label ${e.label - 1}, ${(e.label - 1) % 2 === 0 ? 'even → use a non-matching edge' : 'odd → use its matching edge'}) reach ${e.w}: label ${e.label}.`;
      setChildren(note, h('p', {}, text));
      contractedBox.hidden = true;
    } else if (search.result === 'maximum') {
      setChildren(note, h('p', {}, h('span', { class: 'good' }, '✓ The search ends without HALT: M is a maximum matching. '),
        '(Even vertices only touch odd ones, so #even = #odd + |N₀| and every matching leaves at least |N₀| vertices unmatched.)'));
    } else if (search.result === 'augmenting') {
      setChildren(note, h('p', {}, `HALT at edge {${search.halt.join(', ')}}: the two parent paths are disjoint, so together with this edge they form an augmenting path (thick): ${search.path.join(' – ')}.`),
        h('div', { class: 'button-row' }, button('Augment M along it', () => { M = augment(M, search.path); rebuild(); })));
    } else {
      setChildren(note,
        h('p', {}, `HALT at edge {${search.halt.join(', ')}}: both parent paths lead back to the common ancestor s = ${search.base} (even label). `
          + `The odd cycle (${[...search.blossom, search.blossom[0]].join(', ')}) is a blossom (thick), the path ${search.stem.join(' – ')} to N₀ its stem (dotted).`),
        h('div', { class: 'button-row' }, button('Contract the blossom', () => {
          const { graph, matching, name } = contractBlossom(editor.graph, M, search.blossom);
          const pos = { ...editor.positions };
          const xs = search.blossom.map((v) => pos[v]);
          pos[name] = { x: xs.reduce((s, p) => s + p.x, 0) / xs.length, y: xs.reduce((s, p) => s + p.y, 0) / xs.length };
          const mk = new Set(matching.map((e) => edgeKey(...e)));
          const r = alternatingSearch(graph, matching);
          contracted.update({ graph, positions: pos, edgeClass: (a, b) => (mk.has(edgeKey(a, b)) ? 'is-matched' : ''), vertexClass: (v) => (v === name ? 'is-focus' : '') });
          contractedBox.hidden = false;
          setChildren(note.lastChild, h('span', { class: 'widget__hint' },
            `Lemma: M has an augmenting path in G ⇔ M′ has one in G′. Searching in G′: ${r.result === 'maximum' ? 'none exists, so M is maximum in G too.' : r.result === 'augmenting' ? `found ${r.path.join(' – ')}.` : 'another blossom – contract again.'}`));
        })));
    }
    editor.redraw();
  }

  const stepper = createStepper({ onStep: show });
  setChildren(el, editor.element, stepper.element, note, contractedBox,
    h('p', { class: 'widget__hint' }, 'Labels “v:i” show the BFS layer. Blue: even, orange: odd · red edges: M · thick: augmenting path / blossom · dotted: stem.'));
  editor.start();
}
