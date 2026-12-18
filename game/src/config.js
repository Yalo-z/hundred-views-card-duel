// Shared layout and palette for Hundred Views — a woodblock card duel.
export const W = 1280, H = 720;
export const BOARD = { x: 422, y: 128, cell: 104, gap: 7, n: 4 };
export const boardSize = BOARD.n * BOARD.cell + (BOARD.n - 1) * BOARD.gap;
export const cellXY = (i) => ({
  x: BOARD.x + (i % 4) * (BOARD.cell + BOARD.gap),
  y: BOARD.y + Math.floor(i / 4) * (BOARD.cell + BOARD.gap),
});
export const INK = '#1d2440', PAPER = '#f3e5c3', GOLD = '#d9a441', VERMILION = '#c73e2e';
export const SEASONS = [
  { name: 'Dawn', sky: '#f2c48d', sky2: '#e88ca0', ground: '#7a9e7e', accent: '#c73e2e' },
  { name: 'Day', sky: '#a8d3e6', sky2: '#f3e5c3', ground: '#4e7a5a', accent: '#2456a6' },
  { name: 'Night', sky: '#2b3a67', sky2: '#5b6fa6', ground: '#33415e', accent: '#e8c766' },
];
export const MOTIFS = ['Wave', 'Mountain', 'Moon', 'Torii', 'Pine', 'Crane', 'Maple', 'Lantern'];
// Edge suits: told apart by colour AND shape, never by text alone.
export const EDGES = [
  { name: 'Wave', color: '#2456a6' },
  { name: 'Cloud', color: '#e8e3d5' },
  { name: 'Lantern', color: '#e08a2e' },
  { name: 'Pine', color: '#3e7a4e' },
];
export const GOLD_CELLS = [5, 10]; // x2 foil squares
export const TARGET = 800;
