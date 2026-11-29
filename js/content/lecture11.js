/**
 * Lecture 11: Network flows
 * Networks, flows, value, s–t cuts, the max-flow min-cut theorem with the augmenting path algorithm,
 * unit capacities and edge-disjoint paths, Menger's theorem.
 */
import { box, exercise, lead, list, proof, tx, widget } from './blocks.js';

const flows = {
  id: 'networks-and-flows',
  title: 'Networks and flows',
  body: tx`
    ${lead(`Suppose you have a supply of some resource at one location (a source s) and want it sent to another location (a sink t) – say water from the Neckar to your kitchen sink, at so many litres per second.
      Between them are one-way pipes, each with a limit on how much can flow through.`)}
    ${box('definition', '(Network, flow)', tx`A <dfn>network</dfn> is a directed graph with a source $s$, a sink $t$ and non-negative <dfn>capacities</dfn> $c(e)$ on the edges (e.g. $c(f, a) = 4$, $c(b, t) = 20$ in the example).
      A <dfn>flow</dfn> is a function $f: E \to \R_{\ge 0}$ on the directed edges such that
      ${list([
    tx`every vertex $v$ besides $s$ and $t$ has the same amount of flow going in as going out: $\displaystyle\sum_{u \in N^-(v)} f(u, v) = \sum_{w \in N^+(v)} f(v, w)$;`,
    tx`$f(e) \le c(e)$ for all $e$.`,
  ])}
      The <dfn>value</dfn> of the flow is $\displaystyle |f| = \sum_{v \in N^+(s)} f(s, v) = \sum_{u \in N^-(t)} f(u, t)$.`)}
    ${box('definition', '(s–t cut)', tx`An <dfn>$s$–$t$ cut</dfn> is a partition $(S, T)$ of the vertices with $s \in S$ and $t \in T$. Its <dfn>capacity</dfn> is
      $$c(S, T) = \sum_{v_1 \in S,\ v_2 \in T} c(v_1, v_2)$$
      – only edges from $S$ to $T$ count. For example $S = \{s, a, f\}$, $T = \{b, g, t\}$ has capacity $12 + 14 = 26$.`)}
    <p>The capacity of any $s$–$t$ cut is an <em>upper bound</em> on the total flow from $s$ to $t$: everything must cross from $S$ to $T$ at some point.</p>
    ${box('theorem', '(Max-flow min-cut, Ford and Fulkerson)', 'The maximum value of a flow equals the minimum capacity of an s–t cut.')}
  `,
};

