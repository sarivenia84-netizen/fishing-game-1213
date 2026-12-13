import { WIDTH, HEIGHT, RARITIES } from './config.js';
import { drawFish } from './fish.js';

const PAGE_SIZE = 10;

function roundedPanel(ctx, x, y, width, height, color = '#0a3a50', radius = 18) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

export class Ledger {
  constructor() {
    this.page = 0;
  }

  reset() {
    this.page = 0;
  }

  pageCount(log) {
    return Math.max(1, Math.ceil(log.length / PAGE_SIZE));
  }

  changePage(direction, log) {
    this.page = Math.max(0, Math.min(this.pageCount(log) - 1, this.page + direction));
  }

  draw(ctx, model) {
    const { day, log, dayTotal, bestDay, isNewBest } = model;
    ctx.save();
    const background = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    background.addColorStop(0, '#062e46f5');
    background.addColorStop(1, '#041e35fc');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#8bd9d0';
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.fillText(`DAY ${day} COMPLETE`, 52, 47);
    ctx.fillStyle = '#fff4c5';
    ctx.font = '900 35px "Trebuchet MS", sans-serif';
    ctx.fillText('DOCKSIDE LEDGER', 50, 84);
    if (isNewBest && dayTotal > 0) {
      roundedPanel(ctx, 938, 37, 290, 52, '#ffcf55', 16);
      ctx.fillStyle = '#17374a';
      ctx.font = '900 17px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★  NEW BEST DAY!', 1083, 69);
    } else {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#91c9ca';
      ctx.font = '700 13px "Trebuchet MS", sans-serif';
      ctx.fillText(`BEST DAY · ${bestDay.toLocaleString()} COINS`, 1228, 66);
    }

    const heaviest = log.reduce((best, catchItem) => !best || catchItem.weight > best.weight ? catchItem : best, null);
    this.summaryCard(ctx, 50, 110, 262, 'CATCHES', String(log.length), log.length === 1 ? 'fish landed' : 'fish landed', '#62dfcf');
    this.summaryCard(ctx, 326, 110, 282, 'DAY TOTAL', `${dayTotal.toLocaleString()}c`, 'coins earned today', '#ffd35e');
    this.summaryCard(ctx, 622, 110, 360, 'HEAVIEST CATCH', heaviest ? `${heaviest.weight.toFixed(1)} kg` : '—', heaviest ? heaviest.species.name : 'No fish logged', '#ff9c7c');
    this.summaryCard(ctx, 996, 110, 232, 'SPECIES', String(new Set(log.map(item => item.species.id)).size), 'different kinds', '#c49aff');

    roundedPanel(ctx, 50, 207, 790, 410, '#082f46', 20);
    roundedPanel(ctx, 860, 207, 368, 410, '#082f46', 20);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e5f7ed';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.fillText('EVERY CATCH', 72, 238);
    ctx.fillStyle = '#6faab2';
    ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.fillText('SPECIES  ·  WEIGHT  ·  VALUE', 72, 258);

    const pages = this.pageCount(log);
    this.page = Math.min(this.page, pages - 1);
    const visible = log.slice(this.page * PAGE_SIZE, this.page * PAGE_SIZE + PAGE_SIZE);
    if (visible.length === 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8fc4c4';
      ctx.font = '700 17px "Trebuchet MS", sans-serif';
      ctx.fillText('The bay kept its secrets today.', 445, 400);
      ctx.font = '700 13px "Trebuchet MS", sans-serif';
      ctx.fillText('Tomorrow brings another cast.', 445, 429);
    }
    visible.forEach((catchItem, index) => {
      const column = index < 5 ? 0 : 1;
      const row = index % 5;
      const x = 70 + column * 382;
      const y = 275 + row * 61;
      roundedPanel(ctx, x, y, 366, 52, index % 2 ? '#0c3b50' : '#0a354b', 10);
      const iconFish = { ...catchItem, dir: 1, size: Math.min(catchItem.size, 48) };
      drawFish(ctx, iconFish, x + 33, y + 26, 0, 0.55);
      ctx.textAlign = 'left';
      ctx.fillStyle = RARITIES[catchItem.species.rarity].color;
      ctx.font = '900 13px "Trebuchet MS", sans-serif';
      ctx.fillText(catchItem.species.name, x + 67, y + 22);
      ctx.fillStyle = '#93c4c5';
      ctx.font = '700 12px "Trebuchet MS", sans-serif';
      ctx.fillText(`${catchItem.weight.toFixed(1)} kg`, x + 67, y + 41);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffda66';
      ctx.font = '900 15px "Trebuchet MS", sans-serif';
      ctx.fillText(`+${catchItem.coins}c`, x + 348, y + 31);
    });

    if (pages > 1) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#a9dbd3';
      ctx.font = '700 12px "Trebuchet MS", sans-serif';
      ctx.fillText(`← / →  CATCH PAGE ${this.page + 1} OF ${pages}`, 445, 601);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#e5f7ed';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.fillText('SPECIES TALLY', 882, 238);
    ctx.fillStyle = '#6faab2';
    ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.fillText('TOTALS FOR THE WHOLE DAY', 882, 258);
    const counts = new Map();
    for (const item of log) counts.set(item.species.id, (counts.get(item.species.id) || 0) + 1);
    const speciesRows = log.filter((item, index) => log.findIndex(other => other.species.id === item.species.id) === index);
    if (speciesRows.length === 0) {
      ctx.fillStyle = '#83b5b9';
      ctx.font = '700 13px "Trebuchet MS", sans-serif';
      ctx.fillText('No species logged yet.', 882, 298);
    }
    speciesRows.forEach((item, index) => {
      const column = Math.floor(index / 8);
      const row = index % 8;
      const x = 882 + column * 169;
      const y = 287 + row * 37;
      ctx.fillStyle = item.species.color;
      ctx.beginPath();
      ctx.arc(x + 5, y - 4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbe9e2';
      ctx.font = '700 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'left';
      const name = item.species.name.replace('Blueback ', '').replace('Emerald ', '').replace('Copper ', '').replace('Moonlit ', '').replace('Golden ', '').replace('Violet ', '').replace('Sapphire ', '').replace('Firefin ', '');
      ctx.fillText(name, x + 16, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffda66';
      ctx.font = '900 12px "Trebuchet MS", sans-serif';
      ctx.fillText(`×${counts.get(item.species.id)}`, x + 154, y);
    });

    ctx.fillStyle = '#ffda64';
    ctx.beginPath();
    ctx.roundRect(425, 648, 530, 48, 17);
    ctx.fill();
    ctx.fillStyle = '#12374a';
    ctx.textAlign = 'center';
    ctx.font = '900 16px "Trebuchet MS", sans-serif';
    ctx.fillText('ENTER  ·  VISIT DOCKSIDE SHOP  →', 690, 678);
    ctx.restore();
  }

  summaryCard(ctx, x, y, width, label, value, subtitle, color) {
    roundedPanel(ctx, x, y, width, 80, '#0a3a50', 15);
    ctx.fillStyle = color;
    ctx.fillRect(x, y + 15, 4, 50);
    ctx.textAlign = 'left';
    ctx.font = '900 10px "Trebuchet MS", sans-serif';
    ctx.fillText(label, x + 18, y + 20);
    ctx.fillStyle = '#fff5d4';
    ctx.font = '900 25px "Trebuchet MS", sans-serif';
    ctx.fillText(value, x + 18, y + 49);
    ctx.fillStyle = '#8fbfc1';
    ctx.font = '700 11px "Trebuchet MS", sans-serif';
    ctx.fillText(subtitle, x + 18, y + 68);
  }
}
