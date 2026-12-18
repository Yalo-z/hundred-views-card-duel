// Rendering: lacquer table, scroll board, both hands, scores, overlays.
import { BOARD, EDGES, GOLD, GOLD_CELLS, H, INK, PAPER, TARGET, VERMILION, W, boardSize, cellXY } from './config.js';
import { circle, drawCard, edgePip, rr } from './art.js';
import { SCREEN, legalCells, preview } from './game.js';

export const HAND_Y = 594, HAND_W = 100, HAND_H = 100;
export const handRect = (i) => ({ x: 640 - (3 * HAND_W + 2 * 20) / 2 + i * (HAND_W + 20), y: HAND_Y, w: HAND_W, h: HAND_H });
export const rivalRect = (i) => ({ x: 640 - (3 * 78 + 2 * 14) / 2 + i * 92, y: 32, w: 74, h: 74 });
export const BUTTONS = [
  { id: 'swap', x: 36, y: 574, w: 160, h: 46, label: 'Swap card' },
  { id: 'wild', x: 212, y: 574, w: 160, h: 46, label: 'Gold Foil' },
  { id: 'restart', x: 908, y: 640, w: 150, h: 44, label: 'New scroll' },
  { id: 'sound', x: 1074, y: 640, w: 150, h: 44, label: 'Sound' },
];
export const PLAY_BTN = { x: 490, y: 540, w: 300, h: 64 };

function text(ctx, s, x, y, size, color = PAPER, align = 'left', bold = false) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function panel(ctx, x, y, w, h, fill = 'rgba(24,30,58,0.88)') {
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
}

function backdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#232c52'); g.addColorStop(0.55, '#1a2145'); g.addColorStop(1, '#121833');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // distant ridge silhouettes + big pale moon, top corners
  circle(ctx, 1160, 92, 58, 'rgba(243,229,195,0.16)');
  circle(ctx, 1160, 92, 44, 'rgba(243,229,195,0.85)');
  circle(ctx, 1182, 78, 38, 'rgba(35,44,82,0.9)');
  ctx.beginPath(); ctx.moveTo(0, 720);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 668 - 26 * Math.sin(x / 190) - 12 * Math.cos(x / 71));
  ctx.lineTo(W, 720); ctx.closePath(); ctx.fillStyle = 'rgba(10,14,34,0.55)'; ctx.fill();
  // drifting cherry petals (deterministic in t)
  for (let i = 0; i < 26; i++) {
    const px = ((i * 173 + t * (14 + (i % 5) * 4)) % (W + 40)) - 20;
    const py = ((i * 97 + t * (9 + (i % 3) * 5)) % (H + 30)) - 15;
    ctx.save(); ctx.translate(px, py); ctx.rotate(t * 0.7 + i);
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 4 ? 'rgba(242,180,200,0.32)' : 'rgba(217,164,65,0.35)'; ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 70; i++) {
    const dx = (i * 211) % W, dy = (i * 137) % H;
    circle(ctx, dx, dy, i % 5 ? 1.6 : 2.6, 'rgba(246,214,124,0.28)');
  }
  ctx.strokeStyle = 'rgba(217,164,65,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.moveTo(28, 692);
    ctx.lineTo(28 + 150 * Math.cos(-0.25 - i * 0.16), 692 + 150 * Math.sin(-0.25 - i * 0.16)); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(28, 692, 150, -1.25, -0.2); ctx.stroke();
  // gold double frame (lacquer tray edge)
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.strokeStyle = 'rgba(217,164,65,0.4)'; ctx.lineWidth = 1.2; ctx.strokeRect(18, 18, W - 36, H - 36);
}

