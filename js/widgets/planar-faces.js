/**
 * Widget: plane drawings, faces and Euler's formula (lecture 14). Drag vertices; crossing edges are red.
 * Once the drawing is plane, its faces are colored (the outer face stays white) and the widget checks
 * n − m + f = 2 (for connected graphs), the edge bound m ≤ 3n − 6 and – optionally – the girth bound
 * m ≤ g/(g − 2) · (n − 2) from exercise sheet 7.
 */
import { h, setChildren, stat, stats, fmt } from '../core/dom.js';
import { graphEditor } from '../core/graph-editor.js';
import { edgeKey } from '../lib/graphs/graph.js';
import { girth } from '../lib/graphs/paths.js';
import { drawingProblems, faces } from '../lib/graphs/planar.js';

const COLORS = 8;

export default function mount(el, {
  example = 'cubePlane', examples = ['cubePlane', 'k4plane', 'triangulation', 'tree', 'k5', 'k33'], girthBound = false,
} = {}) {
  let info = null;
  const figures = h('div');
  const status = h('div', { class: 'verdict' });

  const editor = graphEditor({
    example,
    examples,
    maxVertices: 14,
    decorate: () => {
      if (!info) return {};
      const bad = new Set(info.problems.crossing.flat().map(([a, b]) => edgeKey(a, b)));
      info.problems.through.forEach(({ edge }) => bad.add(edgeKey(...edge)));
      return {
        edgeClass: (a, b) => (bad.has(edgeKey(a, b)) ? 'is-crossing' : ''),
        faces: info.plane ? info.faces.faces.filter((f) => !f.outer).map((f, i) => ({ points: f.points, className: `color-${(i % COLORS) + 1}` })) : [],
      };
    },
    onChange: () => describe(),
    view: { onDrag: () => describe() },
  });

  function describe() {
    const G = editor.graph;
    const problems = drawingProblems(G, editor.positions);
    const plane = problems.crossing.length === 0 && problems.through.length === 0;
    const F = plane ? faces(G, editor.positions) : null;
    info = { problems, plane, faces: F };
    const n = G.order; const m = G.size;
    const tiles = [stat('n = |V|', String(n)), stat('m = |E|', String(m))];
    if (plane) {
      tiles.push(stat('f = faces', String(F.count), 'incl. the outer face'));
      tiles.push(stat('n − m + f', String(n - m + F.count), F.componentCount === 1 ? 'connected: always 2' : `${F.componentCount} components: 1 + c`));
    }
    if (n >= 3) tiles.push(stat('edge bound 3n − 6', String(3 * n - 6), m <= 3 * n - 6 ? `m = ${m} ≤ ${3 * n - 6}` : `m = ${m} > ${3 * n - 6}: not planar!`));
    if (girthBound) {
      const g = girth(G).girth;
      if (Number.isFinite(g)) tiles.push(stat(`girth bound (g = ${g})`, fmt((g / (g - 2)) * (n - 2), 2), `g/(g−2)·(n−2) vs. m = ${m}`));
    }
    setChildren(figures, stats(...tiles));
    const triangulation = plane && n >= 3 && F.faces.length > 0 && F.componentCount === 1 && F.faces.every((f) => f.walk.length === 3);
    setChildren(status,
      h('p', {}, plane
        ? h('span', { class: 'good' }, `✓ A plane drawing with ${F.count} faces (the white outside is the outer face).`)
        : h('span', { class: 'bad' }, `✗ Not a plane drawing: ${problems.crossing.length} pair${problems.crossing.length === 1 ? '' : 's'} of crossing edges (red)${problems.through.length ? ', an edge through a vertex' : ''}. Drag vertices to untangle it.`)),
      triangulation ? h('p', {}, `Every face is a triangle: a triangulation, so m = 3n − 6 = ${3 * n - 6}. Also Σ(6 − d(v)) = ${G.vertices.reduce((s, v) => s + 6 - G.degree(v), 0)} (always 12).`) : null,
      m > 3 * n - 6 && n >= 3 ? h('p', {}, h('span', { class: 'bad' }, 'More than 3n − 6 edges: no drawing of this graph can be plane, however you drag.')) : null,
    );
    editor.redraw();
  }

  setChildren(el, editor.element, figures, status);
  editor.start();
}
