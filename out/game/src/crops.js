// crops.js — the seed table. Every crop carries its own rhythm: how many
// watered days it needs, what it sells for, which season it calls home, and
// whether it keeps giving after its first harvest.

export const CROPS = {
  quickroot: {
    name: 'Quickroot',
    seed: 6,
    days: 4,
    value: 10,
    home: 0, // Spring
    hue: '#e0b7d4',
    perennial: false,
    blurb: 'Four quick waterings. Thin profit, but it turns coins over fast.',
  },
  dewpod: {
    name: 'Dewpod',
    seed: 8,
    days: 6,
    value: 15,
    home: 0,
    hue: '#8fd0a0',
    perennial: false,
    blurb: 'A spring vine that likes an early start and sells mid-price.',
  },
  sunbrand: {
    name: 'Sunbrand',
    seed: 12,
    days: 9,
    value: 28,
    home: 1, // Summer
    perennial: false,
    hue: '#e8724f',
    blurb: 'The summer breadwinner. Plant it early and it pays for the year.',
  },
  emberkin: {
    name: 'Emberkin',
    seed: 18,
    days: 14,
    value: 58,
    home: 2, // Autumn
    perennial: false,
    hue: '#d99a3c',
    blurb: 'A long bet on autumn riches: fourteen waterings, then a fortune.',
  },
  frostbell: {
    name: 'Frostbell',
    seed: 16,
    days: 12,
    value: 46,
    home: 3, // Winter
    perennial: false,
    hue: '#9fc4e0',
    blurb: 'A winter bell that tolerates cold days better than any other.',
  },
  brambleberry: {
    name: 'Brambleberry',
    seed: 20,
    days: 10,
    value: 19,
    home: 2,
    perennial: true,
    regrow: 4,
    hue: '#b04a6e',
    blurb: 'Fruits forever after its first ten days, then every fourth day.',
  },
};

export const CROP_ORDER = ['quickroot', 'dewpod', 'sunbrand', 'emberkin', 'frostbell', 'brambleberry'];

// Growth stages every crop walks through, whatever its length.
export const STAGES = ['seed', 'sprout', 'young', 'budding', 'ripe'];
export const MAX_STAGE = 4;

// Days each stage occupies for a crop of `days` total length, spread as
// evenly as the stages allow (every stage gets at least one day).
export function stageDays(days) {
  const each = Math.max(1, Math.floor(days / 4));
  const s = [each, each, each, each];
  let rem = days - each * 4;
  for (let i = 0; rem > 0; i = (i + 1) % 4, rem--) s[i]++;
  return s;
}

// Sell value with the season bonus and soil fertility folded in.
export function sellValue(cropId, season, fertility) {
  const c = CROPS[cropId];
  let v = c.value;
  if (season === c.home) v = Math.round(v * 1.5);
  v = Math.round(v * (1 + fertility * 0.12));
  return v;
}