const proofSection = {
  id: 'max-flow-min-cut',
  title: 'Proof of max-flow min-cut',
  body: tx`
    <p>In preparation, assume all pairs of vertices have a directed edge (some with capacity 0). Given capacities $c$ and a flow $f$, the <dfn>residual capacity</dfn> is
      $$c'(u, v) = c(u, v) - f(u, v) + f(v, u),$$
      a measure of how much more <em>net</em> flow $f_\text{net}(u, v) = f(u, v) - f(v, u)$ can go from $u$ to $v$: use up the spare capacity, or cancel flow in the other direction.</p>
    ${box('note', '(Augmenting path algorithm, for integer capacities)', tx`Start with the flow 0 everywhere. Given a flow $f$, do a directed graph exploration from $s$, using only edges $(u, v)$ with $c'(u, v) > 0$.
      ${list([
    tx`If $t$ is reached, let $P$ be a directed $s$–$t$ path and $c'_\text{min} = \min\{c'(e) : e \in E(P)\} > 0$. Along each edge $(u, v)$ of $P$ increase the net flow by $c'_\text{min}$ – first by decreasing the flow on $(v, u)$, if any, then by increasing $(u, v)$ if needed. This gives a new flow whose value is larger by $c'_\text{min}$, an integer. Repeat.`,
    tx`If $t$ is not reached, let $R$ be the set of reached vertices and stop.`,
  ])}`)}
    ${widget('flow-network', { showStrategy: false }, tx`The network from the notes. Each step pushes flow along a residual path (red). Switch to “residual network” to see the $c'$ values the exploration uses. The final cut has capacity 23 = $|f|$, and the flow matches the one in the notes.`)}
    ${proof(tx`When $t$ is not reached, consider the cut $(R, V \setminus R)$. There is no $u \in R$, $v \notin R$ with $c'(u, v) > 0$ – otherwise $v$ would have been reached. This means
      $$f(u, v) = c(u, v) \quad\text{and}\quad f(v, u) = 0 \qquad \text{for all } u \in R,\ v \notin R.$$
      Therefore $c(R, V \setminus R) = f_\text{net}(R, V \setminus R) = |f|$. We have found a flow and a cut of equal value; since every cut bounds every flow from above, both are optimal.
      <p>This is done <em>if the algorithm stops</em>: any cut bounds $|f|$, and every iteration increases $|f|$ by an integer, so this happens only finitely many times.</p>`, 'Proof (assuming integer capacities)')}
    ${exercise('Why is the net flow across the cut (R, V \\ R) equal to |f|?',
    tx`Add up the conservation equations for all vertices of $R$: inner flows cancel, $s$ contributes $|f|$ (and $t \notin R$). What remains is flow leaving $R$ minus flow entering $R$.`)}
  `,
};

const unit = {
  id: 'unit-capacities',
  title: 'Unit capacities: disjoint paths',
  body: tx`
    ${box('corollary', '(Max-flow min-cut for unit capacities)', tx`If all capacities are 1 (or 0), there is an optimal flow $f$ which is the sum of $|f|$ flows of value 1, each along an $s$–$t$ path, and these paths are edge-disjoint.
      ${proof(tx`Take an optimal integral flow $f$ (the algorithm produces one: all values stay 0 or 1). Let $f' = f$ and $i = 1$. While $|f'| \ne 0$: find an $s$–$t$ path $P_i$ along edges with $f'(e) = 1$, let $f_i$ be the flow of value 1 along it, and set $f' := f' - f_i$, $i := i + 1$ (now $|f'| = |f| - i + 1$).
        Each edge carries at most one unit, so it is used by at most one path.`)}`)}
    ${widget('flow-network', { example: 'layers', showStrategy: false }, 'With unit capacities, the maximum flow consists of edge-disjoint s–t paths, and the minimum cut counts the edges you must remove to separate s from t.')}
  `,
};

const menger = {
  id: 'mengers-theorem',
  title: "Menger's theorem",
  body: tx`
    ${lead('Max-flow min-cut can be used to prove other important theorems.')}
    ${box('definition', '', tx`If $A, B \subseteq V(G)$, an <dfn>$A$–$B$ path</dfn> is a path $P = (p_0, p_1, \dots, p_k)$ with $p_0 \in A$, $p_k \in B$, and the other vertices in neither (if $v \in A \cap B$, then $(v)$ is an $A$–$B$ path).
      <p>$X \subseteq V(G)$ is an <dfn>$A$–$B$ separator</dfn> if there is no $A$–$B$ path in $G - X$. (Note: $X$ may include vertices of $A$ or $B$.)</p>`)}
    ${box('theorem', "(Menger)", tx`Let $A, B \subseteq V(G)$. There are $k$ pairwise vertex-disjoint $A$–$B$ paths in $G$ if and only if there is no $A$–$B$ separator with fewer than $k$ vertices.
      In other words: the maximum number of disjoint $A$–$B$ paths equals the minimum size of an $A$–$B$ separator.`)}
    ${widget('menger', {}, 'Choose A and B (tools “Pick A” and “Pick B”). The colored paths are vertex-disjoint and as many as possible; the separator has exactly as many vertices.')}
    ${proof(tx`Create a directed graph $H$:
      ${list([
    tx`for every $v \in V(G)$ put $v^+$ and $v^-$ into $V(H)$, with the edge $(v^-, v^+)$;`,
    tx`for every edge $uv \in E(G)$ put $(u^+, v^-)$ and $(v^+, u^-)$ into $E(H)$ – edges arrive at $v^-$ and leave from $v^+$;`,
    tx`finally insert $s^+$ with edges $(s^+, a^-)$ for all $a \in A$, and $t^-$ with edges $(b^+, t^-)$ for all $b \in B$.`,
  ])}
      Give all edges capacity 1. By max-flow min-cut (unit version) there are $k$ edge-disjoint $s^+$–$t^-$ paths and an $s$–$t$ cut with only $k$ edges going from $S$ to $T$.
      Since every vertex $v$ can only be passed through its single edge $(v^-, v^+)$ of capacity 1, the paths are even vertex-disjoint, and they correspond exactly to disjoint $A$–$B$ paths in $G$.
      <p>Also, there is a minimum cut whose crossing edges are all of the form $(v^-, v^+)$ (an exercise in the lecture); such a cut corresponds exactly to an $A$–$B$ separator $\{v : (v^-, v^+) \text{ crosses}\}$.</p>`, 'Proof (vertex splitting)')}
    ${exercise('Prove the exercise: a minimum cut of H gives an A–B separator with as many vertices as the cut has crossing edges.',
    tx`Take a minimum cut with $k$ crossing edges and assign a vertex of $G$ to each crossing edge: $(v^-, v^+) \mapsto v$, $(u^+, v^-) \mapsto u$, $(s^+, a^-) \mapsto a$, $(b^+, t^-) \mapsto b$.
      This gives a set $X$ of at most $k$ vertices. Every $A$–$B$ path $P$ in $G$ yields an $s^+$–$t^-$ path in $H$, which must use a crossing edge – and that edge is assigned to a vertex of $P$.
      So every $A$–$B$ path meets $X$: $X$ is an $A$–$B$ separator with at most $k$ vertices (and at least $k$, because of the $k$ disjoint paths). The widget picks the separator exactly like this.`)}
  `,
};

/** @type {import('./index.js').Lecture} */
export default {
  id: 'lecture11',
  number: 11,
  title: 'Network flows and Menger',
  summary: "Flows in networks, s–t cuts, the max-flow min-cut theorem and the augmenting path algorithm, edge-disjoint paths for unit capacities, and Menger's theorem via vertex splitting.",
  sections: [flows, proofSection, unit, menger],
};
