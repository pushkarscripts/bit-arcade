import { hideCursor, showCursor, sleep } from '../../core/utils.js';
import { renderFrame } from '../../core/renderer.js';
import { animations } from '../../ui/animations.js';

const W = 48;
const H = 14;
const LANES = 3;
const CAR = 'A';
const OB = 'X';
const SEP = '│'; 
const FRAME_MS_BASE = 110; 
const CAR_X = 6; 

function laneY(idx) {
  const mid = Math.floor(H / 2);
  const base = mid - Math.floor(LANES / 2);
  return base + idx;
}

export async function playAsciiRacer() {
  hideCursor();
  let lane = 1; 
  let obstacles = []; 
  let score = 0;
  let running = true;
  let spawnCooldown = 0;
  let frameMs = FRAME_MS_BASE;

  const stdin = process.stdin;
  stdin.setEncoding('utf8');
  try {
    if (typeof stdin.setRawMode === 'function') stdin.setRawMode(true);
    stdin.resume();

    let keyQueue = null;
    function onKey(k) {
      if (!k) return;
      if (k === '\u0003' || k === 'q') { running = false; return; }
      keyQueue = k;
    }
    stdin.on('data', onKey);

    await animations.slideIn?.('Get Ready!', { direction: 'left', duration: 350 }).catch(()=>{});
    await sleep(300);

    while (running) {
      const k = keyQueue; keyQueue = null;
      if (k === 'a' || k === '\u001b[D') lane = Math.max(0, lane - 1);
      if (k === 'd' || k === '\u001b[C') lane = Math.min(LANES - 1, lane + 1);

      if (spawnCooldown <= 0) {
        if (Math.random() < 0.45) {
          const laneIdx = Math.floor(Math.random() * LANES);
          const tooNear = obstacles.some(o => o.lane === laneIdx && o.x > W - 12);
          if (!tooNear) obstacles.push({ x: W - 4, lane: laneIdx });
        }
        spawnCooldown = 1 + Math.floor(Math.random() * 3);
      } else spawnCooldown--;

      for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= 1;
        if (obstacles[i].x < 0) {
          obstacles.splice(i, 1);
          score += 10;
        }
      }

      const carY = laneY(lane);
      const crash = obstacles.find(o => o.x === CAR_X && laneY(o.lane) === carY);
      if (crash) { running = false; break; }

      frameMs = Math.max(40, FRAME_MS_BASE - Math.floor(score / 40));

      const grid = Array.from({ length: H }, () => Array.from({ length: W }, () => ' '));

      const header = `ASCII Racer  Score:${score}  (a/d or ←/→ to move, q quit)`.padEnd(W);
      for (let li = 0; li < LANES; li++) {
        const y = laneY(li);
        const leftSepX = 4;
        const rightSepX = W - 4;
        if (y >= 0 && y < H) {
          grid[y][leftSepX] = SEP;
          grid[y][rightSepX] = SEP;
        }
      }

      for (const o of obstacles) {
        const oy = laneY(o.lane);
        if (o.x >= 0 && o.x < W && oy >= 0 && oy < H) {
          grid[oy][o.x] = OB;
        }
      }

      if (carY >= 0 && carY < H) grid[carY][CAR_X] = CAR;

      const lines = [header];
      for (let y = 0; y < H; y++) {
        lines.push(grid[y].join(''));
      }

      renderFrame(lines);

      await sleep(frameMs);
    }

    stdin.removeListener('data', onKey);
  } finally {
    try { stdin.setRawMode(false); } catch (e) {}
    try { stdin.pause(); } catch (e) {}
    showCursor();
  }

  await animations.shake?.('Crashed!').catch(()=>{});
  await animations.typeOut?.(`Final score: ${score}`, 30).catch(()=>{});
  await animations.confetti?.({ duration: 700, count: 40 }).catch(()=>{});
  console.log('\nReturning to menu...\n');
  await sleep(700);
}
