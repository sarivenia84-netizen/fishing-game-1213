import { WIDTH, HEIGHT, UPGRADE_TRACKS } from './config.js';

export class Shop {
  constructor() {
    this.hitAreas = [];
    this.hover = null;
    this.notice = '';
    this.noticeColor = '#9ce5d6';
  }

  setHover(x, y) {
    const hit = this.hitAreas.find(area => x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h);
    this.hover = hit ? hit.id : null;
  }

  click(x, y, model) {
    const hit = this.hitAreas.find(area => x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h);
    if (!hit) return null;
    if (hit.id === 'next') return 'next';
    return this.buy(hit.id, model) ? 'bought' : 'unavailable';
  }

  buy(id, model) {
    const track = UPGRADE_TRACKS.find(item => item.id === id);
    if (!track) return false;
    const level = model.upgrades[id];
    if (level >= 5) {
      this.notice = `${track.name} is already fully upgraded.`;
      this.noticeColor = '#9ce5d6';
      return false;
    }
    const price = track.prices[level];
    if (model.coins < price) {
      this.notice = `You need ${price - model.coins} more coins for ${track.name}.`;
      this.noticeColor = '#ff9a87';
      return false;
    }
    model.coins -= price;
    model.upgrades[id]++;
    this.notice = `${track.name} upgraded to tier ${model.upgrades[id]}!`;
    this.noticeColor = '#ffdb68';
    return true;
  }

