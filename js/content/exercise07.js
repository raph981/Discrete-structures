/**
 * Exercise sheet 7 (hand-in December 2nd): Tutte's theorem, Tutte–Berge, planar graphs and Fáry's theorem.
 * Each problem: statement, links to the relevant lecture topics, a short recap, step-by-step hints and a widget.
 */
import { box, hint, lead, list, problem, topics, tx, widget } from './blocks.js';

const about = {
  id: 'about',
  title: 'About this sheet',
  body: tx`
    ${lead('Exercise sheet 7 of Discrete Structures I (Dr. Hofstad, Mr. Larkin) – 25 points in total, hand-in 16:00, December 2nd.')}
    <p>For every problem you find the statement, links to the lecture topics it builds on, the facts you need, and hints that you can open one at a time.
      The hints point the way but leave the actual write-up to you – try each step yourself before opening the next one.</p>
    ${list([
    '<a href="#/exercise7/problem-1">Problem 1</a>: Tutte’s theorem and the Tutte–Berge formula (10 points)',
    '<a href="#/exercise7/problem-2">Problem 2</a>: an edge bound for planar graphs with large girth, K₃,₃ (8 points)',
    '<a href="#/exercise7/problem-3">Problem 3</a>: gluing planar graphs along an edge, with Fáry’s theorem (7 points)',
  ])}
  `,
};

