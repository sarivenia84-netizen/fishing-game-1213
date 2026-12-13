import { WIDTH, HEIGHT, SURFACE_Y, FLOOR_Y, ROD_TIP, ZONES, clamp, lerp } from './config.js';

function mixColor(a, b, t) {
  const parse = hex => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16));
  const ca = parse(a);
  const cb = parse(b);
  return `rgb(${ca.map((value, i) => Math.round(lerp(value, cb[i], t))).join(',')})`;
}

function skyColors(progress) {
  const daylight = Math.sin(progress * Math.PI);
  return {
    top: progress < 0.5 ? mixColor('#7887c9', '#36b8e7', progress * 2) : mixColor('#36b8e7', '#77649e', (progress - 0.5) * 2),
    bottom: progress < 0.5 ? mixColor('#ffd59c', '#d2f5ed', progress * 2) : mixColor('#d2f5ed', '#ffb384', (progress - 0.5) * 2),
    daylight,
  };
}

export function drawBay(ctx, time, dayProgress = 0.25, rodBend = 0) {
  const colors = skyColors(dayProgress);
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  sky.addColorStop(0, colors.top);
  sky.addColorStop(1, colors.bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, SURFACE_Y + 3);

  const sunX = lerp(465, 1190, dayProgress);
  const sunY = 205 - Math.sin(dayProgress * Math.PI) * 153;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 82);
  glow.addColorStop(0, '#fffbd9ee');
  glow.addColorStop(0.35, '#ffe68088');
  glow.addColorStop(1, '#ffe68000');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 85, sunY - 85, 170, 170);
  ctx.fillStyle = '#fff5a9';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffde7';
  ctx.beginPath();
  ctx.arc(sunX - 7, sunY - 8, 19, 0, Math.PI * 2);
  ctx.fill();

  drawClouds(ctx, time, colors.daylight);
  drawDistantShore(ctx, colors.daylight);

  const water = ctx.createLinearGradient(0, SURFACE_Y, 0, HEIGHT);
  water.addColorStop(0, '#24c8c1');
  water.addColorStop(0.3, '#148dbb');
  water.addColorStop(0.66, '#105482');
  water.addColorStop(1, '#082e55');
  ctx.fillStyle = water;
  ctx.fillRect(0, SURFACE_Y, WIDTH, HEIGHT - SURFACE_Y);

  // Transparent depth bands make the three fishing zones readable at a glance.
  ctx.fillStyle = '#78ffe20b';
  ctx.fillRect(0, ZONES[0].min, WIDTH, ZONES[0].max - ZONES[0].min);
  ctx.fillStyle = '#053b820d';
  ctx.fillRect(0, ZONES[1].min, WIDTH, ZONES[1].max - ZONES[1].min);
  ctx.fillStyle = '#111d5c20';
  ctx.fillRect(0, ZONES[2].min, WIDTH, ZONES[2].max - ZONES[2].min);
  drawGodrays(ctx, time, sunX, colors.daylight);
  drawUnderwaterLife(ctx, time);
  drawSeabed(ctx, time);
  drawDockAndFisher(ctx, rodBend);

  if (colors.daylight < 0.55) {
    ctx.fillStyle = `rgba(27,31,80,${(0.55 - colors.daylight) * 0.18})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
}

function drawClouds(ctx, time, daylight) {
  const clouds = [
    { x: 100, y: 73, scale: 1.05, speed: 4 },
    { x: 600, y: 114, scale: 0.72, speed: 7 },
    { x: 1020, y: 57, scale: 0.9, speed: 5 },
  ];
  ctx.save();
  ctx.fillStyle = `rgba(255,255,242,${0.63 + daylight * 0.22})`;
  for (const cloud of clouds) {
    const x = ((cloud.x + time * cloud.speed + 180) % 1580) - 150;
    const y = cloud.y;
    const s = cloud.scale;
    ctx.beginPath();
    ctx.ellipse(x, y, 65 * s, 19 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 35 * s, y + 3 * s, 40 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 35 * s, y + 4 * s, 46 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 10 * s, y - 15 * s, 32 * s, 25 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDistantShore(ctx, daylight) {
  ctx.save();
  ctx.globalAlpha = 0.32 + daylight * 0.15;
  ctx.fillStyle = '#398b83';
  ctx.beginPath();
  ctx.moveTo(0, 239);
  ctx.quadraticCurveTo(90, 161, 196, 235);
  ctx.quadraticCurveTo(275, 190, 380, 246);
  ctx.lineTo(380, SURFACE_Y);
  ctx.lineTo(0, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#397b83';
  ctx.beginPath();
  ctx.moveTo(935, 250);
  ctx.quadraticCurveTo(1050, 186, 1145, 242);
  ctx.quadraticCurveTo(1225, 217, 1280, 239);
  ctx.lineTo(1280, SURFACE_Y);
  ctx.lineTo(935, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGodrays(ctx, time, sunX, daylight) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let ray = 0; ray < 7; ray++) {
    const originX = clamp(sunX - 330 + ray * 105, 280, 1270);
    const sway = Math.sin(time * 0.28 + ray * 1.7) * 34;
    const gradient = ctx.createLinearGradient(0, SURFACE_Y, 0, FLOOR_Y);
    gradient.addColorStop(0, `rgba(190,255,224,${0.07 + daylight * 0.045})`);
    gradient.addColorStop(1, 'rgba(110,220,220,0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(originX, SURFACE_Y);
    ctx.lineTo(originX + 26, SURFACE_Y);
    ctx.lineTo(originX + 135 + sway, FLOOR_Y);
    ctx.lineTo(originX + 30 + sway, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawUnderwaterLife(ctx, time) {
  ctx.save();
  for (let i = 0; i < 44; i++) {
    const x = (i * 193.7 + 71) % WIDTH;
    const y = SURFACE_Y + 25 + ((i * 83.3) % (HEIGHT - SURFACE_Y - 55));
    const drift = Math.sin(time * 0.7 + i) * 5;
    ctx.globalAlpha = 0.12 + (i % 4) * 0.035;
    ctx.fillStyle = i % 3 === 0 ? '#e5ffce' : '#a6f8f2';
    ctx.beginPath();
    ctx.arc(x + drift, y, 1 + (i % 3) * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 13; i++) {
    const x = 354 + i * 73;
    const height = 28 + (i * 31 % 58);
    const sway = Math.sin(time * 1.1 + i * 0.8) * 9;
    ctx.strokeStyle = i % 2 ? '#147f72' : '#176c69';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 4);
    ctx.quadraticCurveTo(x - sway, FLOOR_Y - height * 0.5, x + sway, FLOOR_Y - height);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 2, FLOOR_Y - height * 0.35);
    ctx.quadraticCurveTo(x - 18, FLOOR_Y - height * 0.55, x - 17 + sway, FLOOR_Y - height * 0.72);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSeabed(ctx, time) {
  const sand = ctx.createLinearGradient(0, FLOOR_Y - 8, 0, HEIGHT);
  sand.addColorStop(0, '#b8aa72');
  sand.addColorStop(1, '#776d58');
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 4);
  for (let x = 0; x <= WIDTH; x += 80) ctx.lineTo(x, FLOOR_Y + Math.sin(x * 0.035) * 6);
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 11; i++) {
    const x = 340 + (i * 127) % 930;
    const y = FLOOR_Y + 6 + (i % 3) * 5;
    ctx.fillStyle = i % 2 ? '#59666a' : '#6c7773';
    ctx.beginPath();
    ctx.ellipse(x, y, 17 + i % 4 * 5, 7 + i % 3 * 3, -0.15, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // A tiny original starfish rewards a look into the deepest corner.
  ctx.save();
  ctx.translate(1165, 700 + Math.sin(time) * 0.5);
  ctx.fillStyle = '#e88b67';
  ctx.beginPath();
  for (let point = 0; point < 10; point++) {
    const radius = point % 2 ? 5 : 14;
    const angle = -Math.PI / 2 + point * Math.PI / 5;
    ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDockAndFisher(ctx, rodBend) {
  ctx.save();
  ctx.fillStyle = '#513f3c';
  ctx.fillRect(42, 247, 22, 119);
  ctx.fillRect(256, 247, 22, 105);
  ctx.fillStyle = '#34515a';
  ctx.fillRect(47, 267, 7, 96);
  ctx.fillRect(261, 267, 7, 82);
  ctx.fillStyle = '#9a653f';
  ctx.fillRect(0, 226, 307, 35);
  ctx.fillStyle = '#d39252';
  ctx.fillRect(0, 226, 307, 9);
  ctx.strokeStyle = '#71472f';
  ctx.lineWidth = 3;
  for (let plank = 18; plank < 307; plank += 42) {
    ctx.beginPath();
    ctx.moveTo(plank, 228);
    ctx.lineTo(plank - 5, 259);
    ctx.stroke();
  }
  ctx.fillStyle = '#f0bd68';
  for (let nail = 20; nail < 300; nail += 42) {
    ctx.beginPath();
    ctx.arc(nail, 235, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Boots, body, head, hat, and arm form one crisp fisher silhouette.
  ctx.strokeStyle = '#17374a';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(198, 199);
  ctx.lineTo(192, 227);
  ctx.moveTo(213, 199);
  ctx.lineTo(223, 227);
  ctx.stroke();
  ctx.fillStyle = '#17374a';
  ctx.beginPath();
  ctx.roundRect(183, 165, 44, 48, 15);
  ctx.fill();
  ctx.fillStyle = '#9b6049';
  ctx.beginPath();
  ctx.arc(205, 153, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffcf58';
  ctx.beginPath();
  ctx.ellipse(205, 141, 29, 7, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(188, 125, 35, 19, 8);
  ctx.fill();
  ctx.fillStyle = '#ed9f43';
  ctx.fillRect(188, 137, 35, 5);
  ctx.strokeStyle = '#9b6049';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(215, 177);
  ctx.lineTo(238, 187);
  ctx.stroke();
  ctx.strokeStyle = '#17374a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(222, 187);
  ctx.quadraticCurveTo(272, 143 + rodBend * 17, ROD_TIP.x, ROD_TIP.y + rodBend * 7);
  ctx.stroke();
  ctx.strokeStyle = '#d19a52';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(223, 185);
  ctx.quadraticCurveTo(273, 143 + rodBend * 17, ROD_TIP.x, ROD_TIP.y + rodBend * 7);
  ctx.stroke();
  ctx.restore();
}

export function drawSurface(ctx, time) {
  ctx.save();
  for (let band = 0; band < 3; band++) {
    ctx.beginPath();
    for (let x = 0; x <= WIDTH; x += 12) {
      const y = SURFACE_Y + band * 5 + Math.sin(x * 0.027 + time * (1.8 - band * 0.3) + band) * (2.4 - band * 0.5);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = band === 0 ? '#e2fff2bb' : band === 1 ? '#74efe19a' : '#0a81986b';
    ctx.lineWidth = band === 0 ? 3 : 2;
    ctx.stroke();
  }
  ctx.fillStyle = '#f1fff0aa';
  for (let glint = 0; glint < 19; glint++) {
    const x = (glint * 149 + 45) % WIDTH;
    const width = 7 + (glint % 4) * 4;
    const alpha = 0.25 + Math.sin(time * 2 + glint) * 0.2;
    ctx.globalAlpha = Math.max(0.05, alpha);
    ctx.fillRect(x, SURFACE_Y - 5 - glint % 3 * 3, width, 2);
  }
  ctx.restore();
}

export class Effects {
  constructor() {
    this.particles = [];
  }

  splash(x, y, color = '#d9fff4') {
    for (let i = 0; i < 22; i++) {
      const angle = -Math.PI + Math.random() * Math.PI;
      const speed = 70 + Math.random() * 190;
      this.particles.push({ type: 'drop', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 85, life: 0.55 + Math.random() * 0.45, maxLife: 1, size: 2 + Math.random() * 4, color });
    }
    this.particles.push({ type: 'ring', x, y, life: 0.8, maxLife: 0.8, size: 8, color });
  }

  snap(x, y) {
    for (let i = 0; i < 12; i++) {
      this.particles.push({ type: 'drop', x, y, vx: (Math.random() - 0.5) * 150, vy: (Math.random() - 0.5) * 150, life: 0.6, maxLife: 0.6, size: 2 + Math.random() * 3, color: '#ff8b76' });
    }
  }

  coin(x, y, value) {
    this.particles.push({ type: 'text', x, y: y - 20, vx: 0, vy: -38, life: 1.65, maxLife: 1.65, text: `+${value} COINS`, color: '#ffdc62', size: 24 });
  }

  update(dt) {
    for (const particle of this.particles) {
      particle.life -= dt;
      particle.x += (particle.vx || 0) * dt;
      particle.y += (particle.vy || 0) * dt;
      if (particle.type === 'drop') particle.vy += 410 * dt;
      if (particle.type === 'ring') particle.size += 54 * dt;
    }
    this.particles = this.particles.filter(particle => particle.life > 0);
  }

  draw(ctx) {
    ctx.save();
    for (const particle of this.particles) {
      ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.fillStyle = particle.color;
      ctx.strokeStyle = particle.color;
      if (particle.type === 'drop') {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (particle.type === 'ring') {
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(particle.x, particle.y + 2, particle.size * 1.7, particle.size * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.font = `900 ${particle.size}px "Trebuchet MS", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#09334c';
        ctx.strokeText(particle.text, particle.x, particle.y);
        ctx.fillText(particle.text, particle.x, particle.y);
      }
    }
    ctx.restore();
  }
}
