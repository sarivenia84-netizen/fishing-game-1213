import { ZONES, RARITIES, clamp } from './config.js';

export const SPECIES = Object.freeze([
  { id: 'sunfin', name: 'Sunfin', color: '#ffd84d', accent: '#f58b35', size: 27, zone: 'A', rarity: 0, value: 9, weight: [0.2, 1.1], speed: 34, shape: 'round', pattern: 'stripes', difficulty: 0.78 },
  { id: 'bluegill', name: 'Blueback Gill', color: '#60cde0', accent: '#286b9a', size: 31, zone: 'A', rarity: 0, value: 11, weight: [0.3, 1.8], speed: 29, shape: 'round', pattern: 'spots', difficulty: 0.84 },
  { id: 'sprat', name: 'Silver Sprat', color: '#e8f4e9', accent: '#75a9bd', size: 24, zone: 'A', rarity: 0, value: 8, weight: [0.1, 0.7], speed: 47, shape: 'long', pattern: 'shine', difficulty: 0.72 },
  { id: 'coralperch', name: 'Coral Perch', color: '#ff8066', accent: '#a93663', size: 34, zone: 'A', rarity: 1, value: 18, weight: [0.5, 2.4], speed: 31, shape: 'round', pattern: 'stripes', difficulty: 0.92 },
  { id: 'paintedbass', name: 'Painted Bass', color: '#8bd45e', accent: '#276d59', size: 42, zone: 'A', rarity: 1, value: 23, weight: [0.8, 3.8], speed: 27, shape: 'long', pattern: 'spots', difficulty: 1.0 },
  { id: 'mackerel', name: 'Emerald Mackerel', color: '#45d5a1', accent: '#087f83', size: 38, zone: 'B', rarity: 1, value: 26, weight: [0.8, 4.1], speed: 46, shape: 'long', pattern: 'stripes', difficulty: 0.96 },
  { id: 'snapper', name: 'Ruby Snapper', color: '#f25573', accent: '#8c275b', size: 43, zone: 'B', rarity: 2, value: 39, weight: [1.5, 6.2], speed: 30, shape: 'round', pattern: 'spots', difficulty: 1.08 },
  { id: 'glassfish', name: 'Moonlit Glassfish', color: '#b6edff', accent: '#788ee8', size: 30, zone: 'B', rarity: 2, value: 35, weight: [0.3, 1.8], speed: 38, shape: 'round', pattern: 'shine', difficulty: 1.0 },
  { id: 'eel', name: 'Silver Eel', color: '#a6bdd6', accent: '#53627e', size: 57, zone: 'B', rarity: 2, value: 47, weight: [1.0, 5.4], speed: 35, shape: 'eel', pattern: 'shine', difficulty: 1.12 },
  { id: 'barracuda', name: 'Copper Barracuda', color: '#e5a05c', accent: '#6f493e', size: 63, zone: 'B', rarity: 3, value: 76, weight: [3.0, 11.0], speed: 48, shape: 'long', pattern: 'stripes', difficulty: 1.22 },
  { id: 'koi', name: 'Golden Koi', color: '#ffca55', accent: '#f16842', size: 45, zone: 'B', rarity: 3, value: 69, weight: [2.0, 8.5], speed: 27, shape: 'round', pattern: 'spots', difficulty: 1.18 },
  { id: 'grouper', name: 'Violet Grouper', color: '#a678d5', accent: '#513d86', size: 54, zone: 'C', rarity: 2, value: 61, weight: [4.0, 14.0], speed: 23, shape: 'round', pattern: 'spots', difficulty: 1.17 },
  { id: 'lantern', name: 'Lanternfish', color: '#64ecdf', accent: '#a9ff79', size: 36, zone: 'C', rarity: 3, value: 91, weight: [0.8, 4.0], speed: 33, shape: 'round', pattern: 'glow', difficulty: 1.22 },
  { id: 'tuna', name: 'Sapphire Tuna', color: '#398de1', accent: '#163b91', size: 68, zone: 'C', rarity: 3, value: 128, weight: [6.0, 22.0], speed: 46, shape: 'tuna', pattern: 'shine', difficulty: 1.34 },
  { id: 'marlin', name: 'Firefin Marlin', color: '#ff714f', accent: '#ffcf55', size: 81, zone: 'C', rarity: 4, value: 188, weight: [10.0, 38.0], speed: 51, shape: 'marlin', pattern: 'stripes', difficulty: 1.48 },
  { id: 'ray', name: 'Abyss Ray', color: '#6657b8', accent: '#68e4e0', size: 85, zone: 'C', rarity: 4, value: 255, weight: [12.0, 45.0], speed: 25, shape: 'ray', pattern: 'glow', difficulty: 1.55 },
]);

