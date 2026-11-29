/**
 * Widget: Ford–Fulkerson need not stop with irrational capacities (lecture 12). The residual capacities of the
 * three special arcs are always powers of φ = (√5 − 1)/2; the paths Q₁, Q₂, Q₁, Q₃ repeat forever and the flow
 * value creeps towards 1 + √5 ≈ 3.236 – far below the true maximum.
 */
import { h, setChildren, slider, controls, table } from '../core/dom.js';
import { renderPlot } from '../core/plot.js';
import { irrationalExample } from '../lib/graphs/flow.js';

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const pow = (e) => (e === null ? '0' : e === 0 ? '1' : e === 1 ? 'φ' : `φ${String(e).split('').map((d) => SUP[d]).join('')}`);
const triple = (es) => `[${es.map(pow).join(', ')}]`;

export default function mount(el, { steps = 12 } = {}) {
  const tableBox = h('div');
  const plotBox = h('div', { class: 'plot-container' });
  const limit = 1 + Math.sqrt(5);

  function update(n) {
    const rows = irrationalExample(n);
    setChildren(tableBox, table(['step', 'path', 'residual before', 'pushed', 'residual after', 'total |f|'],
      rows.map((r) => [String(r.step), r.path, triple(r.beforeExp), pow(r.amountExp), triple(r.afterExp), r.total.toFixed(6)])));
    const long = irrationalExample(60);
    renderPlot(plotBox, {
      x: { min: 0, max: 60, label: 'augmentation step' },
      y: { min: 0, max: 3.6, label: '|f|' },
      series: [
        { label: 'flow value |f|', color: 1, points: [[0, 0], ...long.map((r) => [r.step, r.total])] },
        { label: '1 + √5 ≈ 3.236 (never reached)', color: 5, dashed: true, points: [[0, limit], [60, limit]] },
      ],
      ariaLabel: 'Flow value approaching 1 + √5',
    });
  }

  setChildren(el,
    controls(slider({ label: 'rows shown', min: 4, max: 24, step: 4, value: steps, onInput: update })),
    h('p', { class: 'widget__hint' }, 'Residual capacities [c′(w,x), c′(y,x), c′(y,z)], computed exactly as powers of φ using 1 − φ = φ².'),
    tableBox, plotBox);
  update(steps);
}
