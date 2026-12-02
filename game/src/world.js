// world.js — the garden itself: the beds, the purse, the sack, the compost
// heap and the day cycle. Every action the player can take is a plain
// function over this state, so the screenshots and the tests drive the same
// code a mouse click does.

import { COLS, ROWS, SEASONS, DAYS_PER_SEASON, CAN_CAPACITY, SOIL_MAX, SPRINKLER_PRICE, COMPOST_PRICE, TOTAL_DAYS } from './config.js';
import { CROPS, MAX_STAGE, stageDays } from './crops.js';
import { makeRng } from './random.js';
import { rollSeasonWeather, weatherFor } from './weather.js';

export function createWorld(seed = 7) {
  const beds = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    beds.push({ crop: null, stage: 0, progress: 0, watered: false, fertility: 2, waterDays: 0 });
  }
  const world = {
    seed,
    day: 1,
    coins: 14,
    earned: 0,
    harvests: 0,
    can: CAN_CAPACITY,
    tool: 'hand',
    selectedSeed: 'quickroot',
    seeds: { quickroot: 3, dewpod: 1, sunbrand: 0, emberkin: 0, frostbell: 0, brambleberry: 0 },
    compost: 1,
    sprinkler: false,
    beds,
    log: ['Morning of day 1. The hollow is quiet.'],
    weatherBySeason: {},
    market: {},
    rainThisDawn: false,
  };
  rollMarket(world, makeRng(seed));
  rollSeason(world);
  return world;
}

function rollMarket(world, rng) {
  world.marketRng = rng;
  world.market = {};
  for (const id of Object.keys(CROPS)) world.market[id] = 1 + Math.round((rng() - 0.5) * 40) / 100;
}

// Lay in the weather for the current season (called at each season turn).
export function rollSeason(world) {
  const name = SEASONS[Math.floor((world.day - 1) / DAYS_PER_SEASON) % SEASONS.length];
  if (!world.weatherBySeason[name]) {
    world.weatherBySeason[name] = rollSeasonWeather(world.marketRng, name);
  }
}

