/**
 * Lecture 10: Hall's theorem
 * Hall's condition, its proof via König, k-regular bipartite graphs have perfect matchings,
 * and 2k-regular graphs have a 2-factor (a partition of the vertices into cycles).
 */
import { box, exercise, lead, proof, tx, widget } from './blocks.js';

const hall = {
  id: 'halls-theorem',
  title: "Hall's theorem",
  body: tx`
    ${lead(tx`When can every vertex on one side be matched? Clearly every group $S$ of vertices in $A$ needs at least $|S|$ possible partners. Hall's theorem says this obvious necessary condition is also sufficient.`)}
    ${box('theorem', "(Hall)", tx`Let $G$ be a bipartite graph with partite sets $A$ and $B$. There is a matching that covers all vertices of $A$ if and only if
      $$|N(S)| \ge |S| \qquad \text{for every } S \subseteq A,$$
      where $N(S)$ is the set of vertices not in $S$ adjacent to something in $S$. This is called <dfn>Hall's condition</dfn>.`)}
    ${widget('hall', {}, tx`Click vertices of A to form S. In “Hall fails”, a₁, a₂, a₃ only know b₁ and b₂ – three people, two partners. “Find a violating S” uses the construction from the proof.`)}
    ${proof(tx`Straightforward: if some $S$ has $|N(S)| < |S|$, the vertices of $S$ would need $|S|$ different partners, all inside $N(S)$ – so not all of them can be matched.`, '“⇒”')}
    ${proof(tx`Contrapositive: we show that if no matching covers $A$, then Hall's condition fails.
      By König's theorem, the maximum matching size equals the minimum size of a vertex cover, so there is a cover $C$ with $|C| < |A|$. Let $S = A \setminus C$.
      Every edge at a vertex of $S$ must be covered by its other end, so $N(S) \subseteq B \cap C$. But then
      $$|N(S)| \le |B \cap C| = |C| - |A \cap C| = |C| - (|A| - |S|) \le |S| - 1.$$`, '“⇐” (using König\'s theorem)')}
  `,
};

const corollaries = {
  id: 'corollaries',
  title: 'Regular graphs: perfect matchings and 2-factors',
  body: tx`
    ${box('corollary', '', tx`A $k$-regular bipartite graph (with $k \ge 1$) has a perfect matching.`)}
    ${exercise('Prove the corollary (an exercise in the lecture).',
    tx`Counting edges from each side: $k|A| = e(G) = k|B|$, so $|A| = |B|$. For $S \subseteq A$, the $k|S|$ edges at $S$ all end in $N(S)$, and each vertex of $N(S)$ receives at most $k$ of them. So $k|N(S)| \ge k|S|$, i.e. Hall's condition holds. A matching covering $A$ then covers $B$ too, since $|A| = |B|$: it is perfect.`, 'Exercise from the lecture')}
    ${box('corollary', '(2-factors)', tx`For any $2k$-regular graph $G$, $V(G)$ can be partitioned into sets $C_1, \dots, C_\ell$ such that each $C_i$ is the vertex set of a cycle in $G$.
      Equivalently, there is $F \subseteq E(G)$ such that each vertex of $G$ is incident to exactly 2 edges of $F$ (a <dfn>2-factor</dfn>).
      ${proof(tx`It is enough to show this for connected graphs (use the result on each component). Since $G$ is $2k$-regular, all degrees are even, so by Euler's theorem there is an Eulerian tour.
        Choose a direction for the tour and direct every edge along it; call the result $D$. Every time the tour passes a vertex it enters and leaves once, so $|N^+(v)| = |N^-(v)| = k$ for all $v$ – written $d^+(v) = d^-(v) = k$.
        <p>Next, split each vertex $v$ into $v^+$ and $v^-$, such that edges go out of $v^+$ and into $v^-$. Arrange the $v^+$'s and $v^-$'s into two sides and ignore the directions again:
          this is a $k$-regular bipartite graph, so by the previous corollary it has a perfect matching.</p>
        <p>Finally, merge each $v^+$ and $v^-$ back together: each vertex is incident to exactly two (former) matching edges – one from $v^+$, one from $v^-$.</p>`)}`)}
    ${widget('two-factor', {}, tx`The proof in four steps on a 4-regular graph: orient along an Eulerian tour, split every vertex, take a perfect matching, merge. The chosen edges form disjoint cycles through all vertices.`)}
    ${exercise('Why does the corollary need the degrees to be even? Does the cube Q₃ (3-regular) have a 2-factor anyway?',
    tx`The proof needs an Eulerian tour, which requires even degrees. But the conclusion can still hold: Q₃ has a Hamiltonian cycle through all 8 vertices, which is a 2-factor. (The Petersen graph is 3-regular, has a 2-factor – two 5-cycles – but no Hamiltonian cycle.)`)}
  `,
};

/** @type {import('./index.js').Lecture} */
export default {
  id: 'lecture10',
  number: 10,
  title: "Hall's theorem",
  summary: "Hall's condition |N(S)| ≥ |S| decides whether one side of a bipartite graph can be matched, proved with König's theorem; consequences for regular graphs: perfect matchings and 2-factors.",
  sections: [hall, corollaries],
};