function scorePanel(ctx, x, y, who, score, gain, color, active) {
  panel(ctx, x, y, 336, 92, active ? 'rgba(58,42,20,0.92)' : 'rgba(24,30,58,0.88)');
  circle(ctx, x + 40, y + 46, 27, color);
  text(ctx, who === 'YOU' ? 'You' : 'Rival', x + 40, y + 47, 17, '#ffffff', 'center', true);
  text(ctx, who, x + 82, y + 28, 16, '#c9d2f2', 'left', true);
  text(ctx, String(score), x + 82, y + 58, 36, '#ffffff', 'left', true);
  if (gain) text(ctx, `+${gain}`, x + 320, y + 34, 22, GOLD, 'right', true);
  // progress to target
  rr(ctx, x + 82, y + 80, 238, 7, 3); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  rr(ctx, x + 82, y + 80, Math.min(238, 238 * score / TARGET), 7, 3);
  ctx.fillStyle = color; ctx.fill();
}

function board(ctx, g) {
  const bx = BOARD.x - 14, by = BOARD.y - 14, bs = boardSize + 28;
  rr(ctx, bx + 5, by + 7, bs, bs, 18); ctx.fillStyle = 'rgba(5,7,20,0.5)'; ctx.fill();
  rr(ctx, bx, by, bs, bs, 18); ctx.fillStyle = '#2a1f1a'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, bx + 7, by + 7, bs - 14, bs - 14, 13);
  ctx.strokeStyle = 'rgba(217,164,65,0.45)'; ctx.lineWidth = 1.4; ctx.stroke();
  const legal = g.screen === SCREEN.PLAY && g.turn === 'you' ? legalCells(g) : [];
  for (let i = 0; i < 16; i++) {
    const { x, y } = cellXY(i), s = BOARD.cell;
    if (g.board[i]) {
      const age = Math.min(1, (g.t - (g.placedAt[i] ?? -9)) / 0.35);
      const pop = age < 1 ? 0.82 + 0.18 * age : 1;
      const inset = (s - s * pop) / 2;
      drawCard(ctx, x + inset, y + inset, s * pop, s * pop, g.board[i]);
    } else {
      rr(ctx, x, y, s, s, 12);
      ctx.fillStyle = GOLD_CELLS.includes(i) ? '#8a6a26' : '#e9dcba';
      ctx.fill();
      ctx.save(); rr(ctx, x, y, s, s, 12); ctx.clip();
      ctx.strokeStyle = 'rgba(36,86,166,0.20)'; ctx.lineWidth = 2;
      for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
        ctx.beginPath();
        ctx.arc(x + 14 + col * 24 + (row % 2) * 12, y + 18 + row * 24, 13, Math.PI, 0);
        ctx.stroke();
      }
      circle(ctx, x + s / 2, y + s / 2, 17, 'rgba(199,62,46,0.13)');
      ctx.restore();
      ctx.strokeStyle = legal.includes(i) ? '#f6d67c' : 'rgba(217,164,65,0.75)';
      ctx.lineWidth = legal.includes(i) ? 3.4 : 1.8; ctx.stroke();
      if (GOLD_CELLS.includes(i)) text(ctx, 'x2', x + s / 2, y + s / 2, 34, '#fff3cf', 'center', true);
    }
    if (i === g.cursor && g.screen === SCREEN.PLAY) {
      rr(ctx, x - 4, y - 4, s + 8, s + 8, 14);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke();
    }
  }
  // gold-foil corner marks stay visible under a placed card
  for (const i of GOLD_CELLS) if (g.board[i]) {
    const { x, y } = cellXY(i), s = BOARD.cell;
    for (const [cx, cy] of [[x + 4, y + 4], [x + s - 4, y + 4], [x + 4, y + s - 4], [x + s - 4, y + s - 4]])
      circle(ctx, cx, cy, 5, GOLD);
  }
  // kintsugi bridges: gold seam + knot wherever placed neighbours match
  for (let i = 0; i < 16; i++) {
    if (!g.board[i]) continue;
    const { x, y } = cellXY(i), s = BOARD.cell;
    for (const [j, mine, theirs, horiz] of [[i + 1, 1, 3, true], [i + 4, 2, 0, false]]) {
      if (j > 15 || (horiz && i % 4 === 3) || !g.board[j]) continue;
      const a = g.board[i], b = g.board[j];
      if (!(a.wild || b.wild || a.edges[mine] === b.edges[theirs])) continue;
      const mx = horiz ? x + s + BOARD.gap / 2 : x + s / 2;
      const my = horiz ? y + s / 2 : y + s + BOARD.gap / 2;
      ctx.beginPath();
      if (horiz) { ctx.moveTo(x + s - 16, my); ctx.lineTo(x + s + BOARD.gap + 16, my); }
      else { ctx.moveTo(mx, y + s - 16); ctx.lineTo(mx, y + s + BOARD.gap + 16); }
      ctx.strokeStyle = 'rgba(246,214,124,0.35)'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath();
      if (horiz) { ctx.moveTo(x + s - 16, my); ctx.lineTo(x + s + BOARD.gap + 16, my); }
      else { ctx.moveTo(mx, y + s - 16); ctx.lineTo(mx, y + s + BOARD.gap + 16); }
      ctx.strokeStyle = '#f6d67c'; ctx.lineWidth = 6; ctx.stroke();
      circle(ctx, mx, my, 11, VERMILION);
      circle(ctx, mx, my, 5, '#f6d67c');
    }
  }
  // expected points inside every legal square for the selected card
  if (g.screen === SCREEN.PLAY && g.turn === 'you') {
    for (const i of legal) {
      if (i === g.hover) continue;
      const { x, y } = cellXY(i);
      const p = preview(g, g.hand[g.selected], i);
      if (p) text(ctx, `+${p.pts}`, x + BOARD.cell / 2, y + BOARD.cell / 2, 27,
        p.bridges.length >= 2 ? '#b3541e' : '#5a4632', 'center', true);
    }
  }
  // hover preview: ghost card + points
  if (g.screen === SCREEN.PLAY && g.turn === 'you' && legal.includes(g.hover)) {
    const { x, y } = cellXY(g.hover);
    ctx.save(); ctx.globalAlpha = 0.58;
    drawCard(ctx, x, y, BOARD.cell, BOARD.cell, g.hand[g.selected], { selected: true });
    ctx.restore();
    const p = preview(g, g.hand[g.selected], g.hover);
    if (p) {
      const label = `+${p.pts}${p.bridges.length >= 2 ? ' RESONANCE' : ''}`;
      ctx.font = 'bold 24px Georgia, serif';
      const tw = ctx.measureText(label).width + 26;
      rr(ctx, x + BOARD.cell / 2 - tw / 2, y - 40, tw, 36, 18);
      ctx.fillStyle = VERMILION; ctx.fill();
      text(ctx, label, x + BOARD.cell / 2, y - 21, 24, '#ffffff', 'center', true);
    }
  }
  // bridge burst: gold kintsugi lines + floating points
  if (g.burst && g.t - g.burst.at < 1.6) {
    const a = cellXY(g.burst.cell);
    const ax = a.x + BOARD.cell / 2, ay = a.y + BOARD.cell / 2;
    for (const b of g.burst.bridges) {
      const c = cellXY(b.j);
      ctx.beginPath(); ctx.moveTo(ax, ay);
      ctx.lineTo(c.x + BOARD.cell / 2, c.y + BOARD.cell / 2);
      ctx.strokeStyle = '#f6d67c'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
      circle(ctx, (ax + c.x + BOARD.cell / 2) / 2, (ay + c.y + BOARD.cell / 2) / 2, 8, '#f6d67c');
    }
    const rise = (g.t - g.burst.at) * 34;
    rr(ctx, ax - 62, ay - 52 - rise, 124, 46, 23);
    ctx.fillStyle = 'rgba(20,26,54,0.88)'; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `+${g.burst.pts}`, ax, ay - 28 - rise, 36, '#f6d67c', 'center', true);
    if (g.burst.bridges.length >= 2)
      rr(ctx, ax - 118, ay - 2 - rise, 236, 40, 20); ctx.fillStyle = VERMILION; ctx.fill();
      ctx.strokeStyle = '#f6d67c'; ctx.lineWidth = 2; ctx.stroke();
      text(ctx, `RESONANCE x${g.burst.bridges.length}`, ax, ay + 19 - rise, 26, '#ffffff', 'center', true);
  }
}

