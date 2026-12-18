// Card factory: 6+ centre motifs x 3 season palettes, 4 edge suits.
// Edge order is [top, right, bottom, left]; matching suits bridge for points.
import { MOTIFS } from './config.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

let nextId = 1;
export function makeCard(rng, wild = false) {
  const motif = Math.floor(rng() * MOTIFS.length);
  const season = Math.floor(rng() * 3);
  const edges = [0, 1, 2, 3].map(() => Math.floor(rng() * 4));
  // Values 2..9: rarer high cards tend to carry mixed edges (harder to bridge).
  const value = 2 + Math.floor(rng() * 8);
  return { id: nextId++, motif, season, edges, value, wild };
}

export function makeDeck(rng) {
  const deck = [];
  for (let i = 0; i < 40; i++) deck.push(makeCard(rng));
  // Guarantee a spread of every motif so hands always read as a set.
  MOTIFS.forEach((_, m) => { deck[m].motif = m; });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export const edgeName = (e) => ['Wave', 'Cloud', 'Lantern', 'Pine'][e];
