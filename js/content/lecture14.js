/**
 * Lecture 14: Planar graphs
 * Planar graphs and plane drawings, faces and their boundaries, Euler's formula, triangulations,
 * the edge bound m ≤ 3n − 6, K₅ is not planar, and Fáry's theorem with the "art gallery" lemma.
 */
import { box, exercise, lead, list, proof, tx, widget } from './blocks.js';

const planar = {
  id: 'planar-graphs',
  title: 'Planar graphs and faces',
  body: tx`
    ${box('definition', '(Planar graph)', tx`A <dfn>planar graph</dfn> is a graph which can be drawn on a 2-D surface without any pair of edges “crossing over each other” (not touching each other except at vertices).
      Edges are drawn as continuous curves – or, more concretely, as finite unions of line segments.`)}
    <p>Example: $K_4$ is planar – draw a triangle with the fourth vertex in the middle. Also, if every component of $G$ is planar, $G$ is planar (draw the components “far away” from each other).</p>
    ${box('definition', '(Plane drawing, face)', tx`A <dfn>plane drawing</dfn> of $G$ is a drawing of $G$ without crossing edges (also called a “plane graph”).
      In a plane drawing, a <dfn>face</dfn> is a “contiguous region”: a set of points reachable from each other without crossing over a vertex or an edge.
      The <dfn>boundary</dfn> of a face is the set of vertices and edges which touch the face. A face is sometimes described by its boundary.`)}
    ${widget('planar-faces', {}, 'Drag the vertices. Crossing edges turn red; once the drawing is plane, each inner face gets its own color and the white outside is the outer face. Try to untangle K₅ or K₃,₃ – it cannot be done.')}
    <p>We will make some assumptions (they can be proved rigorously by topological methods):</p>
    ${list([
    tx`<strong>(i)</strong> In a plane drawing: if an edge $e$ is in a cycle, then it is part of the boundary of 2 different faces; otherwise, of just 1 face.
      Hence, if an edge on a cycle is deleted from a plane drawing, 2 faces merge into 1, and a forest (no cycles) has only 1 face.`,
    tx`<strong>(ii)</strong> If $G$ is planar, then for any plane drawing, every face boundary is a cycle if and only if $G$ is 2-connected (<a href="#/lecture8/ear-decomposition">lecture 8</a>).`,
  ])}
    <p>(Two faces have the same boundary exactly when $G$ is just one cycle.)</p>
  `,
};

