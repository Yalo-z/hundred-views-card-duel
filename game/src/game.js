// Rules and state: alternate placing picture cards on a 4x4 lacquer board.
// A placement scores its value, +40 per matching edge suit bridged to a
// neighbour, doubled on gold-foil squares, with a combo bonus for 2+ bridges.
import { GOLD_CELLS } from './config.js';
import { makeCard, makeDeck, makeRng } from './cards.js';

export const SCREEN = { TITLE: 'title', PLAY: 'play', WIN: 'win', LOSS: 'loss', DRAW: 'draw' };
const DIRS = [[0, -1, 0, 2], [1, 0, 1, 3], [0, 1, 2, 0], [-1, 0, 3, 1]]; // dx,dy,myEdge,theirEdge

export function newGame(seed = 7) {
  const rng = makeRng(seed);
  const deck = makeDeck(rng);
  const g = {
    rng, deck, screen: SCREEN.TITLE, board: Array(16).fill(null),
    hand: [deck.pop(), deck.pop(), deck.pop()],
    rivalHand: [deck.pop(), deck.pop(), deck.pop()],
    score: 0, rivalScore: 0, swaps: 3, wildUsed: false,
    selected: 0, cursor: 5, hover: -1, turn: 'you', moves: 0,
    log: ['Match edge suits to bridge the scroll.'],
    burst: null, placedAt: {}, lastGain: 0, rivalGain: 0, muted: false, t: 0,
  };
  // Two seed fragments pre-printed on the scroll so the first move has anchors.
  for (const i of [6, 9]) { g.board[i] = deck.pop(); g.placedAt[i] = -9; } // beside the gold squares, never on them
  return g;
}

export function neighbours(i) {
  const x = i % 4, y = Math.floor(i / 4), out = [];
  for (const [dx, dy, mine, theirs] of DIRS) {
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && nx < 4 && ny >= 0 && ny < 4) out.push({ j: ny * 4 + nx, mine, theirs });
  }
  return out;
}

export function legalCells(g) {
  const out = [];
  for (let i = 0; i < 16; i++)
    if (!g.board[i] && neighbours(i).some(({ j }) => g.board[j])) out.push(i);
  return out;
}

/** Score a card would earn on cell i, and which edges bridge. */
export function preview(g, card, i) {
  if (g.board[i]) return null;
  const bridges = [];
  for (const { j, mine, theirs } of neighbours(i)) {
    const n = g.board[j];
    if (n && (card.wild || n.wild || card.edges[mine] === n.edges[theirs]))
      bridges.push({ j, edge: mine });
  }
  let pts = card.value * 10 + bridges.length * 40;
  if (bridges.length >= 2) pts += (bridges.length - 1) * 60; // resonance combo
  if (GOLD_CELLS.includes(i)) pts *= 2;
  return { pts, bridges };
}

function place(g, who, hand, idx, cell) {
  const card = hand[idx];
  const { pts, bridges } = preview(g, card, cell);
  g.board[cell] = card;
  g.placedAt[cell] = g.t;
  hand[idx] = g.deck.pop() || makeCard(g.rng);
  g.moves++;
  if (who === 'you') { g.score += pts; g.lastGain = pts; }
  else { g.rivalScore += pts; g.rivalGain = pts; }
  g.burst = { cell, pts, bridges, who, at: g.t };
  const combo = bridges.length >= 2 ? ` RESONANCE x${bridges.length}` : '';
  g.log.unshift(`${who === 'you' ? 'You' : 'Rival'} +${pts}${card.wild ? ' GOLD FOIL' : ''}${combo}`);
  g.log = g.log.slice(0, 5);
  if (g.board.every(Boolean)) finish(g);
  return pts;
}

function finish(g) {
  g.screen = g.score > g.rivalScore ? SCREEN.WIN
    : g.score < g.rivalScore ? SCREEN.LOSS : SCREEN.DRAW;
}

export function playerPlace(g, cell) {
  if (g.screen !== SCREEN.PLAY || g.turn !== 'you') return false;
  if (!legalCells(g).includes(cell)) return false;
  place(g, 'you', g.hand, g.selected, cell);
  if (g.screen === SCREEN.PLAY) g.turn = 'rival';
  return true;
}

/** Rival painter: greedy best placement, but sometimes takes a merely good one
 *  so its intent is readable and counterable. strength 0..1 (shots use extremes). */
export function rivalMove(g, strength = 0.75) {
  if (g.screen !== SCREEN.PLAY) return;
  const options = [];
  g.rivalHand.forEach((card, idx) => {
    for (const cell of legalCells(g)) options.push({ idx, cell, pts: preview(g, card, cell).pts });
  });
  options.sort((a, b) => b.pts - a.pts);
  const pick = g.rng() < strength ? options[0]
    : options[Math.min(options.length - 1, 1 + Math.floor(g.rng() * 4))];
  if (pick) place(g, 'rival', g.rivalHand, pick.idx, pick.cell);
  if (g.screen === SCREEN.PLAY) g.turn = 'you';
}

export function swapCard(g) {
  if (g.screen !== SCREEN.PLAY || g.turn !== 'you' || g.swaps <= 0) return false;
  g.hand[g.selected] = g.deck.pop() || makeCard(g.rng);
  g.swaps--;
  g.log.unshift('You swap a card for a fresh print.');
  return true;
}

export function useWild(g) {
  if (g.screen !== SCREEN.PLAY || g.turn !== 'you' || g.wildUsed) return false;
  const wild = makeCard(g.rng, true);
  wild.value = 9;
  g.hand[g.selected] = wild;
  g.wildUsed = true;
  g.log.unshift('Gold Foil: bridges every edge suit!');
  return true;
}
