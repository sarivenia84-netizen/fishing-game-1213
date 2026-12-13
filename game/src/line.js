import { ROD_TIP, SURFACE_Y, FLOOR_Y, RARITIES, clamp } from './config.js';

const castVelocity = (aim, power, rodLevel) => {
  const dx = Math.max(150, aim.x - ROD_TIP.x);
  const angle = clamp(Math.atan2(aim.y - ROD_TIP.y, dx), -1.12, 0.3);
  const speed = 450 + power * 390;
  return {
    vx: Math.cos(angle) * speed * (1 + rodLevel * 0.12),
    vy: clamp(Math.sin(angle) * speed - 285, -590, -165),
  };
};

export class FishingLine {
  constructor() {
    this.aim = { x: 890, y: 310 };
    this.reset();
  }

  reset() {
    this.state = 'idle';
    this.hook = { x: ROD_TIP.x, y: ROD_TIP.y, vx: 0, vy: 0 };
    this.charge = 0;
    this.biteClock = 0;
    this.biteRemaining = 0;
    this.biteTarget = null;
    this.hookedFish = null;
    this.lureLevel = 0;
    this.elapsed = 0;
  }

  setAim(x, y) {
    this.aim.x = clamp(x, ROD_TIP.x + 80, 1240);
    this.aim.y = clamp(y, 35, 650);
  }

  startCharge() {
    if (this.state !== 'idle') return false;
    this.state = 'charging';
    this.charge = 0.04;
    return true;
  }

  releaseCast(rodLevel = 0) {
    if (this.state !== 'charging') return false;
    const power = clamp(this.charge, 0.18, 1);
    const velocity = castVelocity(this.aim, power, rodLevel);
    this.hook = { x: ROD_TIP.x, y: ROD_TIP.y, ...velocity };
    this.state = 'cast';
    this.charge = power;
    return true;
  }

  update(dt, reelHeld, fishes, lureLevel) {
    const events = [];
    this.elapsed += dt;
    this.lureLevel = lureLevel;
    if (this.state === 'charging') {
      this.charge = Math.min(1, this.charge + dt / 1.05);
    } else if (this.state === 'cast') {
      this.hook.vy += 790 * dt;
      this.hook.x += this.hook.vx * dt;
      this.hook.y += this.hook.vy * dt;
      if (this.hook.x > 1235) {
        this.hook.x = 1235;
        this.hook.vx *= -0.15;
      }
      if (this.hook.y >= SURFACE_Y + 5 && this.hook.vy > 0) {
        this.hook.y = SURFACE_Y + 10;
        this.hook.vx = 0;
        this.hook.vy = 0;
        this.state = 'waiting';
        events.push({ type: 'splash', x: this.hook.x, y: SURFACE_Y });
      }
    } else if (this.state === 'waiting') {
      if (reelHeld) {
        this.hook.y -= 102 * dt;
        this.hook.x = Math.max(334, this.hook.x - 17 * dt);
      } else {
        this.hook.y = Math.min(FLOOR_Y - 17, this.hook.y + 35 * dt);
        this.hook.x += Math.sin(this.elapsed * 1.7) * 2.2 * dt;
      }
      if (this.hook.y <= SURFACE_Y + 9) {
        this.reset();
        events.push({ type: 'reeled-in' });
        return events;
      }
      this.updateBite(dt, fishes, lureLevel, events);
    } else if (this.state === 'bite') {
      this.biteRemaining -= dt;
      if (this.biteRemaining <= 0) {
        if (this.hookedFish) this.hookedFish.cooldown = 3.2;
        this.hookedFish = null;
        this.biteTarget = null;
        this.state = 'waiting';
        events.push({ type: 'miss' });
      }
    }
    return events;
  }

