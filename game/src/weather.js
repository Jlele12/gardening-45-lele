// weather.js — the sky over Foxglove Hollow. Each dawn rolls a new weather
// from a seeded generator and keeps a two-day forecast on the board, so a
// gardener can decide whether tomorrow's seeds can wait for the rain.

import { SEASONS } from './config.js';

export const WEATHER_KINDS = [
  { id: 'clear', name: 'Clear', icon: 'sun' },
  { id: 'rain', name: 'Rain', icon: 'cloud' },
  { id: 'heat', name: 'Heatwave', icon: 'heat' },
  { id: 'frost', name: 'Frost', icon: 'frost' },
];

// Which weathers each season can draw from, weighted.
const SEASON_WEATHER = {
  Spring: [['clear', 6], ['rain', 4], ['frost', 1]],
  Summer: [['clear', 5], ['rain', 2], ['heat', 3]],
  Autumn: [['clear', 6], ['rain', 3], ['heat', 1]],
  Winter: [['clear', 4], ['rain', 2], ['frost', 4]],
};

function pickWeighted(rng, table) {
  const total = table.reduce((s, [, w]) => s + w, 0);
  let r = rng() * total;
  for (const [kind, w] of table) {
    r -= w;
    if (r <= 0) return kind;
  }
  return table[0][0];
}

// Roll the whole run of weathers up front: the forecast never lies.
export function rollSeasonWeather(rng, season) {
  const days = [];
  const table = SEASON_WEATHER[season] ?? SEASON_WEATHER.Spring;
  for (let i = 0; i < 12; i++) days.push(pickWeighted(rng, table));
  return days;
}

export function weatherFor(world, absoluteDay) {
  const seasonIndex = Math.floor((absoluteDay - 1) / 12) % SEASONS.length;
  const seasonName = SEASONS[seasonIndex];
  if (world.weatherBySeason[seasonName]) {
    const idx = (absoluteDay - 1) % 12;
    return world.weatherBySeason[seasonName][idx];
  }
  return 'clear';
}
