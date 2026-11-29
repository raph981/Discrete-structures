/**
 * Widget: cut vertices, cut edges, blocks and the block tree B_G.
 * Edges are colored by their block (the blocks partition E(G)); cut vertices are drawn as squares-in-spirit
 * (thick outline). Next to the graph the block tree is drawn: block nodes B1, B2, … and cut vertices.
 */
import { h, setChildren } from '../core/dom.js';
import { graphEditor } from '../core/graph-editor.js';
import { graphView } from '../core/graph-view.js';
import { edgeKey } from '../lib/graphs/graph.js';
import { blockKind, blockTree, cutEdges } from '../lib/graphs/blocks.js';
import { bfs, isConnected } from '../lib/graphs/paths.js';

const COLORS = 8;

/** Simple layered layout of a tree for the block-tree view. */
function treeLayout(T) {
  if (!T.order) return {};
  const root = T.vertices.find((v) => v.startsWith('B')) ?? T.vertices[0];
  const { layers } = bfs(T, root);
  const positions = {};
  layers.forEach((L, i) => L.forEach((v, k) => {
    positions[v] = { x: 40 + (i * 520) / Math.max(1, layers.length - 1), y: (360 * (k + 1)) / (L.length + 1) };
  }));
  return positions;
}

export default function mount(el, { example = 'blocky' } = {}) {
  let info = null;
  const treeView = graphView({ ariaLabel: 'Block tree', draggable: true, radius: 24 });
  treeView.element.classList.add('graph--large');
  const text = h('div', { class: 'verdict' });

  const editor = graphEditor({
    example,
    examples: ['blocky', 'bowtie', 'tree', 'petersen'],
    maxVertices: 14,
    decorate: () => {
      if (!info) return {};
      const blockOf = new Map();
      info.blocks.forEach((b, i) => b.edges.forEach(([u, v]) => blockOf.set(edgeKey(u, v), i)));
      const bridges = new Set(cutEdges(editor.graph).map(([u, v]) => edgeKey(u, v)));
      const cuts = new Set(info.cuts);
      return {
        edgeClass: (u, v) => `ecolor-${(blockOf.get(edgeKey(u, v)) % COLORS) + 1}${bridges.has(edgeKey(u, v)) ? ' is-bridge' : ''}`,
        vertexClass: (v) => (cuts.has(v) ? 'is-cut-vertex' : ''),
      };
    },
    onChange: (G) => {
      info = blockTree(G);
      const connected = isConnected(G);
      treeView.update({
        graph: info.tree,
        positions: treeLayout(info.tree),
        vertexClass: (v) => (v.startsWith('B') ? `color-${((Number(v.slice(1)) - 1) % COLORS) + 1} is-block-node` : 'is-cut-vertex'),
      });
      setChildren(text,
        h('p', {}, h('strong', {}, `${info.blocks.length} block${info.blocks.length === 1 ? '' : 's'}: `)),
        h('ul', { class: 'block-list' }, info.blocks.map((b, i) => h('li', { class: `ecolor-text-${(i % COLORS) + 1}` },
          `B${i + 1} = {${b.vertices.join(', ')}} – ${blockKind(b)}`))),
        h('p', {}, `Cut vertices (thick outline): ${info.cuts.length ? info.cuts.join(', ') : 'none'}. Cut edges (dashed): ${cutEdges(G).map(([u, v]) => `${u}${v}`).join(', ') || 'none'}.`),
        h('p', { class: 'widget__hint' }, connected
          ? 'Right: the block tree B_G. Every cut vertex is joined to the blocks that contain it – and the result is always a tree.'
          : 'G is not connected, so B_G is a forest (one tree per component).'),
      );
    },
  });

  setChildren(el,
    h('div', { class: 'widget-columns' },
      h('figure', { class: 'graph-figure' }, h('figcaption', { class: 'graph-caption' }, 'G (editable), edges colored by block'), editor.element),
      h('figure', { class: 'graph-figure' }, h('figcaption', { class: 'graph-caption' }, 'Block tree B_G'), treeView.element)),
    text);
  editor.start();
}
