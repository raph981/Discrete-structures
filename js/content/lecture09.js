/**
 * Lecture 9: Matchings
 * Matchings, maximal / maximum / perfect matchings, augmenting paths, the symmetric-difference proof,
 * directed graphs and directed exploration, augmenting paths in bipartite graphs, vertex covers and König's theorem.
 */
import { box, exercise, lead, list, proof, tx, widget } from './blocks.js';

const matchings = {
  id: 'matchings',
  title: 'Matchings',
  body: tx`
    ${box('definition', '(Matching)', tx`A <dfn>matching</dfn> in a graph $G$ is a set of edges $M \subseteq E(G)$ such that no two edges in $M$ share a vertex.
      A <dfn>perfect matching</dfn> is a matching with $|M| = |V(G)|/2$; equivalently, each vertex of $G$ lies in exactly one edge of $M$.`)}
    <p>General problem: how do we find a matching of <em>maximum</em> size? There are many applications, and many of them can be modelled with a <strong>bipartite</strong> graph:
      projects with teams, workers with assignments or companies, printers with printing jobs – in general, “resources” with “demands”.</p>
    ${box('note', '(Maximal vs. maximum)', tx`A matching is <dfn>maximal</dfn> if no edge can be added to it, and <dfn>maximum</dfn> if no matching is larger. Maximum implies maximal, but not conversely:
      in the lecture's example both matchings below are maximal, but only the one with 3 edges is maximum (and perfect).`)}
    ${widget('matching', {}, tx`The left matching from the notes, $\{ac, ef\}$: maximal, but not maximum. “Find an augmenting path” and “Flip it” turn it into a perfect matching.`)}
  `,
};

const augmenting = {
  id: 'augmenting-paths',
  title: 'Augmenting paths',
  body: tx`
    ${lead('How can we build a maximum matching? If M is not maximal, keep adding edges. But if M is maximal – then what?')}
    ${box('definition', '(Augmenting path)', tx`Given a graph $G$ and a matching $M$, an <dfn>augmenting path</dfn> (or <dfn>$M$-augmenting path</dfn>) is a path $P$ such that
      ${list([
    'P has an odd number of edges (an even number of vertices);',
    tx`both endpoints are not in any edge of $M$ (they are <dfn>unmatched</dfn> by $M$);`,
    tx`the edges of $P$ alternate between not being in $M$ and being in $M$.`,
  ])}`)}
    ${box('note', '(Fact)', tx`If there is an augmenting path for $M$, then $M$ is not maximum: swapping the matched and unmatched edges along $P$ gives the matching $M \,\Delta\, E(P)$ with one more edge.
      (The endpoints were unmatched, so no conflict arises there.)`)}
    ${box('claim', '', tx`If $M$ is not a maximum matching of $G$, then there is an $M$-augmenting path in $G$.
      ${proof(tx`Let $M'$ be a maximum matching. Consider only the edges that are in $M$ or in $M'$ but not in both. Color the edges of $M \setminus M'$ red and those of $M' \setminus M$ blue, and delete all other edges.
        Every vertex now has at most one red and at most one blue edge, so every component with edges is an alternating path or an (even) alternating cycle.
        <p>Since $M'$ has more edges than $M$, at least one component has more blue than red edges. A cycle has as many of each, and so does a path of even length – so it must be an alternating path with <em>both end edges blue</em>.
          Because this is a whole red/blue component, its endpoints are not in any red edge: they are unmatched by $M$. Therefore this path is precisely an $M$-augmenting path.</p>`)}`)}
    ${widget('symmetric-difference', {}, 'The proof, live: M (red) is a maximal but small matching, M′ (blue) a maximum one. Showing only M Δ M′ leaves paths and even cycles; a path with more blue than red is augmenting.')}
  `,
};

const directed = {
  id: 'bipartite-search',
  title: 'Finding augmenting paths in bipartite graphs',
  body: tx`
    ${lead(tx`Given a matching $M$, how do we find an augmenting path? First for bipartite graphs, with partite sets $A$ and $B$.`)}
    <p>Let $A'$ be the unmatched vertices in $A$ and $B'$ the unmatched vertices in $B$. Turn the edges into one-way streets (“Einbahnstraßen”): edges <em>not</em> in $M$ point from $A$ to $B$,
      edges in $M$ point from $B$ to $A$. Then: <em>can one travel from a vertex of $A'$ to a vertex of $B'$?</em> This is equivalent to finding an $M$-augmenting path –
      any such route alternates non-matching, matching, non-matching, … edges.</p>
    ${box('definition', '(Directed graph)', tx`A <dfn>directed graph</dfn> $D$ has vertices and edges, but the edges are <em>ordered</em> pairs: $(u, v)$ and $(v, u)$ are not the same. The edge $(u, v)$ goes from $u$ to $v$.
      ${list([
    tx`$v$ is an <dfn>out-neighbor</dfn> of $u$ if $(u, v) \in E(D)$; the set of out-neighbors of $u$ is $N^+(u)$.`,
    tx`$u$ is an <dfn>in-neighbor</dfn> of $v$ if $(u, v) \in E(D)$; the set of in-neighbors of $v$ is $N^-(v)$.`,
    tx`Walks and paths generalize: $(v_1, \dots, v_k)$ is a walk if $(v_i, v_{i+1}) \in E(D)$ for all $i$, a path if no vertex repeats.`,
  ])}`)}
    ${box('note', '(Graph exploration on a directed graph, including BFS and DFS)', tx`
      <p><strong>Step 1:</strong> choose $s \in V(D)$; $R := \{s\}$ (vertices reachable from $s$), $Q := \{s\}$.</p>
      <p><strong>Step 2:</strong> if $Q = \emptyset$, STOP; else choose some $v \in Q$.</p>
      <p><strong>Step 3:</strong> if there is $w \in N^{+}(v) \setminus R$: $R := R \cup \{w\}$, $Q := Q \cup \{w\}$, and let $\mathrm{parent}(w) = v$. Else $Q := Q \setminus \{v\}$. Return to Step 2.</p>
      This runs in linear time $O(n + m)$. For matchings, start with $R = Q = A'$ (or add a new vertex $s$ with edges to all of $A'$).`)}
    <p>A directed exploration on a bipartite $G$ with matching $M$ either</p>
    ${list([
    tx`puts a vertex $w$ from $B'$ into $R$ – then the parent function leads back from $w$ to $A'$, giving an augmenting path; update $M$ and repeat; or`,
    tx`stops with no vertex of $B'$ in $R$ – then no $M$-augmenting path exists, so $M$ is a maximum matching.`,
  ])}
    <p>Each augmentation increases $|M|$, so there are at most $n$ rounds: the whole process takes $O(n(n + m))$ time.</p>
    ${widget('bipartite-matching', {}, 'Step through the rounds: the exploration spreads from the unmatched vertices of A along the one-way streets. When it reaches an unmatched vertex of B, the red path is flipped.')}
  `,
};

const konig = {
  id: 'konig',
  title: "Vertex covers and König's theorem",
  body: tx`
    <p>Now suppose $R$ is the final reached set, with $B' \cap R = \emptyset$.</p>
    ${box('claim', '1', tx`If $uv \in M$, then $u \in R \iff v \in R$.
      ${proof(tx`Without loss of generality $u \in A$, $v \in B$; the edge is directed $(v, u)$. Hence if $v \in R$ then $u \in R$.
        On the other hand, the only in-neighbor of $u$ is $v$ (non-matching edges point away from $A$), and $u$ is matched, so it was not a starting vertex: $v \notin R \Rightarrow u \notin R$.`)}`)}
    ${box('claim', '2', tx`No edge goes from $A \cap R$ to $B \setminus R$.
      ${proof(tx`Such an edge cannot be in $M$, by Claim 1. Any other edge is oriented from $A$ to $B$, so the reached $u$ could be used to reach $v$ – contradicting $v \in B \setminus R$.`)}`)}
    ${box('claim', '3', tx`$|A \setminus R| + |B \cap R| = |M|$.
      ${proof(tx`By Claim 1, each $e \in M$ has both vertices reached or neither. Every vertex of $B \cap R$ is matched (as $B' \cap R = \emptyset$), and its matching edge has both ends reached;
        every vertex of $A \setminus R$ is matched (as $A' \subseteq R$), and its matching edge has neither end reached. So the edges of $M$ correspond one-to-one to the vertices of $B \cap R$ and of $A \setminus R$.`)}`)}
    ${box('definition', '(Vertex cover)', tx`A <dfn>vertex cover</dfn> is a set of vertices $C \subseteq V(G)$ such that $e \cap C \ne \emptyset$ for every edge $e \in E(G)$.
      By Claim 2, $(B \cap R) \cup (A \setminus R)$ is a vertex cover: an edge $ab$ with $a \notin A \setminus R$ has $a \in R$, hence $b \in R$.`)}
    ${box('note', '(Fact)', tx`The number of edges in any matching is at most the number of vertices in any vertex cover – each matching edge needs its own cover vertex, since matching edges are disjoint.`)}
    ${box('theorem', '(König)', tx`If $G$ is a bipartite graph, the maximum size of a matching equals the minimum size of a vertex cover.
      ${proof(tx`The algorithm finds a matching $M$ together with a vertex cover of the same size (Claims 2 and 3). By the Fact, no matching is larger than this cover and no cover is smaller than this matching – so both are optimal.`)}`)}
    <p>In the widget above, the final step outlines the cover $(A \setminus R) \cup (B \cap R)$.</p>
    ${exercise("Does König's theorem hold for non-bipartite graphs?",
    tx`No. In the triangle $K_3$ a maximum matching has 1 edge, but every vertex cover needs 2 vertices. (Odd cycles are exactly what breaks it – compare lecture 12.)`)}
  `,
};

/** @type {import('./index.js').Lecture} */
export default {
  id: 'lecture9',
  number: 9,
  title: "Matchings and König's theorem",
  summary: "Matchings, augmenting paths and why they decide maximality, finding them in bipartite graphs with a directed exploration, and König's theorem: maximum matching = minimum vertex cover.",
  sections: [matchings, augmenting, directed, konig],
};
