/**
 * Widget: Edmonds' blossom algorithm (lecture 13), phase by phase.
 * Each phase searches; every blossom found is contracted to a single vertex and the search is repeated in the
 * smaller graph. If an augmenting path appears, the blossoms are re-expanded one by one (the lemma, "⇐"),
 * and M is augmented. If neither a path nor a blossom is found, M is maximum.
 */
import { h, setChildren, chips, stat, stats } from '../core/dom.js';
import { graphView } from '../core/graph-view.js';
import { createStepper } from '../core/stepper.js';
import { loadExample } from '../data/graphs.js';
import { edgeKey } from '../lib/graphs/graph.js';
import { edmonds } from '../lib/graphs/matching.js';
import { cycleEdges } from '../lib/graphs/paths.js';

const EXAMPLES = {
  blossomPath: { label: 'Triangle with stems', start: [['b', 'g'], ['c', 'e']] },
  blossom: { label: 'Blossom with stem', start: [['s1', 'b'], ['c1', 'c2'], ['c3', 'c4'], ['x', 'y']] },
  petersen: { label: 'Petersen graph', start: [] },
  c5: { label: 'Cycle C₅', start: [] },
};

const pathKeys = (p) => new Set((p ?? []).slice(1).map((v, i) => edgeKey(p[i], v)));

export default function mount(el, { example = 'blossomPath' } = {}) {
  let frames = [];
  const view = graphView({ ariaLabel: "Edmonds' blossom algorithm", radius: 18 });
  const figures = h('div');
  const note = h('p', { class: 'verdict' });

  function load(key) {
    const { graph, positions } = loadExample(key);
    const run = edmonds(graph, EXAMPLES[key].start);
    frames = [];
    run.phases.forEach(({ M, phase }, p) => {
      // positions per level: a contracted vertex sits at the centre of its blossom
      const pos = [positions];
      phase.levels.forEach((lvl, k) => {
        if (!lvl.blossom) return;
        const next = { ...pos[k] };
        const pts = lvl.blossom.map((v) => pos[k][v]);
        next[lvl.name] = { x: pts.reduce((s, q) => s + q.x, 0) / pts.length, y: pts.reduce((s, q) => s + q.y, 0) / pts.length };
        pos.push(next);
      });
      const depth = phase.levels.length - 1;
      phase.levels.forEach((lvl, k) => {
        frames.push({ p, kind: 'search', lvl, k, pos: pos[k], M });
        if (lvl.blossom) frames.push({ p, kind: 'blossom', lvl, k, pos: pos[k], M });
      });
      if (phase.path) {
        for (let k = depth; k >= 0; k--) frames.push({ p, kind: k === depth ? 'path' : 'lift', lvl: phase.levels[k], k, pos: pos[k], M, path: phase.lifted[k] });
      } else {
        frames.push({ p, kind: 'maximum', lvl: phase.levels[depth], k: depth, pos: pos[depth], M });
      }
    });
    stepper.setCount(frames.length);
  }

  function show(i) {
    const f = frames[i];
    const { graph, matching, search, blossom, name } = f.lvl;
    const mk = new Set(matching.map((e) => edgeKey(...e)));
    const path = f.kind === 'path' || f.kind === 'lift' ? pathKeys(f.path) : new Set();
    const bl = f.kind === 'blossom' ? new Set(cycleEdges(blossom).map(([a, b]) => edgeKey(a, b))) : new Set();
    const contracted = new Set(graph.vertices.filter((v) => /^B\d+$/.test(v)));
    view.update({
      graph, positions: f.pos,
      edgeClass: (a, b) => {
        const key = edgeKey(a, b);
        return [mk.has(key) ? 'is-matched' : '', path.has(key) || bl.has(key) ? 'on-path' : ''].join(' ');
      },
      vertexClass: (v) => [
        f.kind === 'search' || f.kind === 'blossom' ? (search.label.has(v) ? (search.label.get(v) % 2 ? 'side-b' : 'side-a') : 'is-muted') : '',
        contracted.has(v) ? 'is-focus' : '',
        f.kind === 'blossom' && blossom.includes(v) ? 'is-neighbor' : '',
      ].join(' '),
      vertexLabel: (v) => (f.kind === 'search' && search.label.has(v) ? `${v}:${search.label.get(v)}` : v),
    });
    setChildren(figures, stats(
      stat('phase', `${f.p + 1} of ${new Set(frames.map((x) => x.p)).size}`),
      stat('|M|', String(f.M.length)),
      stat('graph', f.k === 0 ? 'G (original)' : `G${'′'.repeat(f.k)} (${f.k} contraction${f.k > 1 ? 's' : ''})`),
    ));
    const r = search.result;
    if (f.kind === 'search') {
      note.textContent = `Alternating BFS from the unmatched vertices (labels “v:i”; blue even, orange odd). Result: ${r === 'maximum' ? 'no HALT' : r === 'augmenting' ? 'an augmenting path' : 'a blossom'}.`;
    } else if (f.kind === 'blossom') {
      note.textContent = `Blossom (${[...blossom, blossom[0]].join(', ')}) with base ${blossom[0]} (thick). Contract it to the single vertex ${name} and search again in the smaller graph.`;
    } else if (f.kind === 'path') {
      note.textContent = `Augmenting path ${f.path.join(' – ')} found${f.k ? ` in the contracted graph` : ''}.${f.k ? ' Now expand the blossoms again, newest first.' : ''}`;
    } else if (f.kind === 'lift') {
      const lvlName = f.lvl.name;
      note.textContent = `Expand ${lvlName} back into its blossom: enter at the base, walk around the even side to the vertex t′ adjacent to the next path vertex. Path: ${f.path.join(' – ')}.`
        + (f.k === 0 ? ` This is an M-augmenting path in G – flipping it gives |M| = ${f.M.length + 1}.` : '');
    } else {
      note.textContent = `No augmenting path and no blossom: M is maximum with ${f.M.length} edges.`;
    }
  }

  const stepper = createStepper({ onStep: show });
  setChildren(el,
    chips('Example:', Object.entries(EXAMPLES).map(([key, e]) => ({ key, label: e.label })), (item) => load(item.key)),
    view.element, stepper.element, figures, note,
    h('p', { class: 'widget__hint' }, 'Red edges: M · thick dashed: blossom or augmenting path · filled vertex: a contracted blossom.'));
  load(example);
}