const randomBetween = (min, max) => min + Math.random() * (max - min);

export function pickSpecies(zoneId, lureLevel = 0) {
  const candidates = SPECIES.filter(species => species.zone === zoneId);
  const baseWeights = [5, 3.2, 1.65, 0.72, 0.26];
  const weighted = candidates.map(species => {
    const rarityBoost = 1 + lureLevel * species.rarity * 0.18;
    const matchingLure = species.rarity === lureLevel ? 2.25 : 1;
    return { species, weight: baseWeights[species.rarity] * rarityBoost * matchingLure };
  });
  let roll = Math.random() * weighted.reduce((sum, item) => sum + item.weight, 0);
  for (const item of weighted) {
    roll -= item.weight;
    if (roll <= 0) return item.species;
  }
  return weighted[weighted.length - 1].species;
}

export function createFish(species, lureLevel = 0, x = null) {
  const zone = ZONES.find(item => item.id === species.zone);
  const weightRatio = Math.pow(Math.random(), 0.85);
  const weight = species.weight[0] + (species.weight[1] - species.weight[0]) * weightRatio;
  const direction = Math.random() < 0.5 ? -1 : 1;
  return {
    species,
    x: x ?? randomBetween(360, 1230),
    y: randomBetween(zone.min + 18, zone.max - 16),
    dir: direction,
    vx: direction * species.speed * randomBetween(0.82, 1.15),
    phase: Math.random() * Math.PI * 2,
    size: species.size * (0.87 + weightRatio * 0.25),
    weight,
    coins: Math.max(1, Math.round(species.value * (0.72 + weightRatio * 0.56))),
    interest: 0,
    cooldown: 0,
  };
}

export class FishSystem {
  constructor() {
    this.fishes = [];
    this.lureLevel = 0;
    this.respawnClock = 0;
  }

  reset(lureLevel = 0) {
    this.lureLevel = lureLevel;
    this.fishes = [];
    for (const [zone, count] of [['A', 6], ['B', 7], ['C', 5]]) {
      for (let i = 0; i < count; i++) this.fishes.push(createFish(pickSpecies(zone, lureLevel), lureLevel));
    }
  }

  remove(fish) {
    const index = this.fishes.indexOf(fish);
    if (index >= 0) this.fishes.splice(index, 1);
  }

  update(dt, hook, hookActive) {
    for (const fish of this.fishes) {
      fish.phase += dt * (1.8 + fish.species.speed * 0.012);
      fish.cooldown = Math.max(0, fish.cooldown - dt);
      const dx = hookActive ? hook.x - fish.x : 0;
      const dy = hookActive ? hook.y - fish.y : 0;
      const distance = Math.hypot(dx, dy);
      const attracted = hookActive && fish.cooldown <= 0 && distance < 225;
      fish.x += fish.vx * dt * (attracted ? 0.32 : 1);
      fish.y += Math.sin(fish.phase) * 5 * dt;
      if (attracted && distance > 1) {
        fish.dir = dx >= 0 ? 1 : -1;
        const curiosity = 23 + fish.interest * 13;
        fish.x += dx / distance * curiosity * dt;
        fish.y += dy / distance * curiosity * dt;
        fish.interest = Math.min(3, fish.interest + dt);
      } else {
        fish.interest = Math.max(0, fish.interest - dt * 0.7);
      }
      const zone = ZONES.find(item => item.id === fish.species.zone);
      fish.y = clamp(fish.y, zone.min + 12, zone.max - 12);
      if (fish.x < 342) { fish.x = 342; fish.vx = Math.abs(fish.vx); fish.dir = 1; }
      if (fish.x > 1252) { fish.x = 1252; fish.vx = -Math.abs(fish.vx); fish.dir = -1; }
      if (!attracted) fish.dir = fish.vx >= 0 ? 1 : -1;
    }
    this.respawnClock += dt;
    if (this.respawnClock > 2.4 && this.fishes.length < 18) {
      this.respawnClock = 0;
      const zone = ['A', 'B', 'C'][Math.floor(Math.random() * 3)];
      this.fishes.push(createFish(pickSpecies(zone, this.lureLevel), this.lureLevel, Math.random() < 0.5 ? 350 : 1245));
    }
  }

  draw(ctx) {
    const sorted = [...this.fishes].sort((a, b) => a.size - b.size);
    for (const fish of sorted) drawFish(ctx, fish);
  }
}