function leftRail(ctx, g) {
  text(ctx, 'HUNDRED', 36, 52, 44, '#f6d67c', 'left', true);
  text(ctx, 'VIEWS', 36, 98, 44, '#f6d67c', 'left', true);
  text(ctx, 'a woodblock card duel', 38, 132, 19, '#c9d2f2');
  scorePanel(ctx, 36, 156, 'YOU', g.score, g.lastGain, VERMILION, g.turn === 'you');
  text(ctx, `Target ${TARGET} — highest score wins`, 38, 268, 16, '#9fb0dd');
  panel(ctx, 36, 292, 336, 224);
  text(ctx, 'HOW TO PRINT', 56, 320, 17, GOLD, 'left', true);
  const lines = [
    'Pick a card, place it by the scroll.',
    'Matching edge suits bridge: +40.',
    '2+ bridges: RESONANCE bonus.',
    'Gold x2 squares double a print.',
    'Out-print the Rival Painter!',
  ];
  lines.forEach((s, i) => text(ctx, s, 56, 346 + i * 24, 16.5, PAPER));
  EDGES.forEach((e, i) => {
    edgePip(ctx, 70 + i * 84, 484, i, 15);
    text(ctx, e.name, 70 + i * 84, 508, 14, '#c9d2f2', 'center', true);
  });
  for (const b of BUTTONS.slice(0, 2)) {
    const off = (b.id === 'swap' && g.swaps <= 0) || (b.id === 'wild' && g.wildUsed);
    rr(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = off ? 'rgba(60,66,96,0.7)' : (b.id === 'wild' ? GOLD : '#31407a'); ctx.fill();
    ctx.strokeStyle = 'rgba(243,229,195,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    const label = b.id === 'swap' ? `Swap card (${g.swaps})` : (g.wildUsed ? 'Gold Foil used' : 'Gold Foil x1');
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2, 19, b.id === 'wild' && !off ? INK : '#ffffff', 'center', true);
  }
  text(ctx, 'Keys 1-3 · arrows+Enter · S swap · G foil', 36, 660, 15, '#8fa0cf');
}

