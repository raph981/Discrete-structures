/**
 * Lecture 8: 2-connectivity and blocks
 * H-paths, ear decompositions, cut vertices and cut edges, non-separable graphs, blocks,
 * the lemmas on combining non-separable graphs and on the block decomposition, and the block tree.
 */
import { box, exercise, lead, list, proof, tx, widget } from './blocks.js';

const ears = {
  id: 'ear-decomposition',
  title: 'Ear decompositions',
  body: tx`
    ${lead('2-connected graphs can be built up piece by piece: start with a cycle and keep gluing on paths – “ears” – at both ends.')}
    ${box('definition', '(H-path)', tx`If $H$ is a subgraph of $G$, an <dfn>$H$-path</dfn> is a path $P$ in $G$ whose endpoints are in $H$ but whose other vertices
      (the <dfn>interior vertices</dfn> of $P$) are not in $H$. Also, no edge of $P$ is in $E(H)$ – this only matters when $P$ is a single edge, a “chord” of $H$.`)}
    ${box('theorem', '(Ear decomposition)', tx`A graph $G$ is 2-connected if and only if there is a sequence of subgraphs
      $$H_1 \subsetneq H_2 \subsetneq \dots \subsetneq H_k = G$$
      such that $H_1$ is a cycle and $H_{i+1}$ is $H_i$ plus an $H_i$-path. Such a sequence is called an <dfn>ear decomposition</dfn>; the paths are the <dfn>ears</dfn>.`)}
    ${widget('ear-decomposition', {}, 'Step through an ear decomposition. The current ear is drawn thick; earlier ears keep their color. Graphs that are not 2-connected (the bow tie, a tree) have none.')}
    ${proof(tx`Suppose $G$ has an ear decomposition. A cycle is 2-connected. Now suppose $H_i$ is 2-connected and we add an $H_i$-path $P$; delete any one vertex $x$.
      ${list([
    tx`If $x$ is an interior vertex of $P$, then $H_i$ is untouched and connected, and each of the two remaining pieces of $P$ is still attached to $H_i$ at its endpoint.`,
    tx`If $x \in V(H_i)$, then $H_i - x$ is connected (as $H_i$ is 2-connected), and $P$ still hangs on to $H_i - x$ at an endpoint different from $x$.`,
  ])}
      So even with one vertex “blocked”, from every vertex of $H_{i+1}$ one can travel to $H_i$ – and around in $H_i$, which is still connected. By induction $G = H_k$ is 2-connected.`, '“⇐” (ears keep a graph 2-connected)')}
    ${proof(tx`Suppose $G$ is 2-connected. Then $G$ contains a cycle (lecture 7), which is an ear decomposition of itself – just with no ears.
      Let $G' \subsetneq G$ be a subgraph with an ear decomposition; we show that $G'$ has an ear in $G$ (then we can keep growing until we reach $G$).
      Since $G'$ and $G$ are connected, there is either
      ${list([
    tx`an edge $uv \in E(G) \setminus E(G')$ with $u, v \in V(G')$ – then the edge $uv$ itself is an ear of $G'$; or`,
    tx`an edge $uv \in E(G)$ with $u \in V(G')$, $v \notin V(G')$. Since $G$ is 2-connected, $G - u$ is connected, so there is a path $P$ from $v$ to $G'$ that avoids $u$ (stop it at the first vertex of $G'$). Then $u$ followed by $P$ is an ear of $G'$.`,
  ])}`, '“⇒” (2-connected graphs have an ear decomposition)')}
    ${exercise('How many ears does an ear decomposition of a 2-connected graph with n vertices and m edges have?',
    tx`Exactly $m - n$: the cycle has as many edges as vertices, and each ear adds one more edge than (interior) vertices. So every ear decomposition has the same number of ears, $m - n$.`)}
  `,
};

