import { SURFACE_Y, RARITIES, clamp, lerp } from './config.js';
import { drawFish } from './fish.js';

export class Fight {
  constructor(fish, hook, upgrades) {
    this.fish = fish;
    this.startX = hook.x;
    this.startY = hook.y;
    this.x = hook.x;
    this.y = hook.y;
    this.upgrades = upgrades;
    this.progress = 0;
    this.tension = 0.27;
    this.redline = 0.76;
    this.redTime = 0;
    this.time = 0;
    this.pull = 0;
    this.phase = Math.random() * Math.PI * 2;
    this.status = 'active';
    this.reelClicked = false;
    this.clickClock = 0;
  }

  update(dt, held) {
    if (this.status !== 'active') return null;
    this.time += dt;
    this.reelClicked = false;
    const { species } = this.fish;
    const weightRatio = (this.fish.weight - species.weight[0]) / (species.weight[1] - species.weight[0]);
    const surge = Math.max(0, Math.sin(this.time * (2.1 + species.rarity * 0.18) + this.phase));
    this.pull = 0.18 + species.rarity * 0.065 + this.progress * 0.34 + surge * 0.34;
    this.redline = clamp(0.76 + Math.sin(this.time * 1.3 + this.phase) * 0.085 + Math.sin(this.time * 2.75) * 0.03, 0.63, 0.88);

    if (held) {
      const strength = 1 + this.upgrades.line * 0.12;
      this.tension += dt * (0.16 + this.pull * 0.23) / strength;
      const weightPenalty = 0.88 + weightRatio * 0.22;
      const reelRate = 0.112 * (1 + this.upgrades.reel * 0.16);
      this.progress += dt * reelRate / (species.difficulty * weightPenalty);
      this.clickClock -= dt;
      if (this.clickClock <= 0) {
        this.reelClicked = true;
        this.clickClock = 0.105;
      }
    } else {
      this.tension -= dt * (0.36 + this.upgrades.line * 0.018);
      this.progress -= dt * 0.004 * this.pull;
    }
    this.tension = clamp(this.tension, 0, 1.06);
    this.progress = clamp(this.progress, 0, 1);

    if (this.tension > this.redline) this.redTime += dt;
    else this.redTime = Math.max(0, this.redTime - dt * 2.4);

    this.x = clamp(this.startX + Math.sin(this.time * 2.2 + this.phase) * (28 + species.rarity * 6) * (1 - this.progress * 0.35), 350, 1230);
    this.y = lerp(this.startY, SURFACE_Y + 20, Math.pow(this.progress, 0.82));
    this.fish.dir = Math.cos(this.time * 2.2 + this.phase) >= 0 ? 1 : -1;

    if (this.redTime > 0.82 + this.upgrades.line * 0.09 || this.tension >= 1.045) {
      this.status = 'snapped';
      return 'snapped';
    }
    if (this.progress >= 1) {
      this.status = 'caught';
      this.y = SURFACE_Y + 12;
      return 'caught';
    }
    return null;
  }

  drawWorld(ctx) {
    const wiggle = Math.sin(this.time * 12) * 0.08 * (0.5 + this.pull);
    drawFish(ctx, this.fish, this.x, this.y + Math.sin(this.time * 9) * 3, wiggle, 1.05);
    if (this.tension > this.redline) {
      ctx.save();
      ctx.fillStyle = '#ff796f';
      ctx.font = '900 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EASE OFF!', this.x, this.y - this.fish.size * 0.45 - 22);
      ctx.restore();
    }
  }

  drawMeter(ctx) {
    const x = 388;
    const y = 608;
    const width = 504;
    const rarity = RARITIES[this.fish.species.rarity];
    ctx.save();
    ctx.fillStyle = '#062b42ee';
    ctx.strokeStyle = this.tension > this.redline ? '#ff675f' : '#b9f4df';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 24, y - 52, width + 48, 118, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = rarity.color;
    ctx.font = '900 19px "Trebuchet MS", sans-serif';
    ctx.fillText(this.fish.species.name.toUpperCase(), x, y - 25);
    ctx.fillStyle = '#d9f3f1';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${this.fish.weight.toFixed(1)} kg · ${Math.round(this.progress * 100)}% REELED`, x + width, y - 25);

    const height = 25;
    ctx.fillStyle = '#e95258';
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 9);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 9);
    ctx.clip();
    const gradient = ctx.createLinearGradient(x, y, x + width, y);
    gradient.addColorStop(0, '#3bd697');
    gradient.addColorStop(0.65, '#b8dc54');
    gradient.addColorStop(1, '#ffd255');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width * this.redline, height);
    ctx.fillStyle = '#ffffff24';
    for (let tick = 1; tick < 10; tick++) ctx.fillRect(x + tick * width / 10, y, 1, height);
    ctx.restore();

    const markerX = x + width * clamp(this.tension, 0, 1);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#092e43';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(markerX, y - 7);
    ctx.lineTo(markerX - 7, y - 1);
    ctx.lineTo(markerX + 7, y - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(markerX - 2, y - 1, 4, height + 2);

    ctx.fillStyle = this.tension > this.redline ? '#ff8981' : '#d9f3f1';
    ctx.font = '700 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    const hint = this.tension > this.redline ? 'RELEASE — LINE IN THE RED!' : this.pull > 0.67 ? 'FISH SURGE — FEATHER THE REEL' : 'HOLD TO REEL · RELEASE TO EASE TENSION';
    ctx.fillText(hint, x + width / 2, y + 49);
    ctx.restore();
  }
}

export class CatchAnimation {
  constructor(fish, x, y) {
    this.fish = fish;
    this.startX = x;
    this.startY = y;
    this.time = 0;
    this.duration = 1.45;
    this.done = false;
  }

  update(dt) {
    this.time += dt;
    if (this.time >= this.duration) this.done = true;
    return this.done;
  }

  draw(ctx) {
    const t = clamp(this.time / this.duration, 0, 1);
    const x = lerp(this.startX, 250, t);
    const y = lerp(this.startY, 205, t) - Math.sin(t * Math.PI) * 245;
    this.fish.dir = this.startX > 250 ? -1 : 1;
    drawFish(ctx, this.fish, x, y, -t * Math.PI * 3.2, 1 + Math.sin(t * Math.PI) * 0.18);
  }
}
