// Woodblock art drawn in code: eight centre motifs, three season palettes,
// four edge suits shown as coloured shapes at each card edge midpoint.
import { EDGES, GOLD, INK, MOTIFS, PAPER, SEASONS, VERMILION } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
export function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, pts, color, w) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}

/** One edge-suit pip: wave arc / cloud puff / lantern drop / pine triangle. */
export function edgePip(ctx, x, y, edge, s, wild = false) {
  const c = wild ? GOLD : EDGES[edge].color;
  circle(ctx, x, y, s * 0.66, c);
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, s * 0.09);
  ctx.beginPath(); ctx.arc(x, y, s * 0.66, 0, Math.PI * 2); ctx.stroke();
  ctx.save(); ctx.translate(x, y);
  if (edge === 0) { // wave
    ctx.beginPath(); ctx.arc(0, s * 0.18, s * 0.34, Math.PI, 0);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.16; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.34, s * 0.2, Math.PI, 0); ctx.stroke();
  } else if (edge === 1) { // cloud
    circle(ctx, -s * 0.18, s * 0.08, s * 0.2, '#5b7fa6');
    circle(ctx, s * 0.16, s * 0.05, s * 0.24, '#5b7fa6');
    circle(ctx, 0, -s * 0.12, s * 0.22, '#5b7fa6');
  } else if (edge === 2) { // lantern
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.26, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#fff3d6'; ctx.fill();
    line(ctx, [[-s * 0.26, 0], [s * 0.26, 0]], INK, s * 0.07);
  } else { // pine
    poly(ctx, [[0, -s * 0.42], [s * 0.34, s * 0.18], [-s * 0.34, s * 0.18]], '#eaf5ec');
    line(ctx, [[0, s * 0.18], [0, s * 0.42]], '#a9744f', s * 0.12);
  }
  ctx.restore();
}

function motif(ctx, card, x, y, w, h) {
  const pal = SEASONS[card.season], cx = x + w / 2, cy = y + h / 2, u = w / 100;
  // distant ridge + ground band on every card, so neighbours read as one scroll
  poly(ctx, [[x, y + h * 0.72], [x + w * 0.3, y + h * 0.52], [x + w * 0.55, y + h * 0.68],
    [x + w * 0.8, y + h * 0.55], [x + w, y + h * 0.7], [x + w, y + h], [x, y + h]], pal.ground);
  switch (card.motif) {
    case 0: // Wave — great curl with foam claws
      ctx.beginPath(); ctx.arc(cx - 6 * u, cy + 16 * u, 34 * u, Math.PI * 0.95, Math.PI * 2.05);
      ctx.strokeStyle = '#2456a6'; ctx.lineWidth = 15 * u; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx - 6 * u, cy + 16 * u, 20 * u, Math.PI, Math.PI * 2.1);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8 * u; ctx.stroke();
      for (let i = 0; i < 5; i++) circle(ctx, cx - 38 * u + i * 17 * u, cy - 16 * u - (i % 2) * 7 * u, 5.5 * u, '#ffffff');
      break;
    case 1: // Mountain — snow cap
      poly(ctx, [[cx - 42 * u, y + h * 0.86], [cx, y + h * 0.14], [cx + 42 * u, y + h * 0.86]], '#3a4a7a');
      poly(ctx, [[cx - 14 * u, y + h * 0.37], [cx, y + h * 0.14], [cx + 14 * u, y + h * 0.37],
        [cx + 6 * u, y + h * 0.3], [cx, y + h * 0.4], [cx - 7 * u, y + h * 0.3]], '#ffffff');
      circle(ctx, cx + 32 * u, y + h * 0.2, 8 * u, VERMILION);
      break;
    case 2: // Moon — crescent + stars
      circle(ctx, cx, cy - 8 * u, 26 * u, '#e8c766');
      circle(ctx, cx + 13 * u, cy - 16 * u, 22 * u, pal.sky);
      for (const [sx, sy] of [[-36, -30], [34, 6], [-30, 14], [28, -34]])
        poly(ctx, [[cx + sx * u, cy + (sy - 6) * u], [cx + (sx + 2) * u, cy + sy * u],
          [cx + sx * u, cy + (sy + 6) * u], [cx + (sx - 2) * u, cy + sy * u]], '#ffffff');
      break;
    case 3: // Torii gate
      ctx.fillStyle = VERMILION;
      ctx.fillRect(cx - 38 * u, cy - 30 * u, 76 * u, 9 * u);
      ctx.fillRect(cx - 30 * u, cy - 12 * u, 60 * u, 7 * u);
      ctx.fillRect(cx - 26 * u, cy - 30 * u, 9 * u, 62 * u);
      ctx.fillRect(cx + 17 * u, cy - 30 * u, 9 * u, 62 * u);
      ctx.fillRect(cx - 3 * u, cy - 21 * u, 6 * u, 16 * u);
      break;
    case 4: // Pine — layered pads
      line(ctx, [[cx, cy + 38 * u], [cx - 4 * u, cy - 6 * u]], '#6b4632', 8 * u);
      for (const [px, py, pr] of [[-20, -18, 20], [16, -26, 22], [0, -40, 18], [24, -4, 15]])
        ctx.beginPath(), ctx.ellipse(cx + px * u, cy + py * u, pr * u, pr * 0.45 * u, 0, 0, Math.PI * 2),
        ctx.fillStyle = '#2e6b45', ctx.fill();
      break;
    case 5: // Crane — white body, red crown
      ctx.beginPath(); ctx.ellipse(cx, cy + 8 * u, 30 * u, 15 * u, -0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      poly(ctx, [[cx - 6 * u, cy], [cx - 44 * u, cy - 30 * u], [cx + 14 * u, cy - 8 * u]], '#dfe6f2');
      line(ctx, [[cx + 24 * u, cy], [cx + 38 * u, cy - 24 * u]], '#ffffff', 8 * u);
      circle(ctx, cx + 40 * u, cy - 27 * u, 7 * u, '#ffffff');
      circle(ctx, cx + 40 * u, cy - 32 * u, 4 * u, VERMILION);
      line(ctx, [[cx + 46 * u, cy - 27 * u], [cx + 58 * u, cy - 23 * u]], INK, 3 * u);
      line(ctx, [[cx - 4 * u, cy + 20 * u], [cx - 8 * u, cy + 40 * u]], INK, 3.5 * u);
      break;
    case 6: // Maple — vermilion star leaves
      line(ctx, [[cx, cy + 40 * u], [cx, cy - 4 * u]], '#6b4632', 7 * u);
      for (const [lx, ly, lr] of [[0, -30, 21], [-26, -12, 16], [26, -12, 16], [-14, 4, 13], [15, 5, 13]]) {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? lr * 0.45 : lr) * u;
          pts.push([cx + lx * u + Math.cos(a) * r, cy + ly * u + Math.sin(a) * r]);
        }
        poly(ctx, pts, i0(lx) ? '#d95f33' : VERMILION);
      }
      break;
    default: // Lantern — glowing paper globe
      line(ctx, [[cx, y + h * 0.08], [cx, cy - 30 * u]], INK, 3 * u);
      ctx.beginPath(); ctx.ellipse(cx, cy, 24 * u, 32 * u, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f2a541'; ctx.fill();
      for (const f of [-0.55, 0, 0.55]) {
        ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(f) * 24 * u + 2 * u, 32 * u, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#c73e2e'; ctx.lineWidth = 2.4 * u; ctx.stroke();
      }
      circle(ctx, cx, cy, 7 * u, '#ffe9a8');
      line(ctx, [[cx, cy + 32 * u], [cx, cy + 44 * u]], VERMILION, 4 * u);
  }
  function i0(v) { return v !== 0; }
}