const cutVertices = {
  id: 'cut-vertices-blocks',
  title: 'Cut vertices, cut edges and blocks',
  body: tx`
    ${lead('Next: partitioning any graph into its “2-connected parts”.')}
    ${box('definition', '', tx`
      ${list([
    tx`A <dfn>cut vertex</dfn> of $G$ is a vertex $v$ whose removal increases the number of components (it disconnects some pair of previously connected vertices). If $G$ is connected, a cut vertex is a 1-vertex separator.`,
    tx`A <dfn>cut edge</dfn> of $G$ is an edge $uv$ such that $G - uv$ (keeping $u, v \in V(G)$) has more components – equivalently, an edge contained in no cycle.`,
    tx`A <dfn>non-separable</dfn> graph is one that is connected and has no cut vertex – 2-connected without the requirement of at least 3 vertices. So a graph is non-separable iff it is 2-connected, or a single edge, or a single vertex.`,
    tx`A <dfn>block</dfn> of $G$ is a maximal non-separable subgraph of $G$ (maximal with respect to $\subseteq$): if $S$ is the set of all non-separable subgraphs of $G$, a block is a $B \in S$ such that $B \subseteq A \in S$ implies $B = A$.`,
  ])}`)}
    <p>Blocks are precisely the following three kinds of subgraphs: maximal 2-connected subgraphs, cut edges, and isolated vertices.</p>
    ${box('lemma', '(Combining non-separable graphs)', tx`If $S_1$ and $S_2$ are non-separable subgraphs of $G$ with $|V(S_1) \cap V(S_2)| \ge 2$, then $S_1 \cup S_2$
      (vertex set $V(S_1) \cup V(S_2)$, edge set $E(S_1) \cup E(S_2)$) is also non-separable.
      ${proof(tx`Trivial if $|V(S_1) \cup V(S_2)| \le 2$, so assume at least 3 vertices. We show: for any distinct $u, v, w$ there is a $u$–$v$ path in $S_1 \cup S_2$ avoiding $w$.
        ${list([
    tx`If $u, v \in V(S_1)$, this holds since $S_1$ is non-separable (similarly for $u, v \in V(S_2)$).`,
    tx`Otherwise (without loss of generality) $u \in V(S_1) \setminus V(S_2)$ and $v \in V(S_2) \setminus V(S_1)$. Pick $z \in V(S_1) \cap V(S_2) \setminus \{w\}$ – it exists since the intersection has at least 2 vertices. By the first case there is a $u$–$z$ path in $S_1$ and a $z$–$v$ path in $S_2$, both avoiding $w$; together they give a $u$–$v$ walk avoiding $w$.`,
  ])}`)}`)}
    ${box('lemma', '(Block decomposition)', tx`Let $G$ be a graph. Then
      <ol type="i">
        <li>two different blocks $B_1, B_2$ share at most a single vertex, and if they share one, it is a cut vertex;</li>
        <li>each edge of $G$ lies in exactly one block – the blocks partition $E(G)$.</li>
      </ol>
      ${proof(tx`(i) Suppose $|V(B_1) \cap V(B_2)| \ge 2$. By the previous lemma $B_1 \cup B_2$ is non-separable. As the blocks are distinct and maximal, $B_1 \not\subseteq B_2$, so $B_1 \subsetneq B_1 \cup B_2$ – then $B_1$ was not maximal. Contradiction.
        <p>Now suppose $B_1 \cap B_2 = \{v\}$. Again there are $w \in V(B_1) \setminus V(B_2)$ and $x \in V(B_2) \setminus V(B_1)$, and we may take them adjacent to $v$.
          If $v$ were not a cut vertex, there would be a $w$–$x$ path $P$ avoiding $v$, and $P + v$ would be a cycle $C$. By the lemma (twice), $(B_1 \cup C) \cup B_2$ is non-separable – contradicting the maximality of $B_1$ and $B_2$.</p>
        <p>(ii) A single edge is non-separable, so it lies in some block; by (i) it cannot lie in two (it would give them 2 common vertices).</p>`)}`)}
  `,
};

const blockTree = {
  id: 'block-tree',
  title: 'The block tree',
  body: tx`
    ${box('definition', '(Block graph)', tx`For a connected graph $G$ define the bipartite graph $B_G$ with vertex set $X \cup \mathcal{B}$, where $X$ is the set of cut vertices of $G$ and $\mathcal{B}$ the set of blocks, and edges
      $$E(B_G) = \{\{v, b\} : v \in X,\ b \in \mathcal{B},\ v \in V(b)\}.$$`)}
    ${box('theorem', '(Block tree)', tx`$B_G$ is a tree.
      ${proof(tx`<strong>Connected.</strong> Every cut vertex lies in a block, so it suffices to show that any two blocks are connected in $B_G$. If $|V(G)| \ge 2$, every block contains an edge ($G$ is connected).
        For blocks $B_1 \ne B_2$, pick an edge in each and a path in $G$ joining them. Label every edge of the path with its block. Where two consecutive edges belong to different blocks, their common vertex is a cut vertex (by (i) above) lying in both blocks.
        Reading off the labels gives a walk $B_1, x, B_4, y, B_3, z, B_2, \dots$ in $B_G$.
        <p><strong>Acyclic.</strong> Suppose $B_G$ had a cycle $(x_1, B_1, x_2, B_2, \dots, x_k, B_k)$ with $k \ge 2$. For each $i$ there is an $x_i$–$x_{i+1}$ path using only edges of $B_i$ (and an $x_k$–$x_1$ path in $B_k$).
          Joining these paths creates a cycle $C$, but then $B_1 \cup \dots \cup B_k \cup C$ ($= B_1 \cup \dots \cup B_k$) is non-separable, by repeated use of the lemma – contradicting the maximality of the blocks.</p>`)}`)}
    ${widget('blocks', {}, 'Edges are colored by block, cut vertices have a thick outline and cut edges are dashed. Edit the graph: adding an edge that closes a cycle merges blocks, and the block tree on the right always stays a tree.')}
    ${exercise('Show that every connected graph with at least 2 vertices has at least two vertices that are not cut vertices.',
    tx`If $G$ is non-separable, no vertex is a cut vertex. Otherwise the block tree has at least 2 leaves, and leaves of $B_G$ are blocks (a cut vertex lies in at least 2 blocks). A leaf block contains exactly one cut vertex, and at least one more vertex, which is not a cut vertex. Two leaf blocks give two such vertices.`)}
  `,
};

/** @type {import('./index.js').Lecture} */
export default {
  id: 'lecture8',
  number: 8,
  title: '2-connectivity and blocks',
  summary: 'Ear decompositions characterize 2-connected graphs. Cut vertices and cut edges split every graph into blocks, which form a tree.',
  sections: [ears, cutVertices, blockTree],
};