function rightRail(ctx, g) {
  scorePanel(ctx, 908, 156, 'RIVAL PAINTER', g.rivalScore, g.rivalGain, '#31407a', g.turn === 'rival');
  panel(ctx, 908, 268, 336, 220);
  text(ctx, 'PRINT LOG', 928, 296, 17, GOLD, 'left', true);
  g.log.forEach((s, i) => text(ctx, s, 928, 330 + i * 30, 17, i ? '#aebadd' : '#ffffff'));
  const placed = g.board.filter(Boolean).length;
  text(ctx, `Scroll ${placed}/16 printed`, 928, 512, 18, PAPER, 'left', true);
  for (let i = 0; i < 16; i++)
    circle(ctx, 932 + i * 19, 542, 6.5, i < placed ? GOLD : 'rgba(255,255,255,0.18)');
  text(ctx, g.turn === 'you' && g.screen === SCREEN.PLAY ? 'Your print — choose wisely'
    : g.screen === SCREEN.PLAY ? 'Rival is printing…' : '', 928, 582, 18, '#f6d67c', 'left', true);
  for (const b of BUTTONS.slice(2)) {
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fillStyle = '#31407a'; ctx.fill();
    ctx.strokeStyle = 'rgba(243,229,195,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, b.id === 'sound' ? (g.muted ? 'Sound off' : 'Sound on') : b.label,
      b.x + b.w / 2, b.y + b.h / 2, 18, '#ffffff', 'center', true);
  }
}