/** Full card face. opts: {selected, dim, value:boolean} */
export function drawCard(ctx, x, y, w, h, card, opts = {}) {
  const pal = SEASONS[card.season];
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.55;
  rr(ctx, x + 3, y + 5, w, h, 12); ctx.fillStyle = 'rgba(10,12,28,0.45)'; ctx.fill();
  rr(ctx, x, y, w, h, 12);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (card.wild) { grad.addColorStop(0, '#f6d67c'); grad.addColorStop(1, '#d9a441'); }
  else { grad.addColorStop(0, pal.sky); grad.addColorStop(1, pal.sky2); }
  ctx.fillStyle = grad; ctx.fill();
  motif(ctx, card, x + 6, y + 6, w - 12, h - 12);
  rr(ctx, x, y, w, h, 12);
  ctx.strokeStyle = opts.selected ? GOLD : INK;
  ctx.lineWidth = opts.selected ? 5 : 3; ctx.stroke();
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 9);
  ctx.strokeStyle = 'rgba(243,229,195,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
  // edge suit pips at midpoints
  const s = Math.min(w, h) * 0.175;
  edgePip(ctx, x + w / 2, y + 2, card.edges[0], s, card.wild);
  edgePip(ctx, x + w - 2, y + h / 2, card.edges[1], s, card.wild);
  edgePip(ctx, x + w / 2, y + h - 2, card.edges[2], s, card.wild);
  edgePip(ctx, x + 2, y + h / 2, card.edges[3], s, card.wild);
  // value medallion, top-left — readable at thumbnail size
  circle(ctx, x + w * 0.16, y + h * 0.15, Math.min(w, h) * 0.145, VERMILION);
  circle(ctx, x + w * 0.16, y + h * 0.15, Math.min(w, h) * 0.145, null);
  ctx.strokeStyle = PAPER; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + w * 0.16, y + h * 0.15, Math.min(w, h) * 0.125, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(Math.min(w, h) * 0.2)}px Georgia, serif`;
  ctx.fillText(String(card.value), x + w * 0.16, y + h * 0.155);
  if (w >= 90) {
    ctx.font = `bold ${Math.round(w * 0.105)}px Georgia, serif`;
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    const label = card.wild ? 'GOLD FOIL' : `${pal.name} ${MOTIFS[card.motif]}`;
    const tw = ctx.measureText(label).width + 14;
    rr(ctx, x + w / 2 - tw / 2, y + h - w * 0.19, tw, w * 0.15, 7);
    ctx.fillStyle = 'rgba(243,229,195,0.92)'; ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(label, x + w / 2, y + h - w * 0.115);
  }
  ctx.restore();
}
