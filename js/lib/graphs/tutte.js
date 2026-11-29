/**
 * Tutte's theorem and the Tutte–Berge formula (lecture 13).
 *
 * odd(G − S) is the number of components of G − S with an odd number of vertices. For every S ⊆ V(G),
 * every matching leaves at least odd(G − S) − |S| vertices unmatched: each odd component has a vertex that
 * is unmatched or matched into S, and S can absorb only |S| of them.
 */
import { components } from './paths.js';
import { removeVertices } from './connectivity.js';
import { maximumMatchingSize } from './matching.js';

/** Components of G − S, split into odd and even ones. */
export function componentsAfter(G, S) {
  const comps = components(removeVertices(G, S));
  return { odd: comps.filter((c) => c.length % 2 === 1), even: comps.filter((c) => c.length % 2 === 0) };
}

/** odd(G − S). */
export function oddCount(G, S) {
  return componentsAfter(G, S).odd.length;
}

/** Deficiency def(S) = odd(G − S) − |S|: a lower bound on the number of unmatched vertices. */
export function deficiency(G, S) {
  return oddCount(G, S) - S.length;
}

/**
 * The Tutte–Berge formula, checked by brute force over all S (small graphs only):
 * max over S of odd(G − S) − |S|  =  number of vertices left unmatched by a maximum matching.
 * Ties are broken towards smaller S.
 * @returns {{S: string[], value: number, unmatched: number}}
 */
export function tutteBergeWitness(G) {
  const vs = G.vertices;
  let best = { S: [], value: deficiency(G, []) };
  for (let mask = 1; mask < 2 ** vs.length; mask++) {
    const S = vs.filter((_, i) => mask & (2 ** i));
    const value = deficiency(G, S);
    if (value > best.value || (value === best.value && S.length < best.S.length)) best = { S, value };
  }
  return { ...best, unmatched: G.order - 2 * maximumMatchingSize(G) };
}

/** Tutte's condition: |S| ≥ odd(G − S) for every S. Returns a violating S (smallest found) or null. */
export function tutteViolator(G) {
  const { S, value } = tutteBergeWitness(G);
  return value > 0 ? S : null;
}
