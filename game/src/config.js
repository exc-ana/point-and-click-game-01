// config.js — constants for "Pip and the Midnight Bell".
// One job: every number and name the rest of the game shares.

const GAME_TITLE = 'Pip and the Midnight Bell';
const GAME_SUBTITLE = 'A tiny point-and-click adventure';
const CANVAS_W = 1280;
const CANVAS_H = 720;
const FLOOR_Y = 528; // where Pip's feet stand in every room
const SCENE_H = 600; // scene area height; bottom bar below it
const BAR_Y = 600;
const BAR_H = 120;
const WORLD_SEED = 20261207; // fixed seed: every run paints the same world
const WALK_SPEED = 420; // px per second, fast so play stays snappy
const ROOM_ORDER = ['workshop', 'square', 'stairs', 'chamber'];

const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', color: '#c98a2e', blurb: 'A brass oil can, still half full.' },
  gear: { id: 'gear', name: 'Brass Gear', color: '#d8b25a', blurb: 'A toothed brass gear, warm from the forge.' },
  fish: { id: 'fish', name: 'Dried Fish', color: '#e07840', blurb: 'A salty dried fish. Somebody will want this.' },
  key: { id: 'key', name: 'Winding Key', color: '#f2d06b', blurb: 'The Great Bell winding key. It hums faintly.' },
};

const SECRETS = {
  mouse: 'The workshop mouse',
  portrait: 'Master Tock winks',
  coin: 'The lucky fountain coin',
  stars: 'The Stargazer secret',
};

const PALETTE = {
  duskSkyTop: '#2b2350',
  duskSkyMid: '#6b4a7d',
  duskSkyLow: '#d98a5f',
  nightSkyTop: '#141233',
  nightSkyLow: '#3a2a63',
  woodDark: '#5a3d24',
  wood: '#7a5230',
  woodLight: '#9c6f42',
  stone: '#8d8578',
  stoneDark: '#5f584d',
  brass: '#d8b25a',
  cream: '#f6e8c8',
  ink: '#241a12',
};
