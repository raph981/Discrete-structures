/**
 * Widget: the "art gallery" lemma used in the proof of Fáry's theorem. Drag the corners of a polygon;
 * the green points are the interior positions from which every corner can be seen along a straight
 * segment that stays inside the polygon. Placing the removed vertex v there lets us draw all its edges straight.
 */
import { h, setChildren, chips } from '../core/dom.js';
import { graphView } from '../core/graph-view.js';
import { POLYGONS } from '../data/graphs.js';
import { Graph } from '../lib/graphs/graph.js';
import { isSimplePolygon, seeAllPoints } from '../lib/graphs/planar.js';

export default function mount(el, { example = 'tee' } = {}) {
  let ids = []; let positions = {}; let graph;
  const view = graphView({ ariaLabel: 'Polygon and the points that see all of its corners', radius: 11, onDrag: () => draw() });
  const status = h('p', { class: 'verdict' });

  function load(key) {
    const pts = POLYGONS[key].points;
    ids = pts.map((_, i) => String(i + 1));
    positions = Object.fromEntries(pts.map(([x, y], i) => [ids[i], { x, y }]));
    graph = new Graph(ids, ids.map((v, i) => [v, ids[(i + 1) % ids.length]]));
    draw();
  }

  function draw() {
    const poly = ids.map((v) => positions[v]);
    const simple = isSimplePolygon(poly);
    const dots = simple ? seeAllPoints(poly, 10) : [];
    view.update({ graph, positions, faces: [{ points: poly, className: 'is-region' }], dots });
    status.textContent = !simple
      ? 'The sides cross – this is not a polygon any more. Drag a corner back.'
      : dots.length
        ? `${ids.length} corners: the green points see every corner. Put v at any of them and draw its ${ids.length} edges as straight segments.`
        : `${ids.length} corners: no point sees every corner! The lemma only promises such a point for small polygons – in Fáry's proof the face around v has at most 5 corners.`;
  }

  setChildren(el,
    chips('Polygon:', Object.entries(POLYGONS).map(([key, p]) => ({ key, label: p.label })), (item) => load(item.key)),
    view.element, status,
    h('p', { class: 'widget__hint' }, 'Drag the corners. Green dots are sampled positions that see all corners.'));
  load(example);
}
