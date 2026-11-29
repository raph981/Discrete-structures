/**
 * Lecture 13: The blossom algorithm and the Tutte–Berge formula
 * Proof of the blossom lemma (both directions, stem swap), the complete blossom algorithm,
 * the Tutte–Berge formula with its proof, and Tutte's theorem.
 */
import { box, exercise, lead, list, proof, tx, widget } from './blocks.js';

const lemma = {
  id: 'blossom-lemma',
  title: 'Proof of the blossom lemma',
  body: tx`
    ${lead(tx`Recall from <a href="#/lecture12/general-matchings">lecture 12</a>: $G$ with matching $M$ has a blossom $B$ (an odd cycle found by the alternating search, possibly with a stem).
      $G'$ is $G$ with $B$ contracted to one vertex $b'$, and $M'$ is the contracted matching.`)}
    ${box('lemma', '(Blossom)', tx`There is an $M$-augmenting path in $G$ $\iff$ there is an $M'$-augmenting path in $G'$.`)}
    ${proof(tx`
      <p><strong>Case 1: the base of the blossom is unmatched</strong> (so there is no additional stem). Let $P$ be the $M$-augmenting path, and let $x$ be an endpoint of $P$ not contained in $B$.
        Such an endpoint exists: both endpoints of $P$ are unmatched, but only one vertex of $B$ – the base – is unmatched.</p>
      <p>From $x$, travel along $P$ and let $y$ be the first vertex of $P$ in $B$ (if $P$ lies completely outside $B$, then $P$ itself is an $M'$-augmenting path). The part $x \xrightarrow{P} y$, with $y$ replaced by $b'$, is an $M'$-augmenting path in $G'$:
        its edges still alternate, and $b'$ is unmatched in $M'$ because the base was unmatched.</p>
      <p><strong>Case 2: all of $B$ is matched.</strong> Then the blossom has a stem, attached at the base, with an even number of edges and an unmatched vertex at its other end.
        Let $M_1$ be $M$ with the stem edges flipped (matched ↔ unmatched); in $G'$ build $M_1'$ from $M'$ likewise. Now the base is unmatched in $M_1$.
        Since “maximum matching $\iff$ no augmenting path” and $M, M_1$ have the same size (likewise $M', M_1'$), it suffices to use Case 1 with $M_1$ and $M_1'$.</p>`, '(i) “⇒”: an augmenting path in G gives one in G′')}
    ${proof(tx`
      <p>We only need to consider an $M'$-augmenting path $P'$ that uses $b'$ (otherwise it is already a path in $G$).
        In the blossom $B$, let $s$ be the vertex not matched to another vertex of $B$ – the “stem” vertex (the base) of $B$.</p>
      <p>On $P'$, let $t$ be the vertex with $b't \in E(P') \setminus M'$, and let $t'$ be some vertex of $B$ adjacent to $t$ in $G$.
        To expand $P'$ into a path $P$ as $b'$ expands to $B$: start at $t'$ and travel around $B$ to $s$, starting with an $M$-edge.
        (Of the two ways around the odd cycle, exactly one has an even number of edges; that one starts with the $M$-edge at $t'$ and ends with a non-matching edge at $s$.)
        The rest of $P'$ attaches at $s$ through the matched stem edge – or ends at $s$ if $s$ is unmatched.</p>`, '(ii) “⇐”: an augmenting path in G′ expands into one in G')}
  `,
};

const algorithm = {
  id: 'blossom-algorithm',
  title: 'The blossom algorithm',
  body: tx`
    ${box('note', '(Overview of the algorithm)', tx`For a given matching $M$: find an $M$-augmenting path or verify that none exists.
      ${list([
    tx`Do an “alternating BFS” to find either an $M$-augmenting path, or a blossom, or neither (then $M$ is maximum – the claim from <a href="#/lecture12/general-matchings">lecture 12</a>).`,
    'If a blossom is found, contract it and repeat the procedure, until either an augmenting path is found, or neither that nor a blossom.',
    tx`If neither: $M$ is maximum! If an augmenting path was found: <em>re-expand</em> the blossoms to find an $M$-augmenting path in $G$, augment, and start over.`,
  ])}
      Certainly polynomial time: the search takes linear time, as do the blossom expansion steps, and there is a polynomial number of searches.`)}
    ${widget('edmonds', {}, 'Step through complete phases. In the first example the search finds the blossom (f, c, e); contracted to B1, the augmenting path is just h–B1, and expanding B1 turns it into h–e–c–f.')}
    ${exercise('How many phases (augmentations) can the algorithm need at most, and how many contractions per phase?',
    tx`Every augmentation increases $|M|$, so there are at most $n/2$ augmentations (plus one final phase). Each contraction removes at least 2 vertices, so a phase has fewer than $n/2$ contractions. Together with linear-time searches, this is polynomial.`)}
  `,
};

const tutteBerge = {
  id: 'tutte-berge',
  title: 'The Tutte–Berge formula',
  body: tx`
    ${lead(tx`We can do more. König's theorem gives a vertex cover that “verifies” that a matching has maximum size. Is there such a certificate in general graphs?`)}
    <p>From last lecture: if the algorithm finds no augmenting path and no blossom, we found a set of vertices – the odd vertices, now called $S$ – such that $G - S$ has $|N_0| + |S|$ isolated vertices
      ($N_0$ = the unmatched vertices of $M$). So $S$ “proves” that $M$ has maximum size. However, if there are blossoms, “isolated vertices” might become “odd components”.</p>
    ${box('theorem', '(Tutte–Berge formula)', tx`If $M$ is a maximum matching and $k$ is the number of vertices unmatched by $M$, then there is a set $S \subseteq V(G)$ such that
      $$k = \mathrm{odd}(G - S) - |S|,$$
      where $\mathrm{odd}(G - S)$ is the number of components of $G - S$ with an odd number of vertices. Equivalently,
      $$\min_{M \text{ matching in } G} \#\{\text{vertices unmatched by } M\} = \max_{S \subseteq V(G)} \big(\mathrm{odd}(G - S) - |S|\big).$$`)}
    <p><strong>Why “≥” is easy:</strong> for any $S$, at least $\mathrm{odd}(G - S) - |S|$ vertices must be unmatched. Each odd component cannot be perfectly matched inside itself, so it has a vertex that is unmatched or matched into $S$ – and $S$ can take at most $|S|$ of them.</p>
    ${widget('tutte', {}, 'Choose S and watch the odd components (solid rings) and even components (dashed). “Find the best S” finds an S for which the lower bound is attained exactly.')}
    ${proof(tx`Suppose $M$ is a maximum matching in $G$ and we run the complete blossom algorithm using $M$. There may be blossoms; let $(G = G_0, M = M_0), \dots, (G_k, M_k)$ be the sequence of graphs and matchings obtained by contracting blossoms.
      <p>The theorem is true for $G_k$ with matching $M_k$, with $S$ = the odd vertices (no blossom and no path is found there). Note that all vertices of $S$ are matched.</p>
      <p>Inductively we prove: <em>the theorem is true for $(G_i, M_i)$, with $S$ being the same set $S$ used for $(G_k, M_k)$.</em> Suppose this holds for $(G_i, M_i)$; we show it for $(G_{i-1}, M_{i-1})$.</p>
      <p>Note: $M_i$, a maximum matching of $G_i$, must have all vertices of $S$ matched; similarly <em>any</em> maximum matching of $G_i$ matches all vertices of $S$.
        Let $B$ be the blossom in $G_{i-1}$ (with matching $M_{i-1}$) contracted to the vertex $b$ in $G_i$.</p>
      <p>Suppose that $b \in S$. Then $b$ must be matched by $M_i$, hence the blossom $B$ must have a stem. But using the “stem swap” trick again gives a matching $M_i'$ of $G_i$ with $|M_i'| = |M_i|$ in which $b$ is unmatched – a maximum matching leaving a vertex of $S$ unmatched. Contradiction!</p>
      <p>Hence $b \notin S$. Let $C$ be the component of $b$ in $G_i - S$. When $b$ is re-expanded into $B$ to get $G_{i-1}$, $C$ becomes a component of $G_{i-1} - S$ with the same parity
        ($B$ has an odd number of vertices and replaces the single vertex $b$, so the size changes by an even number). Hence $\mathrm{odd}(G_{i-1} - S) = \mathrm{odd}(G_i - S)$.
        Finally, the number of vertices unmatched by $M_i$ in $G_i$ equals the number unmatched by $M_{i-1}$ in $G_{i-1}$.</p>`)}
  `,
};

const tutte = {
  id: 'tutte-theorem',
  title: "Tutte's theorem",
  body: tx`
    <p>The Tutte–Berge formula is basically the generalization of <a href="#/lecture9/konig">König's theorem</a> to general graphs. The generalization of <a href="#/lecture10/halls-theorem">Hall's theorem</a> is:</p>
    ${box('theorem', "(Tutte)", tx`$G$ has a perfect matching if and only if for all $S \subseteq V(G)$:
      $$|S| \ge \mathrm{odd}(G - S).$$
      This is called <dfn>Tutte's condition</dfn>.`)}
    <p><strong>From Tutte–Berge:</strong> $G$ has a perfect matching iff a maximum matching leaves $0$ vertices unmatched iff $\max_S (\mathrm{odd}(G - S) - |S|) \le 0$ – which is exactly Tutte's condition.
      (Take $S = \emptyset$: $\mathrm{odd}(G) - 0 \ge 0$ always holds, so the maximum is at least 0.)</p>
    ${widget('tutte', { example: 'star', examples: ['star', 'petersen', 'k4', 'blocky'] }, tx`The star $K_{1,3}$ has no perfect matching: $S = \{c\}$ leaves three odd components (single vertices), and $1 < 3$. The Petersen graph satisfies Tutte's condition and has a perfect matching.`)}
    ${exercise(tx`Why does every graph with a perfect matching have an even number of vertices – and how does Tutte's condition see this?`,
    tx`A perfect matching pairs up all vertices. In Tutte's condition take $S = \emptyset$: $\mathrm{odd}(G) \le 0$ means every component has an even number of vertices, so $|V(G)|$ is even.`)}
  `,
};

/** @type {import('./index.js').Page} */
export default {
  id: 'lecture13',
  number: 13,
  title: 'Blossom algorithm and Tutte–Berge',
  summary: "Why contracting blossoms is allowed, the complete blossom algorithm for maximum matchings in general graphs, the Tutte–Berge formula and Tutte's theorem.",
  sections: [lemma, algorithm, tutteBerge, tutte],
};
