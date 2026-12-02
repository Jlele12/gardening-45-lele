// input.js — keyboard and mouse: pick a tool with 1-4, cycle seeds with Q/E,
// end the day with Space, and click beds, well, heap, sack cells and shop.
import { COLS, ROWS, BED_W, BED_H, GARDEN_X, GARDEN_Y, GAP_X, GAP_Y, PANEL_X } from './config.js';
import { CROPS, CROP_ORDER } from './crops.js';

function bedAt(mx, my) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const col = i % COLS, row = Math.floor(i / COLS);
    const x = GARDEN_X + col * (BED_W + GAP_X);
    const y = GARDEN_Y + row * (BED_H + GAP_Y);
    if (mx >= x && mx <= x + BED_W && my >= y && my <= y + BED_H) return i;
  }
  return null;
}

export function attachInput(canvas, world, view, hooks) {
  const use = (i) => {
    if (i === null) return false;
    const bed = world.beds[i];
    if (world.tool === 'hand') return hooks.harvest(bed, i);
    if (world.tool === 'can') return hooks.water(bed, i);
    if (world.tool === 'seeds') return hooks.plant(bed, i);
    if (world.tool === 'compost') return hooks.compost(bed, i);
    return false;
  };

  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (canvas.width / r.width);
    const my = (e.clientY - r.top) * (canvas.height / r.height);
    view.mouse = { x: mx, y: my };
    view.hoverBed = bedAt(mx, my);
  });

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const mx = (e.clientX - r.left) * (canvas.width / r.width);
    const my = (e.clientY - r.top) * (canvas.height / r.height);
    const i = bedAt(mx, my);
    if (i !== null) { use(i); return; }
    // The well: 560,16 118x88.
    if (mx >= 560 && mx <= 678 && my >= 16 && my <= 104) { hooks.refill(); return; }
    // The compost heap: around 780,62.
    if (mx >= 724 && mx <= 836 && my >= 26 && my <= 92) { hooks.compost(world.beds[view.hoverBed ?? 0]); return; }
    // Panel: seed sack cells and the sprinkler/shop strip.
    if (mx >= PANEL_X) { hooks.panelClick(mx, my); return; }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '4') {
      world.tool = ['hand', 'can', 'seeds', 'compost'][Number(e.key) - 1];
    } else if (e.key === 'q') {
      cycleSeed(world, -1);
    } else if (e.key === 'e') {
      cycleSeed(world, 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      hooks.endDay();
    }
  });
}

function cycleSeed(world, dir) {
  const owned = CROP_ORDER.filter((id) => (world.seeds[id] ?? 0) > 0);
  const list = owned.length ? owned : CROP_ORDER;
  const i = list.indexOf(world.selectedSeed);
  world.selectedSeed = list[(i + dir + list.length) % list.length];
}
