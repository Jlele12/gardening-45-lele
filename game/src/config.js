// config.js — the game's fixed numbers and palette, gathered in one place so
// the rules, the renderer and the interface all read the same constants.

export const WIDTH = 1280;
export const HEIGHT = 720;

// The garden plot: 5 columns by 3 rows of raised beds.
export const COLS = 5;
export const ROWS = 3;
export const BED_W = 168;
export const BED_H = 138;
export const GARDEN_X = 54;
export const GARDEN_Y = 148;
export const GAP_X = 12;
export const GAP_Y = 12;

// The right-hand panel that holds the calendar, purse, sack and market.
export const PANEL_X = 944;
export const PANEL_W = 300;

export const DAYS_PER_SEASON = 12;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_DAYS = DAYS_PER_SEASON;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length;

// Watering can: six pours, refilled free at the well.
export const CAN_CAPACITY = 6;
// A full scoop of compost brings a bed back to this fertility.
export const SOIL_MAX = 3;
// The sprinkler costs this much and waters the middle row every dawn.
export const SPRINKLER_PRICE = 45;
export const COMPOST_PRICE = 6;

export const PALETTE = {
  sky: '#f2e6c9',
  skyLow: '#e8d3a8',
  grass: '#7fae5a',
  grassDark: '#5d8b40',
  soil: '#6b4a33',
  soilWet: '#5e4030',
  soilDry: '#8a6547',
  wood: '#b98a55',
  woodDark: '#8a5f38',
  ink: '#2e2418',
  inkSoft: '#5a4a35',
  cream: '#fbf3dd',
  leaf: '#4f8a3d',
  leafLight: '#78b25a',
  gold: '#e8b53f',
  water: '#69b7d8',
  waterDark: '#3f8fb3',
  rose: '#d1798a',
  plum: '#7c5c8a',
};

export const FONT = '"Iowan Old Style", "Palatino Linotype", Georgia, serif';
