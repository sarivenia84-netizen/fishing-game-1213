export const WIDTH = 1280;
export const HEIGHT = 720;
export const SURFACE_Y = 266;
export const FLOOR_Y = 688;
export const DAY_LENGTH = 90;
export const ROD_TIP = Object.freeze({ x: 316, y: 154 });

export const ZONES = Object.freeze([
  { id: 'A', name: 'Sunlit Shallows', short: 'SHALLOWS', min: 292, max: 408, color: '#36d9c4' },
  { id: 'B', name: 'Bluewater Midway', short: 'MIDWATER', min: 408, max: 548, color: '#168fc4' },
  { id: 'C', name: 'Twilight Deep', short: 'DEEP', min: 548, max: 676, color: '#175082' },
]);

export const RARITIES = Object.freeze([
  { name: 'Common', color: '#eaf7dc' },
  { name: 'Uncommon', color: '#7cf29c' },
  { name: 'Rare', color: '#70c9ff' },
  { name: 'Epic', color: '#d89aff' },
  { name: 'Legendary', color: '#ffd45e' },
]);

// Each price buys the next of five tiers. Tier zero is the trusty starter gear.
export const UPGRADE_TRACKS = Object.freeze([
  {
    id: 'rod', name: 'Rod Reach', icon: '↗', color: '#ffbd4a',
    prices: [45, 95, 175, 290, 440],
    tagline: 'Cast farther into the bay',
    effect: level => `Cast power +${level * 12}%`,
  },
  {
    id: 'reel', name: 'Reel Speed', icon: '↻', color: '#5de4dc',
    prices: [50, 110, 195, 320, 480],
    tagline: 'Bring fish home faster',
    effect: level => `Reel speed +${level * 16}%`,
  },
  {
    id: 'lure', name: 'Lure Rarity', icon: '✦', color: '#d99aff',
    prices: [60, 125, 220, 355, 525],
    tagline: 'Attract rarer, quicker bites',
    effect: level => `${RARITIES[level].name} lure · faster matching bites`,
  },
  {
    id: 'line', name: 'Line Strength', icon: '≈', color: '#ff7c79',
    prices: [55, 115, 205, 335, 500],
    tagline: 'Keep tension out of the red',
    effect: level => `Tension rise -${level * 12}%`,
  },
]);

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const lerp = (a, b, t) => a + (b - a) * t;
export const zoneAt = y => ZONES.find(zone => y >= zone.min && y < zone.max) || (y < ZONES[0].min ? ZONES[0] : ZONES[2]);