export function seasonOf(world) {
  return SEASONS[Math.floor((world.day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function seasonIndex(world) {
  return Math.floor((world.day - 1) / DAYS_PER_SEASON) % SEASONS.length;
}

export function dayOfSeason(world) {
  return ((world.day - 1) % DAYS_PER_SEASON) + 1;
}

export function forecast(world) {
  // Today plus the next two dawns, as absolute-day weather ids.
  return [0, 1, 2].map((n) => weatherFor(world, world.day + n));
}

export function todayWeather(world) {
  return weatherFor(world, world.day);
}

// ---- actions ----

export function plant(world, bed, cropId) {
  if (bed.crop || !(world.seeds[cropId] > 0)) return false;
  world.seeds[cropId]--;
  bed.crop = cropId;
  bed.stage = 0;
  bed.progress = 0;
  log(world, `Sowed ${CROPS[cropId].name}.`);
  return true;
}

export function water(world, bed) {
  if (!bed.crop || bed.watered) return false;
  if (world.can <= 0) return false;
  world.can--;
  bed.watered = true;
  return true;
}

export function harvest(world, bed) {
  if (!bed.crop) return false;
  const c = CROPS[bed.crop];
  const ripe = bed.stage >= MAX_STAGE && (!c.perennial || (bed.progress ?? 0) >= (c.regrow ?? 0));
  if (!ripe) return false;
  if (c.perennial) {
    // The bush keeps its roots: pick the berries, pay, and regrow later.
    const v = Math.max(1, Math.round(c.value * world.market[bed.crop]));
    world.coins += v;
    world.earned += v;
    world.harvests++;
    bed.progress = 0;
    log(world, `Picked berries for ${v} coins. The bush regrows in ${c.regrow} days.`);
    return true;
  }
  const v = Math.max(1, Math.round(c.value * world.market[bed.crop]));
  world.coins += v;
  world.earned += v;
  world.harvests++;
  bed.fertility = Math.max(0, bed.fertility - 1);
  bed.crop = null;
  bed.stage = 0;
  bed.progress = 0;
  bed.watered = false;
  log(world, `Harvested ${c.name} for ${v} coins.`);
  return true;
}

export function spreadCompost(world, bed) {
  if (world.compost <= 0 || bed.fertility >= SOIL_MAX) return false;
  world.compost--;
  bed.fertility = SOIL_MAX;
  log(world, 'Spread compost. The soil is rich again.');
  return true;
}

export function refill(world) {
  if (world.can >= CAN_CAPACITY) return false;
  world.can = CAN_CAPACITY;
  log(world, 'Filled the can at the well.');
  return true;
}

export function buySprinkler(world) {
  if (world.sprinkler || world.coins < SPRINKLER_PRICE) return false;
  world.coins -= SPRINKLER_PRICE;
  world.sprinkler = true;
  log(world, `Bought the middle-row sprinkler for ${SPRINKLER_PRICE} coins.`);
  return true;
}

export function buyCompost(world) {
  if (world.coins < COMPOST_PRICE) return false;
  world.coins -= COMPOST_PRICE;
  world.compost++;
  log(world, `Bought a scoop of compost for ${COMPOST_PRICE} coins.`);
  return true;
}

export function buySeed(world, cropId) {
  const price = CROPS[cropId].seed;
  if (world.coins < price) return false;
  world.coins -= price;
  world.seeds[cropId] = (world.seeds[cropId] ?? 0) + 1;
  log(world, `Bought ${CROPS[cropId].name} seed for ${price} coins.`);
  return true;
}

function log(world, line) {
  world.log.unshift(line);
  if (world.log.length > 6) world.log.length = 6;
}

// One watered day moves a crop forward by its daily share; fertile soil and
// a frost bell's cold-hardiness both matter, a dry day moves nothing.
export function advanceCrop(world, bed, weather) {
  if (!bed.crop) return;
  const c = CROPS[bed.crop];
  const days = stageDays(c.days);
  if (!bed.watered && weather !== 'rain') {
    if (weather === 'heat' && bed.progress > 0) bed.progress = Math.max(0, bed.progress - 1);
    return;
  }
  bed.waterDays++;
  if (bed.stage < MAX_STAGE) {
    bed.progress++;
    if (bed.progress >= days[bed.stage]) {
      bed.progress = 0;
      bed.stage++;
    }
  } else if (c.perennial) {
    // Ripe perennial: watered days count toward the next picking.
    if (bed.watered || weather === 'rain') bed.progress = (bed.progress ?? 0) + 1;
    return;
  }
  bed.watered = false;
}

// The day ends: weather, growth, the heap, the sprinkler, the market.
export function endDay(world) {
  const weather = todayWeather(world);
  world.rainThisDawn = false;
  const middle = Math.floor(ROWS / 2) * COLS;
  for (let i = 0; i < world.beds.length; i++) {
    const bed = world.beds[i];
    if (weather === 'rain') bed.watered = true;
    if (world.sprinkler && i >= middle && i < middle + COLS) bed.watered = true;
    advanceCrop(world, bed, weather);
    if (!bed.crop) bed.watered = false;
  }
  if (weather === 'rain') world.rainThisDawn = true;
  world.compost++;
  world.day++;
  if (world.can < CAN_CAPACITY) world.can = CAN_CAPACITY;
  if (world.day > TOTAL_DAYS) {
    log(world, 'The year is over. Sell what you can and count the coins.');
    return;
  }
  const prevSeason = Math.floor((world.day - 2) / DAYS_PER_SEASON);
  const nowSeason = Math.floor((world.day - 1) / DAYS_PER_SEASON);
  if (nowSeason !== prevSeason) {
    rollSeason(world);
    log(world, `A new season: ${seasonOf(world)}. The market turns over.`);
    world.market = {};
    for (const id of Object.keys(CROPS)) world.market[id] = 1 + Math.round((world.marketRng() - 0.5) * 40) / 100;
  } else {
    for (const id of Object.keys(CROPS)) {
      world.market[id] = Math.min(1.4, Math.max(0.7, world.market[id] + (world.marketRng() - 0.5) * 0.08));
    }
  }
  log(world, `Day ${world.day} dawns, ${todayWeather(world) === 'rain' ? 'rain promised' : todayWeather(world) === 'heat' ? 'a heatwave brewing' : todayWeather(world) === 'frost' ? 'frost on the grass' : 'clear and mild'}.`);
}
