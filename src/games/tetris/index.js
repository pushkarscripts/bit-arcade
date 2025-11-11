import { hideCursor, showCursor, sleep } from '../../core/utils.js';
import { renderFrame } from '../../core/renderer.js';
import { animations } from '../../ui/animations.js';

const W = 10;
const H = 20;
const EMPTY = ' ';
const BLOCK = '█';

const TETROMINOES = [
  { shape: [[1,1,1,1]], w:4, h:1 },
  { shape: [[1,1],[1,1]], w:2, h:2 },
  { shape: [[0,1,0],[1,1,1]], w:3, h:2 },
  { shape: [[1,0],[1,0],[1,1]], w:2, h:3 },
  { shape: [[0,1],[0,1],[1,1]], w:2, h:3 },
  { shape: [[0,1,1],[1,1,0]], w:3, h:2 },
  { shape: [[1,1,0],[0,1,1]], w:3, h:2 }
];

function makeGrid() {
  return Array.from({ length: H }, () => Array.from({ length: W }, () => EMPTY));
}

function rotate(shape) {
  const h = shape.length, w = shape[0].length;
  const out = Array.from({ length: w }, () => Array.from({ length: h }, () => 0));
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) out[x][h-1-y] = shape[y][x];
  return out;
}

export async function playTetris() {
  hideCursor();
  let grid = makeGrid();
  let score = 0;
  let running = true;
  let current = spawnPiece();
  let lastTick = Date.now();
  let speed = 700;

  const stdin = process.stdin;
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding('utf8');

  function collides(piece, gx, gy, shape) {
    const sh = shape || piece.shape;
    for (let y=0;y<sh.length;y++) for (let x=0;x<sh[0].length;x++) {
      if (!sh[y][x]) continue;
      const px = gx + x, py = gy + y;
      if (px<0 || px>=W || py<0 || py>=H) return true;
      if (grid[py][px] !== EMPTY) return true;
    }
    return false;
  }

  function lockPiece() {
  const sh = current.shape;
  for (let y=0;y<sh.length;y++) for (let x=0;x<sh[0].length;x++) {
    if (sh[y][x]) grid[current.y + y][current.x + x] = BLOCK;
  }

  let lines = 0;
  for (let y = H - 1; y >= 0; y--) {
    if (grid[y].every(c => c !== EMPTY)) {
      grid.splice(y, 1);
      grid.unshift(Array.from({ length: W }, () => EMPTY));
      lines++;
      y++;
    }
  }

  if (lines > 0) {
    score += lines * 100;
    speed = Math.max(150, speed - lines * 10);
    animations.confetti?.({ duration: 600, count: 30 }).catch(() => {});
  }
}


  function spawnPiece() {
    const idx = Math.floor(Math.random() * TETROMINOES.length);
    const base = TETROMINOES[idx];
    return { shape: base.shape, x: Math.floor((W - base.w)/2), y: 0, rot: 0 };
  }

  function render() {
    const out = grid.map(r => r.join(''));
    const tmp = out.map(s => s.split(''));
    const s = current.shape;
    for (let y=0;y<s.length;y++) for (let x=0;x<s[0].length;x++) {
      if (s[y][x]) {
        const px = current.x + x, py = current.y + y;
        if (py>=0 && py<H && px>=0 && px<W) tmp[py][px] = BLOCK;
      }
    }
    const header = `Tetris - Score: ${score}`.padEnd(W);
    renderFrame([header, ...tmp.map(r => r.join(''))]);
  }

  function onKey(k) {
    if (k === '\u0003') { running = false; } 
    if (k === 'a' || k === '\u001b[D') { 
      if (!collides(current, current.x -1, current.y)) current.x--;
    }
    if (k === 'd' || k === '\u001b[C') {
      if (!collides(current, current.x +1, current.y)) current.x++;
    }
    if (k === 's' || k === '\u001b[B') { 
      if (!collides(current, current.x, current.y +1)) current.y++;
    }
    if (k === 'w' || k === '\u001b[A') { 
      const rotated = rotate(current.shape);
      if (!collides(current, current.x, current.y, rotated)) current.shape = rotated;
    }
    if (k === ' ') { 
      while (!collides(current, current.x, current.y +1)) current.y++;
    }
  }

  stdin.on('data', onKey);

  while (running) {
    const now = Date.now();
    if (now - lastTick > speed) {
      lastTick = now;
      // tick down
      if (!collides(current, current.x, current.y +1)) current.y++;
      else {
        await lockPiece();
        current = spawnPiece();
        if (collides(current, current.x, current.y)) { running = false; break; }
      }
    }
    render();
    await sleep(50);
  }

  stdin.removeListener('data', onKey);
  try { stdin.setRawMode(false); } catch(e){}
  showCursor();

  await animations.shake?.('Game Over!', { magnitude: 2 }).catch(()=>{});
  await animations.typeOut?.(`Final score: ${score}`, 30).catch(()=>{});
  console.log('\nReturning to menu...\n');
  await sleep(700);
}
