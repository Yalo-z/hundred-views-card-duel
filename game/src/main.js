// Bootstrap, input (mouse + keyboard), synthesized pluck sounds, shot staging.
import { BOARD, H, MOTIFS, W } from './config.js';
import { SCREEN, legalCells, newGame, playerPlace, preview, rivalMove, swapCard, useWild } from './game.js';
import { BUTTONS, PLAY_BTN, draw, handRect } from './render.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let g = newGame(seed);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const status = document.getElementById('status');

let audio = null;
function pluck(freq, dur = 0.18, gain = 0.12) {
  if (g.muted) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), gn = audio.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    gn.gain.setValueAtTime(gain, audio.currentTime);
    gn.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(gn).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
const announce = () => {
  const card = g.hand[g.selected];
  status.textContent = g.screen === SCREEN.PLAY
    ? `You ${g.score}, rival ${g.rivalScore}. ${g.turn === 'you'
      ? `Your print. Selected card ${g.selected + 1}: ${card.wild ? 'Gold Foil' : MOTIFS[card.motif]} value ${card.value}.`
      : 'Rival printing.'}`
    : g.screen;
};

function afterPlayer() {
  pluck(g.burst?.bridges.length >= 2 ? 880 : 587, 0.25, 0.16);
  if (g.burst?.bridges.length >= 2) setTimeout(() => pluck(1175, 0.3, 0.14), 110);
  announce();
  if (g.screen === SCREEN.PLAY && g.turn === 'rival') {
    const mine = g; // a restart replaces g; a stale timer must not move the new game
    setTimeout(() => {
      if (g !== mine || g.turn !== 'rival') return;
      rivalMove(g); pluck(392, 0.2, 0.1); announce();
    }, 650);
  }
}
function start() {
  const muted = g.muted;
  g = newGame((Math.random() * 1e9) | 0);
  g.muted = muted; g.screen = SCREEN.PLAY; g.t = performance.now() / 1000;
  pluck(659); announce();
}

/** Deterministic showcase states for screenshots: real rules, greedy autopilot. */
function stage(name) {
  g = newGame(seed);
  g.screen = SCREEN.PLAY; g.t = 12;
  const greedy = (hand) => {
    let best = null;
    hand.forEach((card, idx) => legalCells(g).forEach((cell) => {
      const pts = preview(g, card, cell).pts;
      if (!best || pts > best.pts) best = { idx, cell, pts };
    }));
    return best;
  };
  const playTurns = (n, youStrong, rivalStrong) => {
    for (let k = 0; k < n && g.screen === SCREEN.PLAY; k++) {
      const opts = [];
      g.hand.forEach((card, idx) => legalCells(g).forEach((cell) =>
        opts.push({ idx, cell, pts: preview(g, card, cell).pts })));
      opts.sort((a, b) => b.pts - a.pts);
      const pick = youStrong ? opts[0] : opts[opts.length - 1];
      g.selected = pick.idx; g.t += 0.4;
      playerPlace(g, pick.cell);
      if (g.screen === SCREEN.PLAY) { g.t += 0.4; rivalMove(g, rivalStrong); }
    }
  };
  if (name === 'title') { g.screen = SCREEN.TITLE; playTurns(2, true, 0.5); g.screen = SCREEN.TITLE; }
  else if (name === 'play') {
    playTurns(3, true, 0.7);
    const best = greedy(g.hand); // your own resonant print, burst still glowing
    g.selected = best.idx; g.t += 0.4;
    playerPlace(g, best.cell);
    const next = greedy(g.hand);
    g.selected = next.idx; g.hover = next.cell; g.cursor = next.cell;
    g.turn = 'you'; g.burst = null; // hover preview carries the decision
    g.t += 0.6;
  } else if (name === 'win') { useWild(g); playTurns(9, true, 0.05); }
  else if (name === 'loss') { playTurns(9, false, 1); }
  g.hover = name === 'play' ? g.hover : -1;
  draw(ctx, g);
}
const shot = params.get('shot');
if (shot) stage(shot);
else {
  const loop = (ms) => { g.t = ms / 1000; draw(ctx, g); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}

const toGame = (ev) => {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
};
const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
const cellAt = (p) => {
  const cx = Math.floor((p.x - BOARD.x) / (BOARD.cell + BOARD.gap));
  const cy = Math.floor((p.y - BOARD.y) / (BOARD.cell + BOARD.gap));
  if (cx < 0 || cx > 3 || cy < 0 || cy > 3) return -1;
  return cy * 4 + cx;
};

canvas.addEventListener('pointermove', (ev) => {
  const p = toGame(ev);
  g.hover = cellAt(p);
  if (g.hover >= 0) g.cursor = g.hover;
});
canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  if (g.screen !== SCREEN.PLAY) {
    if (inRect(p, PLAY_BTN) || (g.screen !== SCREEN.TITLE && p.y > 480 && p.y < 580)) start();
    return;
  }
  for (let i = 0; i < 3; i++) if (inRect(p, handRect(i))) { g.selected = i; pluck(523, 0.1, 0.07); return; }
  for (const b of BUTTONS) if (inRect(p, b)) {
    if (b.id === 'swap' && swapCard(g)) pluck(440);
    else if (b.id === 'wild' && useWild(g)) pluck(1047, 0.3, 0.15);
    else if (b.id === 'restart') start();
    else if (b.id === 'sound') { g.muted = !g.muted; if (!g.muted) pluck(659); }
    announce(); return;
  }
  const cell = cellAt(p);
  if (cell >= 0 && playerPlace(g, cell)) afterPlayer();
});
document.addEventListener('keydown', (ev) => {
  if (ev.repeat) return;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(ev.key)) ev.preventDefault();
  const k = ev.key.toLowerCase();
  if (g.screen !== SCREEN.PLAY) { if (k === 'enter' || k === ' ') start(); return; }
  if (['1', '2', '3'].includes(k)) g.selected = Number(k) - 1;
  else if (k === 'arrowleft') g.cursor = Math.max(0, g.cursor - 1);
  else if (k === 'arrowright') g.cursor = Math.min(15, g.cursor + 1);
  else if (k === 'arrowup') g.cursor = Math.max(0, g.cursor - 4);
  else if (k === 'arrowdown') g.cursor = Math.min(15, g.cursor + 4);
  else if (k === 'enter' || k === ' ') { if (playerPlace(g, g.cursor)) afterPlayer(); }
  else if (k === 's') { if (swapCard(g)) pluck(440); }
  else if (k === 'g') { if (useWild(g)) pluck(1047, 0.3, 0.15); }
  else if (k === 'r') start();
  else if (k === 'm') g.muted = !g.muted;
  g.hover = g.cursor;
  announce();
});
announce();
