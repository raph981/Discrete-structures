/**
 * Lecture 12: Ford–Fulkerson, Edmonds–Karp and matchings in general graphs
 * Rational and irrational capacities (a flow that never terminates), Edmonds–Karp with O(m²n) running time,
 * the alternating search for general graphs, blossoms and stems, and the blossom contraction lemma.
 */
import { box, exercise, lead, list, proof, tx, widget } from './blocks.js';

const irrational = {
  id: 'irrational-capacities',
  title: 'Non-integer capacities',
  body: tx`
    ${lead('The algorithm from last lecture is the Ford–Fulkerson algorithm. Its termination proof used integer capacities. What happens otherwise?')}
    <p>If the capacities are all <strong>rational</strong>, multiply them by a common denominator $k$: an equivalent problem with integer capacities. But if we allow <strong>irrational</strong> capacities, Ford–Fulkerson may run forever – and even converge to the wrong value.</p>
    ${box('example', '', tx`$V(H) = \{s, t, w, x, y, z\}$. All ordered pairs $(u, v)$ are directed edges, and all capacities are $\infty$ (or some very large number $N$) except
      $$c(w, x) = \phi, \qquad c(y, x) = 0, \qquad c(y, z) = 1, \qquad\text{where } \phi = \frac{\sqrt5 - 1}{2} \approx 0.618, \text{ so } \phi^2 + \phi - 1 = 0 \iff 1 - \phi = \phi^2.$$
      We keep track of the residual capacities $[c'(w, x), c'(y, x), c'(y, z)]$ of these three edges, which start at $[\phi, 0, 1]$, and use the augmenting paths whose trace along the line $w\,x\,y\,z$ is
      $Q_1 = (w, x, y, z)$, $Q_2 = (y, x, w)$, $Q_3 = (z, y, x)$, in the order $Q_1, Q_2, Q_1, Q_3$ – over and over.`)}
    ${widget('irrational-flow', {}, tx`Exactly as in the table of the notes: after $4k$ updates the residual capacities are $[\phi^{2k+1}, 0, \phi^{2k}]$, so we are never done.`)}
    <p>The total flow tends to $2\sum_{i \ge 1} \phi^i = \frac{2\phi}{1 - \phi} = \frac{2}{\phi} = 2(\phi + 1) = 1 + \sqrt5 \approx 3.236$.
      But if “$\infty$” is replaced by a large $N$, the maximum flow equals the minimum cut $= 5N > 1 + \sqrt5$. So the algorithm does not even converge to the maximum.</p>
  `,
};

const edmondsKarp = {
  id: 'edmonds-karp',
  title: 'The Edmonds–Karp algorithm',
  body: tx`
    ${lead('How to fix this? In the graph exploration, always look for the shortest (allowed) s–t path – i.e. use BFS.')}
    <p>With network $H$ and flow $f$, let $H'$ consist of the edges of $H$ with positive residual capacity – this is what we are exploring. Suppose at time $T$, $\mathrm{dist}_{H'}(s, t) = k$,
      and let $N_i = \{v : \mathrm{dist}_{H'}(s, v) = i\}$ <em>at time $T$</em>. These sets are fixed from now on, although $H'$ changes.</p>
    ${box('claim', '', tx`For all later time steps, as long as $\mathrm{dist}(s, t) = k$: for $i \in \{0, \dots, k-1\}$ the only edges of $H'$ leaving $N_i$ go to some $N_j$ with $j \le i + 1$ (if $j = i + 1$, call it a <dfn>forward edge</dfn>).
      After each flow update, no forward edges appear and at least one disappears.
      ${proof(tx`Inductively, assuming the above: any $s$–$t$ path of length $k$ must traverse $N_1, N_2, \dots, N_{k-1}$ in order, so all its edges are forward edges.
        Pushing flow along it can only create residual edges in the opposite direction – “backward” edges, from $N_i$ to $N_{i-1}$ – and at least one edge on the path (the bottleneck) gets residual capacity 0 and disappears from $H'$.`)}`)}
    <p>By the claim, $\mathrm{dist}(s, t)$ never decreases, and after at most $|E(H)|$ steps (at least the number of forward edges at the beginning) it must increase.
      Each exploration and flow update takes $O(m)$ time (assuming $m \ge n$), there are at most $|E(H)| = m$ updates with $\mathrm{dist}(s, t) = k$ for each $k$, and $\mathrm{dist}(s, t) \in \{1, \dots, n\}$, so there are at most $mn$ flow updates.</p>
    ${box('theorem', '(Edmonds–Karp)', tx`Using shortest augmenting paths, the algorithm stops after at most $mn$ flow updates and takes $O(m^2 n)$ time – for any real capacities.`)}
    ${widget('flow-network', { example: 'diamond', strategy: 'worst' }, tx`“Bad choices matter”: always taking the path through the middle edge (worst choice) needs 200 augmentations. Edmonds–Karp needs 2. The “length” column shows that with shortest paths the path length never decreases.`)}
  `,
};

const generalMatchings = {
  id: 'general-matchings',
  title: 'Matchings in general graphs',
  body: tx`
    ${lead(tx`How do we modify the bipartite procedure for general graphs? Goal: given the current matching $M$, find an augmenting path or verify that none exists.`)}
    <p><strong>Challenge:</strong> in the non-bipartite case there are no sides $A$ and $B$, so we cannot start on a side. The best we can do is start at <em>all</em> unmatched vertices.</p>
    ${box('note', '(Search algorithm)', tx`A BFS alternating between edges not in $M$ and edges in $M$, keeping a parent function.
      ${list([
    tx`Let $N_0$ be all unmatched vertices; mark them “0”.`,
    tx`When searching from a vertex labelled $i$: if $i$ is even, only use edges <em>not</em> in $M$; if $i$ is odd, only use edges in $M$. A newly reached vertex gets label $i + 1$.`,
    tx`If you reach a vertex whose label has the same parity as $i$ (inside an even layer along a non-matching edge, or inside an odd layer along a matching edge): HALT.`,
    tx`If the search ends without HALT, output $M$ as the final matching.`,
  ])}`)}
    ${box('claim', '', tx`If the algorithm does not HALT, $M$ is a maximum matching.
      ${proof(tx`Even vertices can only be adjacent to odd vertices: not to another even vertex (the algorithm would HALT), and not to an unexplored vertex (it would have been explored).
        Also, for odd $i$, $N_i$ and $N_{i+1}$ are matched to each other precisely by $M$ (if two $N_i$-vertices were matched to each other: HALT). Therefore
        $$\#\text{even} = \#\text{odd} + |N_0|.$$
        Now take <em>any</em> matching: the even vertices are only adjacent to odd ones, so at most $\#\text{odd}$ of them can be matched, and at least $|N_0|$ vertices stay unmatched.
        $M$ leaves only $|N_0|$ vertices unmatched, so $M$ is maximum.`)}`)}
    <h3>What if the search halts?</h3>
    <p>Then there is some $N_i$ with an explored edge $uv$ inside it (a matching edge if $i$ is odd, a non-matching edge if $i$ is even). From $u$ and from $v$, travel along the parent function:</p>
    ${list([
    tx`if the two paths are vertex-disjoint, their union plus $uv$ is an $M$-augmenting path;`,
    tx`otherwise let $s$ be the closest common “ancestor” of $u$ and $v$. It has an even label (otherwise go one step forward along its matching edge – that vertex is also a common ancestor). The odd cycle through $s$, $u$ and $v$ is called a <dfn>blossom</dfn>; the path from $s$ back to $N_0$ along parents is its <dfn>stem</dfn>.`,
  ])}
    ${widget('blossom-search', {}, 'Step through the search. In the example the two parent paths meet at b: the 5-cycle through b is a blossom with stem r–s1–b. “Contract the blossom” performs the clever trick below.')}
    ${box('lemma', '(Blossom)', tx`The clever trick: <em>contract</em> the blossom to a single vertex and run the process on the new graph.
      Suppose $G$ with matching $M$ has a blossom $B$ (with or without stem). Let $G'$ be the graph with $B$ contracted to a single vertex $b'$, and $M'$ the contracted $M$, a matching of $G'$. Then
      $$\text{there is an } M\text{-augmenting path in } G \iff \text{there is an } M'\text{-augmenting path in } G'.$$`)}
    <p>The proof of the lemma and the complete algorithm (Edmonds' blossom algorithm) follow in <a href="#/lecture13/blossom-lemma">lecture 13</a>.</p>
    ${exercise('Why does an odd cycle cause trouble at all? Think of the bipartite algorithm.',
    tx`In a bipartite graph every vertex is reached only “from the correct side”, so the parity of its distance is well defined. In an odd cycle a vertex can be reached by an even-length and by an odd-length alternating path; following parents may then give a walk that repeats vertices instead of an augmenting path. Contracting the blossom removes this ambiguity.`)}
  `,
};

/** @type {import('./index.js').Lecture} */
export default {
  id: 'lecture12',
  number: 12,
  title: 'Edmonds–Karp and blossoms',
  summary: 'Why Ford–Fulkerson can fail with irrational capacities, how shortest augmenting paths fix it (Edmonds–Karp, O(m²n)), and the alternating search for matchings in general graphs with blossoms and stems.',
  sections: [irrational, edmondsKarp, generalMatchings],
};
