import { state } from './state.js';
import { REGION_CELLS, CHESTS } from './data/map.js';

// persentase eksplorasi per wilayah (area 75%, peti harta 15%, batu teleport 10%) - mirip Genshin
export function explorePct(k) {
  const total = REGION_CELLS[k] || 1;
  const seen = (state.cells[k] || []).length;
  const chests = CHESTS.filter((c) => c.k === k);
  const opened = chests.filter((c) => state.chests[c.id]).length;
  const way = state.waystones[`way_${k}`] ? 1 : 0;
  return Math.min(100, Math.round(100 * (0.75 * Math.min(1, seen / total) + 0.15 * (chests.length ? opened / chests.length : 1) + 0.1 * way)));
}