const problem1 = {
  id: 'problem-1',
  title: 'Problem 1: Tutte and Tutte–Berge',
  body: tx`
    ${problem('1 (a)', 3, tx`Suppose $G$ is a graph with $n$ vertices, $n$ is even, and $G$ does not have a perfect matching. Show that, for any set $S$ which breaks Tutte's condition
      (i.e. a set $S$ such that $\mathrm{odd}(G - S) > |S|$), $S$ must contain all vertices of $G$ with degree $n - 1$.`)}
    ${topics([
    ['#/lecture13/tutte-theorem', "Tutte's theorem and Tutte's condition (lecture 13)"],
    ['#/lecture13/tutte-berge', 'odd(G − S): odd components after deleting S (lecture 13)'],
    ['#/lecture2/connectedness', 'Components (lecture 2)'],
  ])}
    ${box('note', '(What you need)', tx`$\mathrm{odd}(G - S)$ counts the components of $G - S$ with an odd number of vertices. A vertex of degree $n - 1$ is adjacent to <em>every</em> other vertex.`)}
    ${hint(tx`Suppose a vertex $v$ of degree $n - 1$ is <em>not</em> in $S$. What do the components of $G - S$ look like? How large can $\mathrm{odd}(G - S)$ be?`, 'Hint 1')}
    ${hint(tx`You should get $\mathrm{odd}(G - S) \le 1$. Since $S$ breaks Tutte's condition, what does that force for $|S|$? Now use that $n$ is even: what is the parity of $|V(G - S)|$ then?`, 'Hint 2')}
    ${widget('tutte', { example: 'blossomPath', examples: ['blossomPath', 'star', 'blocky', 'k4'] }, 'Experiment: add a vertex joined to all others (Edit tool), then look for sets S that break Tutte’s condition – are they all forced to contain that vertex?')}

    ${problem('1 (b)', 7, tx`Prove the Tutte–Berge formula assuming you can use the result of Tutte's theorem. It is enough to show that, if a maximum matching leaves $k$ vertices unmatched, there exists
      $S \subset V(G)$ such that $\mathrm{odd}(G - S) - |S| = k$. (Hint from the sheet: for $k \ge 2$, add $k - 2$ <em>new</em> vertices to $G$, joining them to all others, then use Tutte's theorem.)`)}
    ${topics([
    ['#/lecture13/tutte-berge', 'Tutte–Berge formula and the easy inequality (lecture 13)'],
    ['#/lecture13/tutte-theorem', "Tutte's theorem (lecture 13)"],
    ['#/lecture9/augmenting-paths', 'Maximum matchings and augmenting paths (lecture 9)'],
    ['#/exercise7/problem-1', 'Part (a) of this problem'],
  ])}
    ${box('note', '(What you need)', tx`For <em>every</em> $S$, every matching leaves at least $\mathrm{odd}(G - S) - |S|$ vertices unmatched (the easy direction, explained in lecture 13). So it suffices to find one $S$ with $\mathrm{odd}(G - S) - |S| \ge k$.`)}
    ${hint(tx`Small cases first: what is the parity of $k$ compared to $n$? For $k = 0$ and $k = 1$, try $S = \emptyset$.`, 'Hint 1: k ≤ 1')}
    ${hint(tx`For $k \ge 2$ let $G^*$ be $G$ plus $k - 2$ new vertices, each joined to all other vertices. Show that a maximum matching of $G^*$ still leaves (exactly) 2 vertices unmatched – in particular $G^*$ has no perfect matching, although $|V(G^*)|$ is even.
      (Think about how many unmatched vertices of $G$ each new vertex can “rescue”, and conversely: what does a matching of $G^*$ give for $G$ if you remove the new vertices?)`, 'Hint 2: the extended graph')}
    ${hint(tx`By Tutte's theorem there is $S^*$ with $\mathrm{odd}(G^* - S^*) > |S^*|$. Which vertices must $S^*$ contain, by part (a)? Then compare $G^* - S^*$ with $G - S$ for $S = S^* \cap V(G)$.`, 'Hint 3: using part (a)')}
    ${hint(tx`$\mathrm{odd}(G^* - S^*) - |S^*|$ has the same parity as $|V(G^*)|$ (why?). So “$> 0$” can be improved to “$\ge 2$”. Translate this back to $G$ and $S$, and combine with the easy inequality.`, 'Hint 4: parity')}
  `,
};

const problem2 = {
  id: 'problem-2',
  title: 'Problem 2: Planar graphs with large girth',
  body: tx`
    ${problem('2 (a)', 4, tx`Suppose $G$ is a 2-connected planar graph with $n = |V(G)|$, $m = |E(G)|$, and with girth $g$. Prove that
      $$m \le \frac{g}{g - 2}\,(n - 2).$$`)}
    ${topics([
    ['#/lecture14/edge-bound', 'The edge bound m ≤ 3n − 6 and its proof (lecture 14)'],
    ['#/lecture14/eulers-formula', "Euler's formula (lecture 14)"],
    ['#/lecture14/planar-graphs', 'Faces and assumption (ii): boundaries of 2-connected plane graphs are cycles (lecture 14)'],
    ['#/lecture3/girth-and-distance', 'Girth (lecture 3)'],
    ['#/lecture1/handshake-lemma', 'Double counting (lecture 1)'],
  ])}
    ${box('note', '(What you need)', tx`This is a generalization of the proof of $m \le 3n - 6$, which is the case $g = 3$: indeed $\frac{3}{3 - 2}(n - 2) = 3n - 6$.`)}
    ${hint(tx`Fix a plane drawing. Since $G$ is 2-connected, what is the boundary of every face? How many edges must such a boundary have at least, given the girth $g$?`, 'Hint 1')}
    ${hint(tx`Count the pairs (edge, face) where the edge lies on the boundary of the face, in two ways – once per face, once per edge (every edge lies on a cycle, so on how many faces?).`, 'Hint 2')}
    ${hint(tx`You should get an inequality between $f$ and $m$. Now eliminate $f$ with Euler's formula and solve for $m$ (note $g > 2$).`, 'Hint 3')}
    ${widget('planar-faces', { example: 'cubePlane', examples: ['cubePlane', 'k4plane', 'triangulation', 'k33'], girthBound: true }, 'The girth bound is shown next to m. For the cube (g = 4) it is attained exactly: 12 = 4/2 · (8 − 2).')}

    ${problem('2 (b)', 4, tx`Define $K_{a,b}$ to be the bipartite graph with partite sets $A, B$ such that $|A| = a$, $|B| = b$, and each vertex in $A$ is adjacent to each vertex in $B$. Using (a), show that $K_{3,3}$ is non-planar.`)}
    ${topics([
    ['#/lecture6/bipartite-graphs', 'Bipartite graphs have no odd cycles (lecture 6)'],
    ['#/lecture7/connectivity', 'k-connectivity (lecture 7)'],
    ['#/lecture14/edge-bound', 'Why m ≤ 3n − 6 alone is not enough for K₃,₃ (lecture 14)'],
  ])}
    ${hint(tx`Before you apply (a), check its assumptions for $K_{3,3}$: is it 2-connected? (Which vertex would you have to delete to disconnect it?)`, 'Hint 1')}
    ${hint(tx`What is the girth of $K_{3,3}$? Which cycle lengths are impossible in a bipartite graph, and is there a cycle of length 4?`, 'Hint 2')}
    ${hint(tx`Assume $K_{3,3}$ were planar and plug $n$, $m$ and $g$ into (a).`, 'Hint 3')}
  `,
};

const problem3 = {
  id: 'problem-3',
  title: 'Problem 3: Gluing planar graphs along an edge',
  body: tx`
    ${problem('3', 7, tx`Suppose $G$ is a graph with subgraphs $G_1$ and $G_2$ (each with at least 3 vertices) such that $G = G_1 \cup G_2$ and $G_1 \cap G_2$ is a single edge $(u, v)$;
      in other words, $G$ is just $G_1$ and $G_2$ “glued together by $(u, v)$”. Using the stronger version of Fáry's theorem, show that, if $G_1$ and $G_2$ are planar, then $G$ is planar.`)}
    ${topics([
    ['#/lecture14/farys-theorem', "Fáry's theorem and its stronger version (lecture 14)"],
    ['#/lecture14/edge-bound', 'Triangulations = edge-maximal planar graphs (lecture 14)'],
    ['#/lecture14/planar-graphs', 'Plane drawings, faces and the outer face (lecture 14)'],
  ])}
    ${box('note', '(What you need)', tx`The stronger version of Fáry's theorem applies to <em>triangulations</em>: for any triangular face $abc$, there is a straight-line plane drawing in which $abc$ is the outer face.`)}
    ${hint(tx`The stronger version needs a triangulation. How can you turn $G_1$ into a triangulation $T_1$ without losing planarity, and why does $T_1$ contain the edge $uv$? (This is where “at least 3 vertices” is used.)`, 'Hint 1')}
    ${hint(tx`In $T_1$ the edge $uv$ lies on the boundary of some triangular face $uvw$. Draw $T_1$ with straight lines so that $uvw$ is the outer face. Where does the whole drawing of $T_1$ lie with respect to the line through $u$ and $v$?`, 'Hint 2')}
    ${hint(tx`Do the same for $G_2$. Now you have two straight-line drawings, each on one side of its line $uv$. Which transformations of the plane keep straight-line drawings plane – and can you use one to make the two copies of $u$ and of $v$ coincide, with the two drawings on opposite sides?`, 'Hint 3')}
    ${hint(tx`Finally, deleting the added edges keeps a drawing plane. Why does the combined drawing have no crossings – in particular near the shared edge $uv$?`, 'Hint 4')}
    ${widget('planar-faces', { example: 'glued', examples: ['glued', 'k4plane', 'triangulation'] }, tx`Two copies of $K_4$ glued along $uv$, drawn on the two sides of the line through $u$ and $v$. Drag $p, q$ or $r, s$ across that line and see what goes wrong.`)}
  `,
};

/** @type {import('./index.js').Page} */
export default {
  id: 'exercise7',
  number: 7,
  title: 'Tutte, planarity and Fáry',
  summary: 'Tutte’s condition and a proof of the Tutte–Berge formula, an edge bound for planar graphs of large girth (so K₃,₃ is not planar), and gluing planar graphs with Fáry’s theorem. Hand-in: December 2nd.',
  sections: [about, problem1, problem2, problem3],
};
