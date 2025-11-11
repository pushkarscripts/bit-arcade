import { hideCursor, showCursor, sleep } from '../../core/utils.js';
import { renderFrame } from '../../core/renderer.js';
import { animations } from '../../ui/animations.js';

const W = 34;
const H = 18;
const EMPTY = ' ';
const SHIP = 'A';
const ALIEN = 'M';
const SHOT_P = '|';
const SHOT_A = 'v';

export async function playSpaceInvaders() {
  hideCursor();
  let shipX = Math.floor(W / 2);
  let aliens = [];
  const rows = 3, cols = 9;
  const startX = 4;
  const startY = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      aliens.push({ x: startX + c * 3, y: startY + r * 2, alive: true });
    }
  }
  let playerShots = [];
  let alienShots = [];
  let alienDir = 1;
  let running = true;
  let score = 0;

  let baseSpeed = 520; 
  let lastAlienMove = Date.now();
  let lastAlienFire = Date.now();
  let frameDelay = 50;

  // input
  const stdin = process.stdin;
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding('utf8');

  function onKey(k) {
    if (!k) return;
    if (k === '\u0003' || k === 'q') { running = false; return; }
    if (k === 'a' || k === '\u001b[D') shipX = Math.max(0, shipX - 1);
    if (k === 'd' || k === '\u001b[C') shipX = Math.min(W - 1, shipX + 1);
    if (k === ' ' || k === 'w') {
      playerShots.push({ x: shipX, y: H - 2 });
    }
  }
  stdin.on('data', onKey);

  function render() {
    const grid = Array.from({ length: H }, () => Array.from({ length: W }, () => EMPTY));
    for (const a of aliens) if (a.alive && a.y >= 0 && a.y < H && a.x >= 0 && a.x < W) grid[a.y][a.x] = ALIEN;
    for (const s of playerShots) if (s.y >= 0 && s.y < H && s.x >= 0 && s.x < W) grid[s.y][s.x] = SHOT_P;
    for (const s of alienShots) if (s.y >= 0 && s.y < H && s.x >= 0 && s.x < W) grid[s.y][s.x] = SHOT_A;
    grid[H - 1][shipX] = SHIP;
    const header = `Space Invaders  Score: ${score}`.padEnd(W);
    renderFrame([header, ...grid.map(r => r.join(''))]);
  }

  function bottomAliensByColumn() {
    const map = new Map();
    for (const a of aliens) {
      if (!a.alive) continue;
      const col = a.x;
      if (!map.has(col) || map.get(col).y < a.y) map.set(col, a);
    }
    return Array.from(map.values());
  }

  function removeAlienAt(x, y) {
    for (const a of aliens) {
      if (a.alive && a.x === x && a.y === y) {
        a.alive = false;
        return true;
      }
    }
    return false;
  }

  while (running) {
    const now = Date.now();

    if (now - lastAlienMove >= baseSpeed) {
      lastAlienMove = now;
      const aliveAliens = aliens.filter(a => a.alive);
      if (aliveAliens.length === 0) {
        await animations.typeOut?.('All invaders defeated! Nice!', 30).catch(() => {});
        await animations.confetti?.({ duration: 900, count: 60 }).catch(() => {});
        break;
      }
      let minX = Math.min(...aliveAliens.map(a => a.x));
      let maxX = Math.max(...aliveAliens.map(a => a.x));
      if (maxX + alienDir >= W - 1 || minX + alienDir <= 0) {
        alienDir *= -1;
        for (const a of aliens) if (a.alive) a.y++;
      } else {
        for (const a of aliens) if (a.alive) a.x += alienDir;
      }
    }

    if (now - lastAlienFire >= Math.max(400, baseSpeed * 0.9)) {
      lastAlienFire = now;
      const shooters = bottomAliensByColumn();
      if (shooters.length) {
        const shooter = shooters[Math.floor(Math.random() * shooters.length)];
        alienShots.push({ x: shooter.x, y: shooter.y + 1, dy: 1 });
      }
    }

    for (let i = playerShots.length - 1; i >= 0; i--) {
      const s = playerShots[i];
      s.y -= 1;
      if (s.y < 0) { playerShots.splice(i, 1); continue; }
      const hitIndex = aliens.findIndex(a => a.alive && a.x === s.x && a.y === s.y);
      if (hitIndex !== -1) {
        aliens[hitIndex].alive = false;
        playerShots.splice(i, 1);
        score += 50;
        animations.confetti?.({ duration: 200, count: 8 }).catch(() => {});
      }
    }

    for (let i = alienShots.length - 1; i >= 0; i--) {
      const s = alienShots[i];
      s.y += (s.dy || 1);
      if (s.y >= H - 1) {
        if (s.x === shipX) { running = false; break; }
        alienShots.splice(i, 1); continue;
      }
      const pIdx = playerShots.findIndex(ps => ps.x === s.x && ps.y === s.y);
      if (pIdx !== -1) {
        playerShots.splice(pIdx, 1);
        alienShots.splice(i, 1);
        animations.shake?.('Boom!').catch(() => {});
      }
    }

    if (aliens.some(a => a.alive && a.y >= H - 1)) { running = false; break; }

    render();

    const aliveCount = aliens.filter(a => a.alive).length;
    baseSpeed = Math.max(100, 520 - ((rows * cols - aliveCount) * 10));

    await sleep(frameDelay);
  }

  stdin.removeListener('data', onKey);
  try { stdin.setRawMode(false); } catch (e) {}
  showCursor();

  if (!running) {
    await animations.shake?.('Game Over!', { magnitude: 2 }).catch(() => {});
    await animations.typeOut?.(`Your score: ${score}`, 40).catch(() => {});
  }

  console.log('\nReturning to menu...\n');
  await sleep(700);
}