  updateBite(dt, fishes, lureLevel, events) {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const fish of fishes) {
      if (fish.cooldown > 0 || fish.interest < 0.12) continue;
      const distance = Math.hypot(fish.x - this.hook.x, fish.y - this.hook.y);
      if (distance < 29 + fish.size * 0.38 && distance < nearestDistance) {
        nearest = fish;
        nearestDistance = distance;
      }
    }
    if (!nearest) {
      this.biteTarget = null;
      this.biteClock = 0;
      return;
    }
    if (nearest !== this.biteTarget) {
      this.biteTarget = nearest;
      const matchBoost = nearest.species.rarity === lureLevel ? 0.72 : 0;
      this.biteClock = (0.65 + Math.random() * 1.15) / (1 + lureLevel * 0.08 + matchBoost);
    } else {
      this.biteClock -= dt;
    }
    if (this.biteClock <= 0) {
      this.state = 'bite';
      this.hookedFish = nearest;
      this.biteRemaining = 1.2;
      this.biteTarget = null;
      events.push({ type: 'bite', fish: nearest });
    }
  }

  strike() {
    if (this.state !== 'bite' || !this.hookedFish) return null;
    const fish = this.hookedFish;
    this.state = 'fight';
    this.biteRemaining = 0;
    return fish;
  }

  setFightPosition(x, y) {
    this.hook.x = x;
    this.hook.y = y;
  }

  draw(ctx) {
    if (this.state === 'idle') return;
    if (this.state === 'charging') {
      this.drawCastGuide(ctx);
      return;
    }
    const direct = this.state === 'cast' || this.state === 'fight' || this.state === 'catch';
    ctx.save();
    ctx.strokeStyle = '#f5f2ce';
    ctx.lineWidth = 1.7;
    ctx.shadowColor = '#08334d';
    ctx.shadowBlur = 2;
    ctx.beginPath();
    ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
    if (direct) {
      ctx.quadraticCurveTo((ROD_TIP.x + this.hook.x) / 2, Math.min(ROD_TIP.y, this.hook.y) - 24, this.hook.x, this.hook.y);
    } else {
      const dip = this.state === 'bite' ? 11 + Math.sin(this.elapsed * 24) * 4 : 0;
      const bobberY = SURFACE_Y + dip;
      ctx.quadraticCurveTo((ROD_TIP.x + this.hook.x) / 2, ROD_TIP.y - 36, this.hook.x, bobberY);
      ctx.lineTo(this.hook.x, this.hook.y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    if (!direct) this.drawBobber(ctx);
    this.drawHook(ctx);
    ctx.restore();
  }

  drawBobber(ctx) {
    const dip = this.state === 'bite' ? 11 + Math.sin(this.elapsed * 24) * 4 : Math.sin(this.elapsed * 3) * 1.5;
    const y = SURFACE_Y + dip;
    ctx.strokeStyle = '#d7fbff';
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(this.hook.x, SURFACE_Y + 3, 18 + Math.sin(this.elapsed * 4) * 3, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff8dc';
    ctx.strokeStyle = '#113e55';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(this.hook.x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f25555';
    ctx.beginPath();
    ctx.arc(this.hook.x, y, 7, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.hook.x - 2, y - 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHook(ctx) {
    const { x, y } = this.hook;
    ctx.strokeStyle = '#e7f0e9';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y - 5);
    ctx.lineTo(x, y + 8);
    ctx.quadraticCurveTo(x + 1, y + 16, x + 8, y + 11);
    ctx.lineTo(x + 9, y + 7);
    ctx.stroke();
    ctx.fillStyle = RARITIES[this.lureLevel].color;
    ctx.shadowColor = RARITIES[this.lureLevel].color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(x - 1, y + 2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  drawCastGuide(ctx) {
    const velocity = castVelocity(this.aim, clamp(this.charge, 0.18, 1), this.previewRodLevel || 0);
    let x = ROD_TIP.x;
    let y = ROD_TIP.y;
    let vx = velocity.vx;
    let vy = velocity.vy;
    ctx.save();
    ctx.fillStyle = '#fff3a6';
    ctx.strokeStyle = '#fff3a6';
    ctx.globalAlpha = 0.85;
    for (let step = 0; step < 34; step++) {
      const dt = 0.065;
      vy += 790 * dt;
      x += vx * dt;
      y += vy * dt;
      if (step % 2 === 0) {
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (y >= SURFACE_Y || x > 1240) break;
    }
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(Math.min(x, 1235), SURFACE_Y + 3, 22, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