const euler = {
  id: 'eulers-formula',
  title: "Euler's formula",
  body: tx`
    ${box('theorem', "(Euler's formula for polyhedra)", tx`If $G$ is a connected planar graph, then for any plane drawing of $G$:
      $$n - m + f = 2,$$
      where $n = |V(G)|$, $m = |E(G)|$ and $f$ is the number of faces of the drawing.`)}
    ${proof(tx`Start with some $G$ with $n$ vertices, $m$ edges and $f$ faces for some plane drawing. Iteratively delete edges from cycles (without deleting vertices) until no cycles are left;
      the final graph must be a <a href="#/lecture2/tree-definitions">tree</a> (still connected, as deleting an edge of a cycle disconnects nothing, and acyclic).
      Each deletion decreases $m$ by 1 and – by (i) – $f$ by 1, so $n - m + f$ stays the same. The tree has only 1 face (by (i)) and $m = n - 1$, so $n - m + f = n - (n - 1) + 1 = 2$.`)}
    <p>Note: polyhedra also satisfy this rule (tetrahedron, cube, octahedron, pyramids, … – not just regular ones): each can be represented by a plane drawing whose faces are the faces of the polyhedron.
      The cube has $8 - 12 + 6 = 2$.</p>
    ${exercise(tx`A plane drawing of a graph with $c$ components: what is $n - m + f$?`,
    tx`$1 + c$. Apply Euler's formula to each component; all components share one outer face, so it is counted only once: $f = \sum_i f_i - (c - 1)$, hence $n - m + f = 2c - (c - 1) = 1 + c$. The widget above shows this when you delete edges until the graph falls apart.`)}
  `,
};

const edgeBound = {
  id: 'edge-bound',
  title: 'Triangulations and the edge bound',
  body: tx`
    ${box('lemma', '(Triangulation)', tx`If $n \ge 3$ and $G$ is a planar graph (drawn in the plane): $G$ is <dfn>edge-maximal</dfn> (joining any 2 non-adjacent vertices by an edge makes it non-planar) $\iff$ all faces of $G$ are triangles.
      Such a graph is called a <dfn>triangulation</dfn>.
      ${proof(tx`“⇒”: for any face that is not a triangle, there are vertices $u, v$ on its boundary that are not adjacent; one can draw the edge $uv$ through the face.
        <p>“⇐”: if $G$ is not edge-maximal, say $G + uv$ is planar, then the face of $G$ “containing” $uv$ cannot be a triangle.</p>`, '“Proof”')}`)}
    ${box('lemma', '(Planar graph edge bound)', tx`If $G$ is planar and $n \ge 3$, then $m \le 3n - 6$ – with equality if and only if $G$ is edge-maximally planar.
      ${proof(tx`It is sufficient to prove this for 2-connected graphs (adding edges only makes it harder), hence for plane drawings with only cycles as boundaries.
        Euler's formula applies. Also, counting edge–face pairs in two ways (<a href="#/lecture1/handshake-lemma">double counting</a>) and using (ii) – every face boundary is a cycle, so it has at least 3 edges, and every edge lies on exactly 2 faces – we have
        $$3f \le \#\{\text{edge–face pairs}\} = 2m.$$
        Hence $3(2 + m - n) \le 2m$, i.e. $m \le 3(n - 2) = 3n - 6$.`)}`)}
    <p>Now we can prove the existence of non-planar graphs. The non-planar graph with the smallest number of vertices is $K_5$: $n = 5$, $m = 10 > 3 \cdot 5 - 6 = 9$.</p>
    ${widget('planar-faces', { example: 'triangulation', examples: ['triangulation', 'k4plane', 'k5'] }, tx`A triangulation has exactly $3n - 6$ edges, and $\sum_v (6 - d(v)) = 12$ (used in the proof of Fáry's theorem). $K_5$ exceeds the bound.`)}
    ${exercise(tx`$K_{3,3}$ has $n = 6$ and $m = 9 \le 12$. Why doesn't the edge bound prove that $K_{3,3}$ is not planar?`,
    tx`The bound $m \le 3n - 6$ is only a necessary condition. $K_{3,3}$ satisfies it, yet it is not planar. One needs a sharper bound using that $K_{3,3}$ has no triangles – that is <a href="#/exercise7/problem-2">exercise 7.2</a>.`)}
  `,
};

const fary = {
  id: 'farys-theorem',
  title: "Fáry's theorem",
  body: tx`
    ${box('theorem', "(Fáry)", tx`If $G$ is planar and $D(G)$ is a plane drawing of $G$, then there is another plane drawing of $G$ with the same “layout” (vertices, edges, faces and the incidences between them are the same) such that each edge of $G$ is a straight line segment.`)}
    ${box('theorem', '(Fáry, stronger version)', tx`If $G$ is a triangulation with drawing $D(G)$, and the triangle $abc$ is the boundary of some face of $D(G)$, then there is a plane drawing satisfying the above requirements <em>and</em> in which $abc$ is the outer face.`)}
    ${box('lemma', '(A case of the “art gallery theorem”)', tx`If $P$ is a polygon (a cycle with straight edges) with $\le 6$ vertices, then there is a position $p$ in its interior which “sees” all vertices: straight line segments can be drawn from $p$ to the vertices, touching $P$ only at those vertices.
      <p><strong>“Sketch”:</strong> if $P$ is convex, any interior point will do. If not: if $|V(P)| = 4$, only one vertex can have an angle $\ge \pi$; any point on the segment from it towards the opposite vertex will do. If $|V(P)| = 5$, the eligible positions lie near the reflex corners, as in the pictures of the notes.</p>`)}
    ${widget('art-gallery', {}, 'Drag the corners: the green points see every corner. For the comb with 12 corners there is no such point at all – the lemma really needs few corners. In the proof below the face around v has at most 5.')}
    ${proof(tx`Prove the stronger version by induction on $n = |V(G)|$. For $n = 3$, $G$ is a triangle. Let $n \ge 4$.
      ${box('claim', '', tx`There is a vertex $v \notin \{a, b, c\}$ with $d(v) \le 5$.
        ${proof(tx`Since every face of $G$ is a triangle, $\delta(G) \ge 3$ (we must use $n \ge 4$ here). By the edge bound (with equality for triangulations) and the <a href="#/lecture1/handshake-lemma">Handshake Lemma</a>,
          $$\sum_{v \in V(G)} d(v) = 2m = 6n - 12, \qquad\text{so}\qquad \sum_{v \in V(G)} \big(6 - d(v)\big) = 12.$$
          Combined with $d(v) \ge 3$, i.e. $6 - d(v) \le 3$, at least 4 vertices have $6 - d(v) > 0$ – and at least one of them is not $a$, $b$ or $c$.`)}`)}
      <p>Now suppose $abc$ is a triangular face of the drawing $D(G)$. Let $v$ be a vertex other than $a, b, c$ with $d(v) \le 5$. First let $G' = G - v$, then let $G''$ be a triangulation of $G'$ (add edges inside the face left by $v$).
        By induction, $G''$ – and so $G'$ – has a straight-line drawing with the same layout as $D(G')$ in which $abc$ is the outer face (note that there is still an $abc$ face in $G'$).</p>
      <p>Let $P$ be the boundary of the face of $G'$ in which $v$ is “located”. Since $d(v) \le 5$, $|V(P)| \le 5$ (this needs a little bit of care to prove).
        If $V(P) = \{a, b, c\}$, then for $abc$ to be a face of $G$ we must have $V(G) = \{a, b, c, v\}$, so $G = K_4$, which is easily drawn with straight lines.
        Otherwise we can add $v$ back by putting it at a location given by the lemma (“art gallery”) and drawing straight lines to the vertices of $P$.</p>
      <p><em>Picture summary:</em> $D(G)$ → remove $v$ → $D(G')$ → induction: straight-line $D'(G')$ → art gallery lemma: place $v$ → final drawing.</p>`, "Proof of Fáry's theorem")}
    ${exercise(tx`Why does the proof need the <em>stronger</em> version as induction hypothesis?`,
    tx`After removing $v$ and drawing $G'$ straight, we must put $v$ back inside the face $P$. If $P$ were the outer face, “inside” would be unbounded and the lemma would not apply. Keeping $abc$ (which does not contain $v$) as the outer face guarantees that $v$'s face is an inner, bounded polygon. The stronger version is also what <a href="#/exercise7/problem-3">exercise 7.3</a> uses.`)}
  `,
};

/** @type {import('./index.js').Page} */
export default {
  id: 'lecture14',
  number: 14,
  title: 'Planar graphs',
  summary: "Planar graphs, plane drawings and faces, Euler's formula n − m + f = 2, triangulations and the bound m ≤ 3n − 6 (so K₅ is not planar), and Fáry's theorem: every planar graph can be drawn with straight edges.",
  sections: [planar, euler, edgeBound, fary],
};