function bodyPath(ctx, size, shape) {
  ctx.beginPath();
  if (shape === 'ray') {
    ctx.moveTo(size * 0.48, 0);
    ctx.quadraticCurveTo(size * 0.08, -size * 0.47, -size * 0.4, -size * 0.27);
    ctx.quadraticCurveTo(-size * 0.25, 0, -size * 0.4, size * 0.27);
    ctx.quadraticCurveTo(size * 0.08, size * 0.47, size * 0.48, 0);
  } else {
    const length = shape === 'eel' ? 0.59 : shape === 'long' || shape === 'marlin' ? 0.53 : 0.48;
    const height = shape === 'eel' ? 0.13 : shape === 'long' || shape === 'marlin' ? 0.19 : shape === 'tuna' ? 0.22 : 0.27;
    ctx.ellipse(0, 0, size * length, size * height, 0, 0, Math.PI * 2);
  }
}

export function drawFish(ctx, fish, x = fish.x, y = fish.y, rotation = 0, scale = 1) {
  const { species } = fish;
  const size = fish.size || species.size;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(fish.dir * scale, scale);
  ctx.lineJoin = 'round';
  if (species.rarity >= 3) {
    ctx.shadowColor = species.pattern === 'glow' ? species.accent : species.color;
    ctx.shadowBlur = species.rarity === 4 ? 18 : 10;
  }

  // Tail and fins sit behind a dark, readable body outline.
  ctx.fillStyle = species.accent;
  ctx.strokeStyle = '#123a52';
  ctx.lineWidth = Math.max(1.5, size * 0.035);
  if (species.shape === 'ray') {
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, 0);
    ctx.quadraticCurveTo(-size * 0.75, size * 0.06, -size * 0.92, size * 0.25);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-size * 0.4, 0);
    ctx.lineTo(-size * 0.68, -size * 0.25);
    ctx.lineTo(-size * 0.62, size * 0.27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (species.shape !== 'eel' && species.shape !== 'ray') {
    ctx.beginPath();
    ctx.moveTo(-size * 0.12, -size * 0.16);
    ctx.lineTo(-size * 0.02, -size * 0.37);
    ctx.lineTo(size * 0.18, -size * 0.17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  if (species.shape === 'marlin') {
    ctx.beginPath();
    ctx.moveTo(size * 0.43, -size * 0.02);
    ctx.lineTo(size * 0.86, -size * 0.07);
    ctx.lineTo(size * 0.44, size * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  bodyPath(ctx, size, species.shape);
  ctx.fillStyle = species.color;
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.save();
  bodyPath(ctx, size, species.shape);
  ctx.clip();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(size * 0.04, size * 0.11, size * 0.43, size * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.72;
  ctx.strokeStyle = species.accent;
  ctx.fillStyle = species.accent;
  if (species.pattern === 'stripes') {
    ctx.lineWidth = size * 0.07;
    for (let stripe = -2; stripe <= 1; stripe++) {
      const sx = stripe * size * 0.15;
      ctx.beginPath();
      ctx.moveTo(sx, -size * 0.25);
      ctx.lineTo(sx + size * 0.08, size * 0.25);
      ctx.stroke();
    }
  } else if (species.pattern === 'spots') {
    for (const [px, py, radius] of [[-0.22, -0.07, 0.055], [-0.04, 0.08, 0.045], [0.14, -0.09, 0.05], [-0.3, 0.11, 0.035]]) {
      ctx.beginPath();
      ctx.arc(size * px, size * py, size * radius, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'shine') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = size * 0.045;
    ctx.beginPath();
    ctx.moveTo(-size * 0.32, -size * 0.08);
    ctx.quadraticCurveTo(0, -size * 0.2, size * 0.31, -size * 0.07);
    ctx.stroke();
  } else if (species.pattern === 'glow') {
    ctx.shadowColor = species.accent;
    ctx.shadowBlur = 8;
    for (let dot = 0; dot < 4; dot++) {
      ctx.beginPath();
      ctx.arc(-size * 0.25 + dot * size * 0.15, size * 0.07, size * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  const eyeX = species.shape === 'ray' ? size * 0.24 : size * 0.3;
  const eyeY = species.shape === 'ray' ? -size * 0.055 : -size * 0.065;
  ctx.fillStyle = '#fffde8';
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, Math.max(2.6, size * 0.055), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#092b40';
  ctx.beginPath();
  ctx.arc(eyeX + size * 0.016, eyeY, Math.max(1.3, size * 0.028), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function rarityName(fish) {
  return RARITIES[fish.species.rarity].name;
}
