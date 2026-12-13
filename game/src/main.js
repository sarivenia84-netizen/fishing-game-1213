import { WIDTH, HEIGHT, DAY_LENGTH, SURFACE_Y, RARITIES } from './config.js';
import { AudioEngine } from './audio.js';
import { drawBay, drawSurface, Effects } from './water.js';
import { FishSystem } from './fish.js';
import { FishingLine } from './line.js';
import { Fight, CatchAnimation } from './fight.js';
import { HUD } from './hud.js';
import { Ledger } from './ledger.js';
import { Shop } from './shop.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

class ReelshineBay {
  constructor() {
    this.state = 'TITLE';
    this.paused = false;
    this.time = 0;
    this.day = 1;
    this.dayTime = 0;
    this.dayLog = [];
    this.dayTotal = 0;
    this.coins = 0;
    this.upgrades = { rod: 0, reel: 0, lure: 0, line: 0 };
    this.bestDay = this.loadBestDay();
    this.isNewBest = false;
    this.audio = new AudioEngine();
    this.fish = new FishSystem();
    this.fish.reset(0);
    this.line = new FishingLine();
    this.fight = null;
    this.catchAnimation = null;
    this.effects = new Effects();
    this.hud = new HUD();
    this.ledger = new Ledger();
    this.shop = new Shop();
    this.spaceHeld = false;
    this.mouseHeld = false;
  }

  get reelHeld() {
    return this.spaceHeld || this.mouseHeld;
  }

  loadBestDay() {
    try {
      return Math.max(0, Number(localStorage.getItem('reelshine-bay-best-day')) || 0);
    } catch {
      return 0;
    }
  }

  saveBestDay() {
    try {
      localStorage.setItem('reelshine-bay-best-day', String(this.bestDay));
    } catch {
      // The game remains fully playable when storage is disabled.
    }
  }

  startNewGame() {
    this.day = 1;
    this.coins = 0;
    this.upgrades = { rod: 0, reel: 0, lure: 0, line: 0 };
    this.beginDay();
  }

  beginDay() {
    this.state = 'DAY';
    this.paused = false;
    this.dayTime = 0;
    this.dayLog = [];
    this.dayTotal = 0;
    this.isNewBest = false;
    this.fight = null;
    this.catchAnimation = null;
    this.spaceHeld = false;
    this.mouseHeld = false;
    this.line.reset();
    this.line.previewRodLevel = this.upgrades.rod;
    this.fish.reset(this.upgrades.lure);
    this.hud.toastTime = 0;
  }

  endDay() {
    if (this.state !== 'DAY') return;
    this.state = 'LEDGER';
    this.paused = false;
    this.fight = null;
    this.catchAnimation = null;
    this.spaceHeld = false;
    this.mouseHeld = false;
    this.line.reset();
    this.isNewBest = this.dayTotal > this.bestDay;
    if (this.isNewBest) {
      this.bestDay = this.dayTotal;
      this.saveBestDay();
    }
    this.ledger.reset();
    this.audio.coin();
  }

  openShop() {
    if (this.state !== 'LEDGER') return;
    this.state = 'SHOP';
    this.shop.notice = '';
    this.shop.hover = null;
  }

  nextDay() {
    if (this.state !== 'SHOP') return;
    this.day++;
    this.beginDay();
  }

  togglePause() {
    if (this.state !== 'DAY') return;
    this.paused = !this.paused;
    this.spaceHeld = false;
    this.mouseHeld = false;
    if (this.paused && this.line.state === 'charging') this.line.reset();
  }

  press(kind) {
    this.audio.unlock();
    if (this.state === 'TITLE') {
      this.startNewGame();
      return;
    }
    if (this.state !== 'DAY' || this.paused || this.catchAnimation) return;
    if (kind === 'mouse') this.mouseHeld = true;
    else this.spaceHeld = true;

    if (this.line.state === 'bite') {
      const fish = this.line.strike();
      if (fish) {
        this.fish.remove(fish);
        this.fight = new Fight(fish, this.line.hook, this.upgrades);
        this.effects.splash(this.line.hook.x, SURFACE_Y, '#fff2a6');
      }
    } else if (this.line.state === 'idle') {
      this.line.previewRodLevel = this.upgrades.rod;
      this.line.startCharge();
    }
  }

