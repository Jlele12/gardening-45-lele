// main.js — the game loop and the wiring between input, world, sound and
// canvas. Boots either the staged screenshot scene from a `?shot=` query or a
// fresh garden, then animates particles and redraws every frame.

import { WIDTH, HEIGHT } from './config.js';
import { CROPS } from './crops.js';
import { plant, water, harvest, spreadCompost, refill, endDay, buySeed, buySprinkler, buyCompost, forecast } from './world.js';
import { drawScene } from './render.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
let world = applyShot(params) ?? createWorld(Number(params.get('seed') ?? 7) || 7);
const view = { hoverBed: null, mouse: null, particles: [] };

// A hook object keeps input.js free of any import from audio or effects.
const hooks = {
  plant(bed, i) {
    if (plant(world, bed, world.selectedSeed)) {
      sfx.plant();
      spawn(i, CROPS[world.selectedSeed].hue, 6);
    }
  },
  water(bed, i) {
    if (water(world, bed)) {
      sfx.pour();
      spawn(i, '#69b7d8', 10);
    } else if (world.can <= 0) {
      world.log.unshift('The can is empty — visit the well.');
    }
  },
  harvest(bed, i) {
    if (harvest(world, bed)) {
      sfx.harvest();
      sfx.coin();
      spawn(i, '#e8b53f', 14);
    }
  },
  compost(bed, i) {
    if (bed && spreadCompost(world, bed)) {
      sfx.compost();
      spawn(i, '#6a4b2c', 8);
    }
  },
  refill() { if (refill(world)) sfx.refill(); },
  endDay() {
    sfx.dayEnd();
    endDay(world);
  },
  panelClick(mx, my) { onPanelClick(mx, my); },
};

// The panel's sack cells choose the held seed; the strip under it buys.
function onPanelClick(mx, my) {
  const x0 = 964, sackY = 464;
  const ids = Object.keys(CROPS);
  for (let i = 0; i < ids.length; i++) {
    const cx = x0 + i * 46;
    if (mx >= cx && mx <= cx + 40 && my >= sackY && my <= sackY + 46) {
      if (world.coins >= CROPS[ids[i]].seed) buySeed(world, ids[i]);
      world.selectedSeed = ids[i];
      if (world.tool !== 'seeds' && world.tool !== 'hand') world.tool = 'seeds';
      return;
    }
  }
  if (!world.sprinkler && mx >= x0 && mx <= x0 + 180 && my >= 380 && my <= 404) {
    buySprinkler(world);
  }
}

function spawn(bedIndex, color, n) {
  const col = bedIndex % 5, row = Math.floor(bedIndex / 5);
  const x = 54 + col * 180 + 84;
  const y = 148 + row * 150 + 60;
  for (let k = 0; k < n; k++) {
    view.particles.push({
      x: x + (Math.random() - 0.5) * 60,
      y: y + (Math.random() - 0.5) * 40,
      vx: (Math.random() - 0.5) * 0.8,
      vy: -0.8 - Math.random(),
      size: 2 + Math.random() * 3,
      life: 40 + Math.random() * 20,
      maxLife: 60,
      color,
    });
  }
}

function step() {
  for (const p of view.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.04;
    p.life--;
  }
  view.particles = view.particles.filter((p) => p.life > 0);
}

// End-day button under the garden for players who prefer the mouse.
const button = document.getElementById('end-day');
if (button) button.addEventListener('click', () => hooks.endDay());

function frame() {
  step();
  drawScene(ctx, world, view);
  requestAnimationFrame(frame);
}

// Show the two-day forecast in the log at boot so the day's plan is visible.
world.log.unshift(`Sky ahead: ${forecast(world).join(', ')}.`);

// A `?tool=` query plus a staged hover let the screenshots show the held
// watering can reaching into a bed.
const shotTool = params.get('tool');
if (shotTool) world.tool = shotTool;
const shotHover = params.get('hover');
if (shotHover !== null && shotHover !== '') view.hoverBed = Number(shotHover);

frame();
