// render.js — everything drawn on the canvas: sky, fence, beds, crops at
// each stage, the well, the compost heap, sprinkler pipes, floating particles
// and the dawn fog. Pure drawing over the world state, no logic here.

import { WIDTH, HEIGHT, COLS, ROWS, BED_W, BED_H, GARDEN_X, GARDEN_Y, GAP_X, GAP_Y, PANEL_X, PANEL_W, PALETTE, FONT, CAN_CAPACITY, SOIL_MAX, COMPOST_PRICE } from './config.js';
import { CROPS, MAX_STAGE, STAGES } from './crops.js';
import { todayWeather, seasonOf, dayOfSeason, forecast } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function shadowText(ctx, text, x, y, size, color, align = 'left') {
  ctx.font = `${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.fillText(text, x + 1, y + 2);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawScene(ctx, world, view) {
  const weather = todayWeather(world);
  drawSky(ctx, weather);
  drawYard(ctx, world);
  drawWell(ctx, world);
  drawHeap(ctx, world);
  drawSprinkler(ctx, world);
  for (let i = 0; i < COLS * ROWS; i++) {
    drawBed(ctx, world, i, view);
  }
  drawFence(ctx);
  drawPanelCard(ctx);
  drawForecast(ctx, world);
  drawPurse(ctx, world);
  drawToolbelt(ctx, world, view);
  drawCalendar(ctx, world);
  drawMarket(ctx, world);
  drawLog(ctx, world);
  drawHand(ctx, world, view);
  if (view.particles) drawParticles(ctx, view.particles);
}

function drawSky(ctx, weather) {
  const g = ctx.createLinearGradient(0, 0, 0, 240);
  if (weather === 'rain') { g.addColorStop(0, '#b9c9c4'); g.addColorStop(1, '#d8dbcf'); }
  else if (weather === 'heat') { g.addColorStop(0, '#f6d99a'); g.addColorStop(1, '#f0e2b2'); }
  else if (weather === 'frost') { g.addColorStop(0, '#dfe8ee'); g.addColorStop(1, '#eef0e6'); }
  else { g.addColorStop(0, '#f7ecd0'); g.addColorStop(1, '#eadeb9'); }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, 240);
  // Soft sun or cloud wash.
  ctx.fillStyle = weather === 'rain' ? 'rgba(120,130,125,.25)' : weather === 'frost' ? 'rgba(200,215,225,.35)' : 'rgba(255,244,200,.55)';
  ctx.beginPath();
  ctx.arc(150, 78, weather === 'heat' ? 66 : 52, 0, Math.PI * 2);
  ctx.fill();
}

function drawYard(ctx, world) {
  const g = ctx.createLinearGradient(0, 240, 0, HEIGHT);
  g.addColorStop(0, PALETTE.grass);
  g.addColorStop(1, PALETTE.grassDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 240, WIDTH, HEIGHT - 240);
  // Grassy tufts, deterministic from the day count.
  ctx.fillStyle = 'rgba(0,0,0,.05)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 131 + world.day * 7) % (PANEL_X - 20);
    const y = 260 + ((i * 53) % (HEIGHT - 280));
    ctx.fillRect(x, y, 3, 8);
  }
}

function bedRect(i) {
  const col = i % COLS, row = Math.floor(i / COLS);
  return {
    x: GARDEN_X + col * (BED_W + GAP_X),
    y: GARDEN_Y + row * (BED_H + GAP_Y),
  };
}

function drawFence(ctx) {
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 110, PANEL_X - 60, HEIGHT - 140);
  ctx.lineWidth = 3;
  for (let x = 30; x < PANEL_X - 40; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 116);
    ctx.lineTo(x, 130);
    ctx.stroke();
  }
}

function drawBed(ctx, world, i, view) {
  const { x, y } = bedRect(i);
  const bed = world.beds[i];
  const hovered = view.hoverBed === i;
  const soilColor = bed.watered ? PALETTE.soilWet : bed.fertility === 0 ? '#a08363' : PALETTE.soilDry;
  ctx.fillStyle = 'rgba(0,0,0,.18)';
  rr(ctx, x + 4, y + 6, BED_W, BED_H, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, x, y, BED_W, BED_H, 10);
  ctx.fill();
  ctx.fillStyle = soilColor;
  rr(ctx, x + 10, y + 10, BED_W - 20, BED_H - 20, 7);
  ctx.fill();
  // Soil speckles.
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  for (let s = 0; s < 14; s++) {
    const px = x + 16 + ((s * 37 + i * 11) % (BED_W - 32));
    const py = y + 16 + ((s * 23 + i * 29) % (BED_H - 32));
    ctx.fillRect(px, py, 3, 2);
  }
  // Wood rim highlight + hover ring.
  ctx.strokeStyle = hovered ? PALETTE.gold : 'rgba(255,255,255,.25)';
  ctx.lineWidth = hovered ? 4 : 2;
  rr(ctx, x, y, BED_W, BED_H, 10);
  ctx.stroke();
  if (bed.crop) drawCrop(ctx, x + BED_W / 2, y + BED_H - 18, bed, world);
  // Fertility dots along the bottom rim.
  for (let f = 0; f < SOIL_MAX; f++) {
    ctx.fillStyle = f < bed.fertility ? 'rgba(66,43,25,.85)' : 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.arc(x + 22 + f * 12, y + BED_H - 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (bed.watered) {
    ctx.fillStyle = 'rgba(70,140,190,.16)';
    rr(ctx, x + 10, y + 10, BED_W - 20, BED_H - 20, 7);
    ctx.fill();
  }
}

// One plant, drawn to its stage: seed fleck, sprout, young stalk, budding
// crown, ripe fruit — every crop keeps its own silhouette and hue.
function drawCrop(ctx, cx, baseY, bed, world) {
  const c = CROPS[bed.crop];
  const stage = bed.stage;
  ctx.strokeStyle = '#3d5c2c';
  ctx.fillStyle = c.hue;
  ctx.lineWidth = 4;
  if (stage === 0) {
    // A freshly sown bed: a sown mound with the seed just breaking the soil.
    ctx.fillStyle = 'rgba(50,32,18,.75)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 3, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.hue;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 8, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.leafLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 6);
    ctx.lineTo(cx + 6, baseY - 16);
    ctx.stroke();
  } else if (stage === 1) {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 22);
    ctx.stroke();
    ctx.fillStyle = PALETTE.leafLight;
    ctx.beginPath();
    ctx.ellipse(cx - 7, baseY - 26, 8, 5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(cx + 7, baseY - 26, 8, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const h = 30 + stage * 16;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + 4, baseY - h / 2, cx, baseY - h);
    ctx.stroke();
    ctx.fillStyle = PALETTE.leaf;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * 13, baseY - h * 0.55, 11, 6, side * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 3) {
      ctx.fillStyle = c.hue;
      const n = stage === 3 ? 2 : 3;
      for (let k = 0; k < n; k++) {
        const fy = baseY - h * (0.5 + k * 0.2);
        ctx.beginPath();
        ctx.arc(cx + (k % 2 ? 9 : -9), fy, stage === 4 ? 10 : 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath();
        ctx.arc(cx + (k % 2 ? 9 : -9) - 3, fy - 3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c.hue;
      }
      if (stage === MAX_STAGE) {
        shadowText(ctx, 'ripe!', cx, baseY - h - 16, 15, PALETTE.cream, 'center');
      }
    }
  }
}

function drawWell(ctx, world) {
  const x = 560, y = 16;
  ctx.fillStyle = 'rgba(0,0,0,.2)';
  rr(ctx, x + 4, y + 6, 118, 88, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x, y, 118, 88, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  rr(ctx, x + 8, y + 8, 102, 72, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.waterDark;
  ctx.beginPath();
  ctx.ellipse(x + 59, y + 52, 40, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.ellipse(x + 59, y + 50, 36, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  shadowText(ctx, `the well — ${world.can}/${CAN_CAPACITY} pours`, x + 59, y + 82, 16, PALETTE.ink, 'center');
}

function drawHeap(ctx, world) {
  const x = 780, y = 62;
  ctx.fillStyle = 'rgba(60,40,20,.85)';
  ctx.beginPath();
  ctx.ellipse(x, y, 56, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.ellipse(x, y - 8, 46, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4e3a22';
  for (let k = 0; k < 6; k++) {
    ctx.beginPath();
    ctx.arc(x - 26 + k * 11, y - 10 - (k % 2) * 7, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  shadowText(ctx, `compost heap — ${world.compost} ${world.compost === 1 ? 'scoop' : 'scoops'}`, x, y - 36, 16, PALETTE.ink, 'center');
}

function drawSprinkler(ctx, world) {
  if (!world.sprinkler) return;
  const rowY = GARDEN_Y + Math.floor(ROWS / 2) * (BED_H + GAP_Y) - 26;
  const x0 = GARDEN_X + 6;
  ctx.strokeStyle = PALETTE.waterDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x0, rowY);
  ctx.lineTo(x0 + COLS * (BED_W + GAP_X) - GAP_X - 6, rowY);
  ctx.stroke();
  for (let c = 0; c < COLS; c++) {
    const x = GARDEN_X + c * (BED_W + GAP_X) + BED_W / 2;
    ctx.fillStyle = PALETTE.water;
    ctx.beginPath();
    ctx.arc(x, rowY, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  shadowText(ctx, 'sprinkler row', GARDEN_X + 8, rowY - 10, 14, PALETTE.cream);
}

// A soft card behind the whole right-hand column, so the beds stay the hero
// and the numbers read as a tidy almanac beside them.
function drawPanelCard(ctx) {
  ctx.fillStyle = 'rgba(251,243,221,.92)';
  rr(ctx, PANEL_X + 2, 14, PANEL_W + 16, 640, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(138,95,56,.55)';
  ctx.lineWidth = 2;
  rr(ctx, PANEL_X + 2, 14, PANEL_W + 16, 640, 16);
  ctx.stroke();
}

function drawForecast(ctx, world) {
  const icons = { clear: '☀', rain: '☂', heat: '♨', frost: '❄' };
  shadowText(ctx, 'Foxglove Hollow', 60, 46, 26, PALETTE.ink);
  shadowText(ctx, `${seasonOf(world)}, day ${dayOfSeason(world)}`, 60, 72, 17, PALETTE.inkSoft);
  let x = 330;
  for (const w of forecast(world)) {
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    rr(ctx, x, 26, 44, 40, 8);
    ctx.fill();
    shadowText(ctx, icons[w], x + 22, 54, 26, PALETTE.ink, 'center');
    x += 52;
  }
}

function drawPurse(ctx, world) {
  shadowText(ctx, `◍ ${world.coins} coins`, 62, 94, 24, PALETTE.ink);
  shadowText(ctx, `harvests ${world.harvests} · earned ${world.earned}`, 240, 94, 17, PALETTE.inkSoft);
}

function drawCalendar(ctx, world) {
  const x = PANEL_X + 20, y = 30;
  shadowText(ctx, 'Season calendar', x, y, 19, PALETTE.ink);
  const cell = 24;
  const row = Math.floor((world.day - 1) / 12);
  for (let d = 0; d < 12; d++) {
    const cx = x + (d % 6) * (cell + 6);
    const cy = y + 14 + Math.floor(d / 6) * (cell + 6);
    const isToday = d === (world.day - 1) % 12;
    ctx.fillStyle = isToday ? PALETTE.gold : d < (world.day - 1) % 12 ? 'rgba(0,0,0,.18)' : PALETTE.cream;
    rr(ctx, cx, cy, cell, cell, 5);
    ctx.fill();
    shadowText(ctx, String(d + 1), cx + cell / 2, cy + cell - 8, 13, PALETTE.ink, 'center');
  }
  const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
  seasons.forEach((s, i) => {
    ctx.fillStyle = i === row ? PALETTE.wood : 'rgba(0,0,0,.12)';
    rr(ctx, x + i * 68, y + 74, 62, 22, 5);
    ctx.fill();
    shadowText(ctx, s, x + 31 + i * 68, y + 90, 13, PALETTE.cream, 'center');
  });
}

function drawMarket(ctx, world) {
  const x = PANEL_X + 20, y = 150;
  shadowText(ctx, 'Market prices (today)', x, y, 17, PALETTE.ink);
  const ids = Object.keys(CROPS);
  ids.forEach((id, i) => {
    const cy = y + 12 + i * 26;
    ctx.fillStyle = CROPS[id].hue;
    ctx.beginPath();
    ctx.arc(x + 10, cy + 6, 6, 0, Math.PI * 2);
    ctx.fill();
    const pct = Math.round(world.market[id] * 100);
    shadowText(ctx, `${CROPS[id].name}`, x + 26, cy + 10, 14, PALETTE.inkSoft, 'left');
    shadowText(ctx, `${pct}%`, x + PANEL_W - 44, cy + 10, 14, pct >= 110 ? '#2e7d3a' : pct <= 90 ? '#a3452e' : PALETTE.ink, 'right');
  });
}

function drawToolbelt(ctx, world, view) {
  const x = PANEL_X + 20, y = 360;
  shadowText(ctx, 'Tool belt  (keys 1–4)', x, y, 17, PALETTE.ink);
  const tools = [
    { id: 'hand', label: 'Hand', glyph: '✋' },
    { id: 'can', label: 'Can', glyph: '🚿' },
    { id: 'seeds', label: 'Seeds', glyph: '🌱' },
    { id: 'compost', label: 'Scoop', glyph: '🥄' },
  ];
  tools.forEach((t, i) => {
    const cx = x + i * 66;
    const sel = world.tool === t.id;
    ctx.fillStyle = sel ? PALETTE.gold : PALETTE.cream;
    rr(ctx, cx, y + 10, 58, 50, 8);
    ctx.fill();
    ctx.strokeStyle = sel ? PALETTE.ink : 'rgba(0,0,0,.2)';
    ctx.lineWidth = 2;
    rr(ctx, cx, y + 10, 58, 50, 8);
    ctx.stroke();
    shadowText(ctx, t.glyph, cx + 29, y + 40, 22, PALETTE.ink, 'center');
    shadowText(ctx, `${i + 1} ${t.label}`, cx + 29, y + 74, 12, PALETTE.inkSoft, 'center');
  });
  // Seed sack row.
  const sy = y + 92;
  shadowText(ctx, 'Seed sack — click a cell to choose', x, sy, 15, PALETTE.ink);
  const ids = Object.keys(CROPS);
  ids.forEach((id, i) => {
    const cx = x + i * 46;
    const cy = sy + 12;
    const sel = world.selectedSeed === id;
    ctx.fillStyle = sel ? PALETTE.gold : PALETTE.cream;
    rr(ctx, cx, cy, 40, 46, 7);
    ctx.fill();
    ctx.fillStyle = CROPS[id].hue;
    ctx.beginPath();
    ctx.ellipse(cx + 20, cy + 16, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    shadowText(ctx, `×${world.seeds[id] ?? 0}`, cx + 20, cy + 42, 13, PALETTE.ink, 'center');
  });
  // Shop and buttons.
  const by = sy + 72;
  shadowText(ctx, 'Click a sack cell to buy and hold that seed.', x, by, 13, PALETTE.inkSoft);
  shadowText(ctx, `Compost: ${COMPOST_PRICE} coins a scoop, spread it on a tired bed.`, x, by + 18, 13, PALETTE.inkSoft);
}

function drawLog(ctx, world) {
  const x = 60, y = HEIGHT - 96;
  ctx.fillStyle = 'rgba(251,243,221,.85)';
  rr(ctx, 48, HEIGHT - 130, 620, 112, 10);
  ctx.fill();
  world.log.slice(0, 4).forEach((line, i) => {
    shadowText(ctx, line, x, y + i * 24, 15, i === 0 ? PALETTE.ink : PALETTE.inkSoft);
  });
}

// The held tool, drawn near the cursor like a hand reaching into the scene.
function drawHand(ctx, world, view) {
  if (!view.hoverBed && view.hoverBed !== 0) return;
  const { x, y } = bedRect(view.hoverBed);
  const cx = x + BED_W / 2, cy = y + BED_H / 2;
  if (world.tool === 'can') {
    ctx.fillStyle = PALETTE.waterDark;
    rr(ctx, cx + 26, cy - 34, 34, 26, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.waterDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 26, cy - 24);
    ctx.quadraticCurveTo(cx + 8, cy - 30, cx + 6, cy - 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.water;
    for (let d = 0; d < 4; d++) {
      ctx.beginPath();
      ctx.arc(cx + 2 - d * 4, cy - 8 + d * 9, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (world.tool === 'seeds') {
    ctx.fillStyle = '#c9a86b';
    ctx.beginPath();
    ctx.ellipse(cx + 30, cy - 20, 14, 10, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CROPS[world.selectedSeed]?.hue ?? '#888';
    ctx.beginPath();
    ctx.ellipse(cx + 26, cy - 22, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (world.tool === 'compost') {
    ctx.fillStyle = '#6a4b2c';
    ctx.beginPath();
    ctx.arc(cx + 30, cy - 20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + 30, cy - 20);
    ctx.lineTo(cx + 44, cy - 34);
    ctx.stroke();
  } else {
    shadowText(ctx, 'pick', cx + 30, cy - 18, 14, PALETTE.cream);
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