  release(kind) {
    if (kind === 'mouse') this.mouseHeld = false;
    else this.spaceHeld = false;
    if (this.state === 'DAY' && !this.paused && this.line.state === 'charging') {
      this.line.releaseCast(this.upgrades.rod);
    }
  }

  strikeOrShopClick(x, y) {
    if (this.state === 'SHOP') {
      const result = this.shop.click(x, y, this);
      if (result === 'next') this.nextDay();
      else if (result === 'bought') this.audio.buy();
      else if (result === 'unavailable') this.audio.miss();
      return true;
    }
    if (this.state === 'LEDGER' && y > 630) {
      this.openShop();
      return true;
    }
    return false;
  }

  update(dt) {
    this.time += dt;
    this.effects.update(dt);
    this.hud.update(dt);
    if (this.state === 'TITLE') {
      this.fish.update(dt, null, false);
      return;
    }
    if (this.state !== 'DAY' || this.paused) return;

    this.dayTime += dt;
    if (this.dayTime >= DAY_LENGTH) {
      this.dayTime = DAY_LENGTH;
      this.endDay();
      return;
    }

    const hookActive = this.line.state === 'waiting' || this.line.state === 'bite';
    this.fish.update(dt, this.line.hook, hookActive);
    if (this.catchAnimation) {
      if (this.catchAnimation.update(dt)) {
        this.catchAnimation = null;
        this.line.reset();
      }
      return;
    }

    if (this.fight) {
      const result = this.fight.update(dt, this.reelHeld);
      this.line.setFightPosition(this.fight.x, this.fight.y);
      if (this.fight.reelClicked) this.audio.reelClick();
      if (result === 'caught') this.landCatch();
      else if (result === 'snapped') this.loseFish();
    } else {
      const events = this.line.update(dt, this.reelHeld, this.fish.fishes, this.upgrades.lure);
      for (const event of events) this.handleLineEvent(event);
    }
  }

  handleLineEvent(event) {
    if (event.type === 'splash') {
      this.audio.splash();
      this.effects.splash(event.x, event.y);
    } else if (event.type === 'bite') {
      this.audio.bite();
    } else if (event.type === 'miss') {
      this.audio.miss();
      this.hud.showToast('BITE MISSED', 'Keep the lure dancing — another will come.', '#ff9c85', 1.8);
    }
  }

  landCatch() {
    const fish = this.fight.fish;
    const x = this.fight.x;
    const y = SURFACE_Y;
    const catchItem = {
      species: fish.species,
      weight: fish.weight,
      coins: fish.coins,
      size: fish.size,
      dir: 1,
    };
    this.dayLog.push(catchItem);
    this.dayTotal += fish.coins;
    this.coins += fish.coins;
    this.catchAnimation = new CatchAnimation(fish, x, this.fight.y);
    this.fight = null;
    this.line.state = 'catch';
    this.effects.splash(x, y, '#fff4b0');
    this.effects.coin(x, y - 15, fish.coins);
    this.audio.splash();
    this.audio.coin();
    const rarity = RARITIES[fish.species.rarity];
    this.hud.showToast(`${rarity.name.toUpperCase()} · ${fish.species.name}`, `${fish.weight.toFixed(1)} kg  ·  +${fish.coins} coins`, rarity.color, 2.8);
  }

  loseFish() {
    const { fish, x, y } = this.fight;
    this.effects.snap(x, y);
    this.audio.snap();
    this.hud.showToast('LINE SNAPPED!', `${fish.species.name} escaped — ease off in the red.`, '#ff8077', 2.5);
    this.fight = null;
    this.line.reset();
  }