  draw(ctx, model) {
    this.hitAreas = [];
    ctx.save();
    const background = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    background.addColorStop(0, '#073a50f8');
    background.addColorStop(1, '#041f36fc');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8ed9ce';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.fillText(`AFTER DAY ${model.day} · GEAR PERSISTS BETWEEN DAYS`, 40, 43);
    ctx.fillStyle = '#fff4c9';
    ctx.font = '900 35px "Trebuchet MS", sans-serif';
    ctx.fillText('DOCKSIDE OUTFITTERS', 38, 83);
    ctx.fillStyle = '#123f53';
    ctx.beginPath();
    ctx.roundRect(1022, 30, 218, 61, 18);
    ctx.fill();
    ctx.fillStyle = '#ffcf4d';
    ctx.beginPath();
    ctx.arc(1052, 60, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a76b2c';
    ctx.font = '900 16px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('c', 1052, 66);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff0b0';
    ctx.font = '900 25px "Trebuchet MS", sans-serif';
    ctx.fillText(model.coins.toLocaleString(), 1078, 69);

    UPGRADE_TRACKS.forEach((track, index) => this.drawTrack(ctx, track, index, model));

    ctx.textAlign = 'center';
    ctx.fillStyle = this.notice ? this.noticeColor : '#8fc8c6';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.fillText(this.notice || 'CLICK A GEAR BUTTON OR PRESS 1–4 TO BUY · UPGRADES APPLY TOMORROW', 640, 626);
    const nextHover = this.hover === 'next';
    ctx.fillStyle = nextHover ? '#fff09a' : '#ffda64';
    ctx.beginPath();
    ctx.roundRect(455, 648, 470, 48, 17);
    ctx.fill();
    ctx.fillStyle = '#12374a';
    ctx.font = '900 16px "Trebuchet MS", sans-serif';
    ctx.fillText(`ENTER  ·  BEGIN DAY ${model.day + 1}  →`, 690, 678);
    this.hitAreas.push({ id: 'next', x: 455, y: 648, w: 470, h: 48 });
    ctx.restore();
  }

  drawTrack(ctx, track, index, model) {
    const x = 38 + index * 307;
    const y = 122;
    const width = 285;
    const height = 480;
    const level = model.upgrades[track.id];
    const maxed = level >= 5;
    const price = maxed ? 0 : track.prices[level];
    const affordable = !maxed && model.coins >= price;
    const hovered = this.hover === track.id;
    ctx.fillStyle = hovered && !maxed ? '#104b5d' : '#0a354b';
    ctx.strokeStyle = hovered && !maxed ? track.color : '#1b5362';
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = track.color;
    ctx.beginPath();
    ctx.roundRect(x + 18, y + 18, 52, 52, 15);
    ctx.fill();
    ctx.fillStyle = '#12374a';
    ctx.font = '900 31px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(track.icon, x + 44, y + 55);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#eff9e9';
    ctx.font = '900 20px "Trebuchet MS", sans-serif';
    ctx.fillText(track.name, x + 82, y + 41);
    ctx.fillStyle = '#80b9bd';
    ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.fillText(`KEY ${index + 1} · TIER ${level} / 5`, x + 82, y + 60);
    ctx.fillStyle = '#a7d2ce';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.fillText(track.tagline, x + 20, y + 98);

    for (let tier = 0; tier < 5; tier++) {
      const pipX = x + 20 + tier * 49;
      ctx.fillStyle = tier < level ? track.color : '#153f51';
      ctx.strokeStyle = tier === level && !maxed ? '#d9f6e9' : '#2b5b67';
      ctx.lineWidth = tier === level && !maxed ? 2 : 1;
      ctx.beginPath();
      ctx.roundRect(pipX, y + 120, 40, 29, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = tier < level ? '#12374a' : '#86afb3';
      ctx.font = '900 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(tier + 1), pipX + 20, y + 140);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#709fa7';
    ctx.font = '900 10px "Trebuchet MS", sans-serif';
    ctx.fillText(level ? `CURRENT TIER ${level} EFFECT` : 'BASE EFFECT', x + 20, y + 184);
    ctx.fillStyle = '#d8f1e7';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    this.wrapText(ctx, track.effect(level), x + 20, y + 207, width - 40, 18);
    if (!maxed) {
      ctx.fillStyle = track.color;
      ctx.font = '900 10px "Trebuchet MS", sans-serif';
      ctx.fillText(`AFTER UPGRADE · TIER ${level + 1}`, x + 20, y + 263);
      ctx.fillStyle = '#d8f1e7';
      ctx.font = '700 13px "Trebuchet MS", sans-serif';
      this.wrapText(ctx, track.effect(level + 1), x + 20, y + 286, width - 40, 18);
    } else {
      ctx.fillStyle = track.color;
      ctx.font = '900 15px "Trebuchet MS", sans-serif';
      ctx.fillText('FULLY UPGRADED — THANK YOU!', x + 20, y + 275);
    }

    ctx.fillStyle = '#073044';
    ctx.beginPath();
    ctx.roundRect(x + 17, y + 350, width - 34, 53, 12);
    ctx.fill();
    ctx.fillStyle = '#7baeb3';
    ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.fillText(maxed ? 'ALL FIVE TIERS OWNED' : `TIER ${level + 1} UPGRADE PRICE`, x + 30, y + 374);
    ctx.fillStyle = maxed ? track.color : '#ffdb68';
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.fillText(maxed ? 'MAXIMUM' : `${price.toLocaleString()} COINS`, x + 30, y + 394);

    const buttonY = y + 418;
    ctx.fillStyle = maxed ? '#285160' : affordable ? (hovered ? '#fff09a' : '#ffda64') : '#244958';
    ctx.beginPath();
    ctx.roundRect(x + 17, buttonY, width - 34, 44, 13);
    ctx.fill();
    ctx.fillStyle = maxed ? '#8ab3b5' : affordable ? '#12374a' : '#7d9fa5';
    ctx.font = '900 14px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(maxed ? 'MAXED OUT' : affordable ? `BUY TIER ${level + 1}` : `NEED ${price - model.coins} MORE COINS`, x + width / 2, buttonY + 28);
    if (!maxed) this.hitAreas.push({ id: track.id, x: x + 17, y: buttonY, w: width - 34, h: 44 });
  }

  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let lineIndex = 0;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y + lineIndex * lineHeight);
        line = word;
        lineIndex++;
      } else line = test;
    }
    ctx.fillText(line, x, y + lineIndex * lineHeight);
  }
}
