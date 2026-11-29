/**
 * Widget: Ford–Fulkerson step by step. Each step finds an s–t path in the residual network (arcs with
 * c′(u, v) > 0), pushes the bottleneck amount along it and repeats. When t can no longer be reached, the
 * reached set R gives a cut (R, V \ R) whose capacity equals |f| – max flow = min cut.
 * The choice of augmenting path: shortest (Edmonds–Karp), depth-first, or deliberately the "worst" one.
 */
import { h, setChildren, chips, segmented, controls, table, stat, stats } from '../core/dom.js';
import { graphView } from '../core/graph-view.js';
import { createStepper } from '../core/stepper.js';
import { NETWORKS } from '../data/graphs.js';
import { Graph } from '../lib/graphs/graph.js';
import { arcKey, cutCapacity, makeNetwork, maxFlow, residual } from '../lib/graphs/flow.js';

const fmtNum = (x) => String(Math.round(x * 1000) / 1000);

export default function mount(el, { example = 'lecture', strategy = 'bfs', showStrategy = true } = {}) {
  let key = example; let mode = strategy; let display = 'flow';
  let net; let positions; let vertexGraph; let run;
  const view = graphView({ ariaLabel: 'Flow network', radius: 17 });
  const figures = h('div');
  const note = h('p', { class: 'verdict' });
  const log = h('div');

  function load() {
    const spec = NETWORKS[key];
    net = makeNetwork(Object.keys(spec.vertices), spec.arcs, spec.s, spec.t);
    positions = Object.fromEntries(Object.entries(spec.vertices).map(([v, [x, y]]) => [v, { x, y }]));
    vertexGraph = new Graph(net.vertices);
    run = maxFlow(net, { strategy: mode });
    stepper.setCount(run.steps.length);
  }

  function show(i) {
    const step = run.steps[i];
    const f = step.flow;
    const last = step.path === null;
    const pathArcs = new Set(step.path ? step.path.slice(1).map((v, j) => arcKey(step.path[j], v)) : []);
    const R = new Set(last ? run.cut : []);
    let arcs;
    if (display === 'flow') {
      arcs = [...net.cap].map(([k, c]) => {
        const [u, v] = k.split('>');
        const x = f.get(k) ?? 0;
        const crossing = last && R.has(u) && !R.has(v);
        return { u, v, label: `${fmtNum(x)}/${fmtNum(c)}`, className: crossing ? 'is-cut' : pathArcs.has(k) ? 'is-path' : x >= c && c > 0 ? 'is-full' : x > 0 ? 'is-flow' : '' };
      });
    } else {
      arcs = [];
      for (const u of net.vertices) {
        for (const v of net.vertices) {
          if (u === v) continue;
          const r = residual(net, f, u, v);
          if (r > 1e-12) arcs.push({ u, v, label: fmtNum(r), className: pathArcs.has(arcKey(u, v)) ? 'is-path' : '' });
        }
      }
    }
    view.update({
      graph: vertexGraph, positions, arcs,
      vertexClass: (v) => (last ? (R.has(v) ? 'side-a' : 'side-b') : v === net.s || v === net.t ? 'is-focus' : ''),
    });
    setChildren(figures, stats(
      stat('flow value |f|', fmtNum(step.value)),
      stat('augmentations so far', String(i)),
      last ? stat('capacity of the cut (R, V \\ R)', fmtNum(cutCapacity(net, run.cut))) : stat('bottleneck c′ on the red path', fmtNum(step.bottleneck)),
    ));
    if (!last) {
      note.textContent = `Residual s–t path ${step.path.join(' → ')} (red) with ${step.path.length - 1} arcs; its smallest residual capacity is ${fmtNum(step.bottleneck)}. Push ${fmtNum(step.bottleneck)} more units along it (cancelling reverse flow first).`;
    } else {
      note.textContent = `t cannot be reached any more. The reached vertices R = {${run.cut.join(', ')}} (blue) and the rest (orange) form a cut. Every arc leaving R is full (dashed) and every arc entering R is empty, so c(R, V \\ R) = ${fmtNum(cutCapacity(net, run.cut))} = |f|: the flow is maximum and the cut is minimum.`;
    }
    const rows = run.steps.slice(0, i + 1).filter((s) => s.path).map((s, j) => ({
      className: j === i ? 'row-current' : '', cells: [String(j + 1), s.path.join('→'), fmtNum(s.bottleneck), String(s.dist), fmtNum(s.value + s.bottleneck)],
    }));
    setChildren(log, rows.length > 40
      ? h('p', { class: 'widget__hint' }, `${rows.length} augmentations – table omitted.`)
      : table(['#', 'augmenting path', 'pushed', 'length', '|f| after'], rows));
  }

  const stepper = createStepper({ onStep: show, nextLabel: 'Augment →', autoplayDelay: 250 });
  setChildren(el,
    chips('Network:', Object.entries(NETWORKS).map(([k, n]) => ({ key: k, label: n.label })), (item) => { key = item.key; load(); }),
    controls(
      showStrategy ? segmented({
        label: 'Choice of augmenting path',
        options: [{ value: 'bfs', label: 'shortest (Edmonds–Karp)' }, { value: 'dfs', label: 'depth-first' }, { value: 'worst', label: 'worst choice' }],
        value: mode, onChange: (v) => { mode = v; load(); },
      }) : null,
      segmented({ label: 'Show', options: [{ value: 'flow', label: 'flow / capacity' }, { value: 'residual', label: 'residual network c′' }], value: display, onChange: (v) => { display = v; show(stepper.index); } }),
    ),
    view.element, stepper.element, figures, note,
    h('details', { class: 'widget__details' }, h('summary', {}, 'Augmentations so far'), log));
  load();
}