  draw() {
    const dayProgress = this.state === 'DAY' ? this.dayTime / DAY_LENGTH : this.state === 'TITLE' ? 0.34 : 0.94;
    const rodBend = this.fight ? this.fight.tension : 0;
    drawBay(ctx, this.time, dayProgress, rodBend);
    this.fish.draw(ctx);
    this.line.draw(ctx);
    if (this.fight) this.fight.drawWorld(ctx);
    if (this.catchAnimation) this.catchAnimation.draw(ctx);
    drawSurface(ctx, this.time);
    this.effects.draw(ctx);

    if (this.state === 'TITLE') {
      this.hud.drawTitle(ctx, this.bestDay, this.audio.muted);
    } else if (this.state === 'DAY') {
      this.hud.draw(ctx, {
        day: this.day,
        coins: this.coins,
        catches: this.dayLog.length,
        dayTime: this.dayTime,
        line: this.line,
        muted: this.audio.muted,
        bestDay: this.bestDay,
      });
      if (this.fight) this.fight.drawMeter(ctx);
      if (this.paused) this.hud.drawPause(ctx, this.audio.muted);
    } else if (this.state === 'LEDGER') {
      this.ledger.draw(ctx, {
        day: this.day,
        log: this.dayLog,
        dayTotal: this.dayTotal,
        bestDay: this.bestDay,
        isNewBest: this.isNewBest,
      });
    } else if (this.state === 'SHOP') {
      this.shop.draw(ctx, this);
    }
  }
}

const game = new ReelshineBay();

function canvasPosition(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * WIDTH / rect.width,
    y: (event.clientY - rect.top) * HEIGHT / rect.height,
  };
}

canvas.addEventListener('pointermove', event => {
  const point = canvasPosition(event);
  game.line.setAim(point.x, point.y);
  if (game.state === 'SHOP') {
    game.shop.setHover(point.x, point.y);
    canvas.style.cursor = game.shop.hover ? 'pointer' : 'default';
  } else canvas.style.cursor = 'crosshair';
});

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  event.preventDefault();
  canvas.focus();
  canvas.setPointerCapture(event.pointerId);
  game.audio.unlock();
  const point = canvasPosition(event);
  if (!game.strikeOrShopClick(point.x, point.y)) game.press('mouse');
});

canvas.addEventListener('pointerup', event => {
  if (event.button !== 0) return;
  event.preventDefault();
  game.release('mouse');
});
canvas.addEventListener('pointercancel', () => game.release('mouse'));
canvas.addEventListener('contextmenu', event => event.preventDefault());

window.addEventListener('keydown', event => {
  if (['Space', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  if (event.repeat) return;
  if (event.code === 'KeyM') {
    game.audio.unlock();
    const muted = game.audio.toggleMute();
    if (game.state === 'DAY') game.hud.showToast(muted ? 'SOUND MUTED' : 'SOUND ON', 'Press M to toggle audio.', '#9ee8dc', 1.4);
    return;
  }
  if (event.code === 'Escape') {
    game.togglePause();
    return;
  }
  if (event.code === 'Enter') {
    game.audio.unlock();
    if (game.state === 'TITLE') game.startNewGame();
    else if (game.state === 'LEDGER') game.openShop();
    else if (game.state === 'SHOP') game.nextDay();
    return;
  }
  if (game.state === 'LEDGER' && (event.code === 'ArrowLeft' || event.code === 'ArrowRight')) {
    game.ledger.changePage(event.code === 'ArrowLeft' ? -1 : 1, game.dayLog);
    return;
  }
  if (game.state === 'SHOP' && /^Digit[1-4]$/.test(event.code)) {
    const id = ['rod', 'reel', 'lure', 'line'][Number(event.code.slice(-1)) - 1];
    game.audio.unlock();
    if (game.shop.buy(id, game)) game.audio.buy();
    else game.audio.miss();
    return;
  }
  if (event.code === 'Space') game.press('space');
});

window.addEventListener('keyup', event => {
  if (event.code === 'Space') {
    event.preventDefault();
    game.release('space');
  }
});

window.addEventListener('blur', () => {
  if (game.state === 'DAY' && !game.paused) game.togglePause();
});

let previousTime = performance.now();
function frame(now) {
  const dt = Math.min(0.034, Math.max(0, (now - previousTime) / 1000));
  previousTime = now;
  game.update(dt);
  game.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
