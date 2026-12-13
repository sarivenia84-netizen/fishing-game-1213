import { WIDTH, HEIGHT, DAY_LENGTH, SURFACE_Y, zoneAt, clamp } from './config.js';

function panel(ctx, x, y, width, height, radius = 16, color = '#062b42dd') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function coinIcon(ctx, x, y, radius = 14) {
  ctx.fillStyle = '#ffcf4d';
  ctx.strokeStyle = '#a9662c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff0a0';
  ctx.beginPath();
  ctx.arc(x - 3, y - 4, radius * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9792d';
  ctx.font = `900 ${radius}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

export class HUD {
  constructor() {
    this.toast = null;
    this.toastTime = 0;
  }

  showToast(title, subtitle = '', color = '#ffda64', duration = 2.6) {
    this.toast = { title, subtitle, color };
    this.toastTime = duration;
  }

  update(dt) {
    this.toastTime = Math.max(0, this.toastTime - dt);
  }

  draw(ctx, model) {
    const { day, coins, catches, dayTime, line, muted, bestDay } = model;
    ctx.save();
    panel(ctx, 22, 18, 270, 70);
    coinIcon(ctx, 51, 43, 14);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff4c5';
    ctx.font = '900 22px "Trebuchet MS", sans-serif';
    ctx.fillText(coins.toLocaleString(), 73, 51);
    ctx.fillStyle = '#8fd9dc';
    ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.fillText('COINS', 73, 69);
    ctx.fillStyle = '#d8f5ed';
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.fillText(`${catches} CAUGHT`, 174, 49);
    ctx.fillStyle = '#8fd9dc';
    ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.fillText(`DAY ${day}`, 174, 68);

    const clockX = 435;
    panel(ctx, clockX, 18, 410, 58);
    const progress = clamp(dayTime / DAY_LENGTH, 0, 1);
    const remaining = Math.max(0, Math.ceil(DAY_LENGTH - dayTime));
    const period = progress < 0.22 ? 'DAWN' : progress < 0.7 ? 'SUNHIGH' : 'GOLDEN HOUR';
    ctx.fillStyle = '#ffda64';
    ctx.beginPath();
    ctx.arc(clockX + 28, 39, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e5f8ef';
    ctx.font = '900 16px "Trebuchet MS", sans-serif';
    ctx.fillText(period, clockX + 48, 43);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff4c5';
    ctx.fillText(`${remaining}s TO DUSK`, clockX + 388, 43);
    ctx.fillStyle = '#0c4960';
    ctx.beginPath();
    ctx.roundRect(clockX + 20, 56, 370, 7, 4);
    ctx.fill();
    const clockGradient = ctx.createLinearGradient(clockX, 0, clockX + 410, 0);
    clockGradient.addColorStop(0, '#ffb15c');
    clockGradient.addColorStop(0.5, '#fff073');
    clockGradient.addColorStop(1, '#ff9270');
    ctx.fillStyle = clockGradient;
    ctx.beginPath();
    ctx.roundRect(clockX + 20, 56, Math.max(4, 370 * progress), 7, 4);
    ctx.fill();

    panel(ctx, 1010, 18, 248, 70);
    const hookInWater = !['idle', 'charging', 'cast'].includes(line.state);
    const zone = zoneAt(line.hook.y);
    ctx.textAlign = 'left';
    ctx.fillStyle = hookInWater ? zone.color : '#8fd9dc';
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.fillText(hookInWater ? `ZONE ${zone.id} · ${zone.short}` : 'READY ON THE DOCK', 1032, 43);
    ctx.fillStyle = '#d8f5ed';
    ctx.font = '700 12px "Trebuchet MS", sans-serif';
    ctx.fillText(hookInWater ? `${Math.max(0, Math.round((line.hook.y - SURFACE_Y) / 4.2))} m deep` : `BEST DAY ${bestDay}`, 1032, 66);
    ctx.textAlign = 'right';
    ctx.fillStyle = muted ? '#ff9b8c' : '#9be5d6';
    ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.fillText(muted ? 'M · MUTED' : 'M · SOUND ON', 1238, 67);

    if (line.state === 'bite') this.drawBitePrompt(ctx, line.biteRemaining / 1.2);
    if (line.state === 'charging') this.drawCharge(ctx, line.charge);
    if (this.toastTime > 0 && this.toast) this.drawToast(ctx);
    if (line.state !== 'fight' && line.state !== 'bite') this.drawContextHint(ctx, line.state);
    ctx.restore();
  }

  drawBitePrompt(ctx, fraction) {
    const pulse = 1 + Math.sin(performance.now() * 0.02) * 0.04;
    ctx.save();
    ctx.translate(WIDTH / 2, 137);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffdb4f';
    ctx.strokeStyle = '#11384c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-118, 0, 37, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#11384c';
    ctx.font = '900 48px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', -118, 17);
    panel(ctx, -70, -32, 290, 65, 18, '#092f47f2');
    ctx.fillStyle = '#fff6c7';
    ctx.font = '900 25px "Trebuchet MS", sans-serif';
    ctx.fillText('STRIKE NOW!', 75, -3);
    ctx.fillStyle = '#9ee8dc';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.fillText('CLICK OR PRESS SPACE', 75, 19);
    ctx.strokeStyle = '#153e52';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-118, 0, 44, -Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
    ctx.strokeStyle = '#fff5b5';
    ctx.beginPath();
    ctx.arc(-118, 0, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(fraction, 0, 1));
    ctx.stroke();
    ctx.restore();
  }

  drawCharge(ctx, charge) {
    const x = 436;
    const y = 596;
    panel(ctx, x - 20, y - 42, 448, 98, 18, '#062b42e8');
    ctx.fillStyle = '#fff5c7';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAST POWER · RELEASE TO LET IT FLY', x + 204, y - 17);
    ctx.fillStyle = '#123f54';
    ctx.beginPath();
    ctx.roundRect(x, y, 408, 25, 10);
    ctx.fill();
    const gradient = ctx.createLinearGradient(x, 0, x + 408, 0);
    gradient.addColorStop(0, '#62e1b1');
    gradient.addColorStop(0.65, '#ffda58');
    gradient.addColorStop(1, '#ff8c59');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(12, 408 * charge), 25, 10);
    ctx.fill();
    ctx.fillStyle = '#e6fbf4';
    ctx.font = '700 12px "Trebuchet MS", sans-serif';
    ctx.fillText('AIM WITH YOUR MOUSE', x + 204, y + 45);
  }

  drawContextHint(ctx, state) {
    const hints = {
      idle: 'HOLD CLICK / SPACE TO CHARGE  ·  RELEASE TO CAST',
      cast: 'OFF WE GO…',
      waiting: 'HOLD TO REEL UP  ·  RELEASE TO SINK  ·  WATCH FOR !',
      catch: 'A REELSHINE CATCH!',
    };
    const text = hints[state];
    if (!text) return;
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    const width = ctx.measureText(text).width + 44;
    panel(ctx, WIDTH / 2 - width / 2, 670, width, 32, 16, '#062b42c9');
    ctx.fillStyle = '#d8f5ed';
    ctx.textAlign = 'center';
    ctx.fillText(text, WIDTH / 2, 691);
  }

  drawToast(ctx) {
    const alpha = clamp(this.toastTime * 2, 0, 1);
    ctx.globalAlpha = alpha;
    panel(ctx, 914, 104, 344, 83, 17, '#062b42ed');
    ctx.fillStyle = this.toast.color;
    ctx.fillRect(914, 120, 5, 50);
    ctx.textAlign = 'left';
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.fillText(this.toast.title, 936, 134);
    ctx.fillStyle = '#d8f5ed';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.fillText(this.toast.subtitle, 936, 159);
    ctx.globalAlpha = 1;
  }

  drawTitle(ctx, bestDay, muted) {
    ctx.save();
    const shade = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    shade.addColorStop(0, '#052b4766');
    shade.addColorStop(1, '#031c32b8');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    panel(ctx, 310, 82, 760, 556, 30, '#052b47e8');
    ctx.strokeStyle = '#99edda88';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(310, 82, 760, 556, 30);
    ctx.stroke();
    panel(ctx, 493, 108, 394, 31, 16, '#1c6572');
    ctx.fillStyle = '#c8f7e7';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('A SUNNY LITTLE FISHING ESCAPE', 690, 129);

    ctx.font = '900 79px "Trebuchet MS", sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#092e46';
    ctx.strokeText('REELSHINE', 690, 241);
    const titleGradient = ctx.createLinearGradient(0, 165, 0, 250);
    titleGradient.addColorStop(0, '#fff9b8');
    titleGradient.addColorStop(1, '#ffbf4f');
    ctx.fillStyle = titleGradient;
    ctx.fillText('REELSHINE', 690, 241);
    ctx.fillStyle = '#ecfff4';
    ctx.font = '900 62px "Trebuchet MS", sans-serif';
    ctx.fillText('B A Y', 690, 307);
    ctx.fillStyle = '#92dcd5';
    ctx.font = '700 16px "Trebuchet MS", sans-serif';
    ctx.fillText('CAST DEEP. FIND YOUR RHYTHM. LAND A LEGEND.', 690, 345);

    const buttonGlow = 0.5 + Math.sin(performance.now() * 0.004) * 0.15;
    ctx.shadowColor = '#ffda64';
    ctx.shadowBlur = 22 * buttonGlow;
    ctx.fillStyle = '#ffda64';
    ctx.beginPath();
    ctx.roundRect(420, 384, 540, 64, 20);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#12374b';
    ctx.font = '900 20px "Trebuchet MS", sans-serif';
    ctx.fillText('CLICK OR PRESS SPACE TO START', 690, 424);

    ctx.fillStyle = '#d7f4e9';
    ctx.font = '700 14px "Trebuchet MS", sans-serif';
    ctx.fillText('MOUSE  AIM + CAST     ·     HOLD SPACE / CLICK  REEL', 690, 493);
    ctx.fillStyle = '#8fc9ca';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.fillText('ESC  PAUSE     ·     M  MUTE     ·     ENTER  CONTINUE', 690, 522);
    ctx.fillStyle = '#ffdf7b';
    ctx.font = '900 14px "Trebuchet MS", sans-serif';
    ctx.fillText(bestDay > 0 ? `BEST DAY  ·  ${bestDay.toLocaleString()} COINS` : 'YOUR FIRST DAY ON THE BAY AWAITS', 690, 574);
    ctx.fillStyle = '#729fa9';
    ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.fillText(muted ? 'SOUND MUTED · PRESS M TO ENABLE' : '90 SECOND DAYS · 16 SPECIES · ENDLESS UPGRADES', 690, 608);
    ctx.restore();
  }

  drawPause(ctx, muted) {
    ctx.save();
    ctx.fillStyle = '#031a2bb8';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    panel(ctx, 405, 202, 470, 310, 28, '#062d45f5');
    ctx.strokeStyle = '#85daca';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(405, 202, 470, 310, 28);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffdc68';
    ctx.font = '900 48px "Trebuchet MS", sans-serif';
    ctx.fillText('PAUSED', 640, 283);
    ctx.fillStyle = '#dcf7ee';
    ctx.font = '700 17px "Trebuchet MS", sans-serif';
    ctx.fillText('The fish can wait a moment.', 640, 324);
    ctx.fillStyle = '#9ad8d2';
    ctx.font = '700 14px "Trebuchet MS", sans-serif';
    ctx.fillText('ESC  RESUME FISHING', 640, 386);
    ctx.fillText('HOLD TO REEL · RELEASE TO EASE TENSION', 640, 423);
    ctx.fillStyle = '#ffdc68';
    ctx.fillText(`M  SOUND ${muted ? 'OFF' : 'ON'}`, 640, 472);
    ctx.restore();
  }
}
