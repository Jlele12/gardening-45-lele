// shots.js — the deterministic screenshot scenes. A `?shot=name&seed=7` query
// drives the real world code to a staged mid-game position, so every cover is
// a true render of the game and never a mock-up. Planting happens first, the
// purse and sack are staged last so the pantry always matches the scene.
import { createWorld, plant, spreadCompost, buySprinkler, rollSeason } from './world.js';
import { CAN_CAPACITY } from './config.js';

// A bed's crop, moved to a chosen stage as if the days had done it: the
// scenes stage growth without spending the calendar, then set the day they
// want the almanac to show.
function ripen(world, i, stage) {
  const bed = world.beds[i];
  if (bed && bed.crop) {
    bed.stage = stage;
    bed.progress = 0;
  }
}

function setDay(world, day) {
  world.day = day;
  rollSeason(world);
}

function stock(world, coins, sack) {
  world.coins = coins;
  for (const [id, n] of Object.entries(sack)) world.seeds[id] = n;
}

const SHOTS = {
  // Early spring: most beds sown, quickroots half grown, the watering can
  // held over the next bed — a working morning in the hollow.
  start(world) {
    setDay(world, 4);
    plant(world, world.beds[0], 'dewpod');
    plant(world, world.beds[1], 'quickroot');
    plant(world, world.beds[2], 'quickroot');
    plant(world, world.beds[3], 'sunbrand');
    plant(world, world.beds[5], 'dewpod');
    plant(world, world.beds[6], 'quickroot');
    plant(world, world.beds[7], 'dewpod');
    plant(world, world.beds[10], 'dewpod');
    plant(world, world.beds[11], 'emberkin');
    plant(world, world.beds[13], 'quickroot');
    ripen(world, 1, 2);
    ripen(world, 2, 1);
    ripen(world, 6, 1);
    ripen(world, 0, 1);
    ripen(world, 13, 1);
    world.beds[3].watered = true;
    world.tool = 'can';
    world.can = CAN_CAPACITY - 2;
    stock(world, 22, { quickroot: 2, dewpod: 2, sunbrand: 2, emberkin: 1 });
  },
  // Late spring: every bed at work, a composted bed, a ripe dewpod waiting.
  mid(world) {
    setDay(world, 14);
    plant(world, world.beds[0], 'dewpod');
    plant(world, world.beds[1], 'quickroot');
    plant(world, world.beds[2], 'quickroot');
    plant(world, world.beds[4], 'dewpod');
    plant(world, world.beds[5], 'quickroot');
    plant(world, world.beds[6], 'dewpod');
    plant(world, world.beds[7], 'sunbrand');
    plant(world, world.beds[9], 'sunbrand');
    plant(world, world.beds[10], 'dewpod');
    plant(world, world.beds[11], 'emberkin');
    plant(world, world.beds[13], 'quickroot');
    plant(world, world.beds[14], 'quickroot');
    ripen(world, 0, 4);
    ripen(world, 1, 3);
    ripen(world, 2, 2);
    ripen(world, 6, 2);
    ripen(world, 9, 1);
    ripen(world, 14, 2);
    world.can = CAN_CAPACITY - 2;
    world.compost = 2;
    spreadCompost(world, world.beds[7]);
    stock(world, 31, { quickroot: 2, dewpod: 1, sunbrand: 3, emberkin: 2 });
  },
  // High summer: the sprinkler watering the middle row, brambles in, a ripe
  // sunbrand ready for the hand.
  late(world) {
    setDay(world, 22);
    buySprinkler(world);
    plant(world, world.beds[0], 'dewpod');
    plant(world, world.beds[1], 'sunbrand');
    plant(world, world.beds[2], 'sunbrand');
    plant(world, world.beds[3], 'sunbrand');
    plant(world, world.beds[5], 'frostbell');
    plant(world, world.beds[6], 'brambleberry');
    plant(world, world.beds[8], 'brambleberry');
    plant(world, world.beds[10], 'sunbrand');
    plant(world, world.beds[11], 'emberkin');
    plant(world, world.beds[13], 'emberkin');
    plant(world, world.beds[14], 'dewpod');
    ripen(world, 0, 3);
    ripen(world, 1, 4);
    ripen(world, 2, 3);
    ripen(world, 6, 3);
    ripen(world, 8, 2);
    ripen(world, 13, 2);
    ripen(world, 14, 1);
    world.can = 3;
    world.compost = 3;
    world.tool = 'hand';
    stock(world, 58, { quickroot: 1, sunbrand: 2, emberkin: 2, brambleberry: 1 });
  },
  // Harvest evening: four beds ripe at once, purse full, the hand ready.
  end(world) {
    setDay(world, 33);
    plant(world, world.beds[0], 'dewpod');
    plant(world, world.beds[1], 'sunbrand');
    plant(world, world.beds[2], 'quickroot');
    plant(world, world.beds[3], 'sunbrand');
    plant(world, world.beds[5], 'frostbell');
    plant(world, world.beds[6], 'brambleberry');
    plant(world, world.beds[7], 'sunbrand');
    plant(world, world.beds[10], 'sunbrand');
    plant(world, world.beds[12], 'sunbrand');
    plant(world, world.beds[13], 'emberkin');
    ripen(world, 0, 2);
    ripen(world, 2, 2);
    ripen(world, 3, 2);
    ripen(world, 5, 1);
    ripen(world, 10, 2);
    ripen(world, 1, 4);
    ripen(world, 6, 4);
    ripen(world, 7, 4);
    ripen(world, 12, 3);
    world.can = CAN_CAPACITY;
    world.tool = 'hand';
    world.harvests = 5;
    world.earned = 96;
    world.coins = 74;
    stock(world, 74, { sunbrand: 1, emberkin: 1, brambleberry: 1 });
  },
};

export function applyShot(params) {
  const name = params.get('shot');
  if (!name || !SHOTS[name]) return null;
  const seed = Number(params.get('seed') ?? 7) || 7;
  const world = createWorld(seed);
  // A staged pantry so every planned planting succeeds; the scene then sets
  // the purse and sack it wants to show.
  for (const id of Object.keys(world.seeds)) world.seeds[id] = 9;
  SHOTS[name](world);
  // Freshly sown beds keep their stage; a few others get an early stage so
  // every scene shows growth at several steps of the way.
  let young = 0;
  for (let i = 0; i < world.beds.length; i++) {
    const bed = world.beds[i];
    if (bed.crop && bed.stage === 0) bed.stage = [1, 2, 3, 1][young++ % 4];
  }
  world.log.unshift(`Screenshot scene: ${name}.`);
  return world;
}