function hands(ctx, g) {
  text(ctx, 'RIVAL HAND', 640, 24, 15, '#9fb0dd', 'center', true);
  g.rivalHand.forEach((card, i) => {
    const r = rivalRect(i);
    drawCard(ctx, r.x, r.y, r.w, r.h, card);
  });
  text(ctx, 'YOUR HAND — click a card, then a glowing square', 640, 568, 15, '#f6d67c', 'center', true);
  g.hand.forEach((card, i) => {
    const r = handRect(i), lift = i === g.selected ? -8 : 0;
    drawCard(ctx, r.x, r.y + lift, r.w, r.h, card, { selected: i === g.selected });
    circle(ctx, r.x + r.w - 15, r.y + lift + 15, 13, INK);
    text(ctx, String(i + 1), r.x + r.w - 15, r.y + lift + 16, 16, '#ffffff', 'center', true);
  });
}

function overlay(ctx, g) {
  if (g.screen === SCREEN.PLAY) return;
  ctx.fillStyle = 'rgba(10,13,32,0.62)'; ctx.fillRect(20, 20, W - 40, H - 40);
  if (g.screen === SCREEN.TITLE) {
    panel(ctx, 330, 96, 620, 520, 'rgba(20,26,54,0.94)');
    text(ctx, 'HUNDRED VIEWS', 640, 168, 62, '#f6d67c', 'center', true);
    text(ctx, 'U K I Y O - E   C A R D   D U E L', 640, 222, 24, PAPER, 'center', true);
    text(ctx, 'Duel the Rival Painter for the finest scroll.', 640, 268, 21, '#c9d2f2', 'center');
    const demo = [g.hand[0], g.hand[1], g.rivalHand[0]];
    demo.forEach((c, i) => drawCard(ctx, 470 + i * 122, 300, 112, 112, c, { selected: i === 1 }));
    text(ctx, 'Match edge suits to bridge · RESONANCE combos · gold x2 squares', 640, 452, 19, PAPER, 'center');
    text(ctx, `Highest score when the 4x4 scroll fills wins (target ${TARGET}).`, 640, 484, 19, '#c9d2f2', 'center');
    rr(ctx, PLAY_BTN.x, PLAY_BTN.y, PLAY_BTN.w, PLAY_BTN.h, 16);
    ctx.fillStyle = VERMILION; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.stroke();
    text(ctx, '▶  BEGIN PRINTING', 640, PLAY_BTN.y + 33, 28, '#ffffff', 'center', true);
    return;
  }
  const win = g.screen === SCREEN.WIN, draw = g.screen === SCREEN.DRAW;
  panel(ctx, 360, 150, 560, 420, 'rgba(20,26,54,0.94)');
  // vermilion seal stamp
  ctx.save(); ctx.translate(640, 252); ctx.rotate(-0.1);
  rr(ctx, -74, -74, 148, 148, 16); ctx.fillStyle = VERMILION; ctx.fill();
  ctx.strokeStyle = PAPER; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, win ? 'WIN' : draw ? 'DRAW' : 'LOSS', 0, 6, win||draw?44:40, '#ffffff', 'center', true);
  ctx.restore();
  text(ctx, win ? 'MASTERPIECE — YOU WIN!' : draw ? 'A SHARED SCROLL' : 'THE RIVAL PREVAILS',
    640, 382, 32, win ? '#f6d67c' : PAPER, 'center', true);
  text(ctx, `You ${g.score}  ·  Rival ${g.rivalScore}`, 640, 434, 34, '#ffffff', 'center', true);
  text(ctx, win ? 'Your hundred views hang in the hall of honour.'
    : draw ? 'Two painters, one scroll, equal honour.'
    : 'Study the bridges, swap boldly, print again.',
    640, 478, 20, '#c9d2f2', 'center');
  rr(ctx, PLAY_BTN.x, 506, PLAY_BTN.w, 60, 16);
  ctx.fillStyle = VERMILION; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, '↻  PRINT A NEW SCROLL', 640, 537, 25, '#ffffff', 'center', true);
}

export function draw(ctx, g) {
  backdrop(ctx, g.t);
  leftRail(ctx, g);
  rightRail(ctx, g);
  board(ctx, g);
  hands(ctx, g);
  overlay(ctx, g);
}
