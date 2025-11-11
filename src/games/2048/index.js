import { hideCursor, showCursor, sleep } from '../../core/utils.js';
import { renderFrame } from '../../core/renderer.js';
import { animations } from '../../ui/animations.js';

const SIZE = 4;
const EMPTY = 0;

function makeGrid() {
  return Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => EMPTY));
}

function addRandom(grid) {
  const empties = [];
  for (let y=0;y<SIZE;y++) for (let x=0;x<SIZE;x++) if (grid[y][x] === EMPTY) empties.push({x,y});
  if (!empties.length) return false;
  const spot = empties[Math.floor(Math.random()*empties.length)];
  grid[spot.y][spot.x] = Math.random() < 0.9 ? 2 : 4;
  return true;
}

function clone(g) { return g.map(r => r.slice()); }

function transpose(g) {
  const out = makeGrid();
  for (let y=0;y<SIZE;y++) for (let x=0;x<SIZE;x++) out[x][y] = g[y][x];
  return out;
}

function reverseRows(g) {
  return g.map(r => r.slice().reverse());
}

function compressRow(row) {
  const newRow = row.filter(v => v !== EMPTY);
  for (let i=0;i<newRow.length-1;i++) {
    if (newRow[i] === newRow[i+1]) { newRow[i] *= 2; newRow[i+1] = EMPTY; i++; }
  }
  const final = newRow.filter(v => v !== EMPTY);
  while (final.length < SIZE) final.push(EMPTY);
  return final;
}

function moveLeft(grid) {
  let changed = false;
  const out = grid.map(row => {
    const r = compressRow(row);
    if (!changed && r.some((v,i)=>v !== row[i])) changed = true;
    return r;
  });
  return { grid: out, changed };
}

function moveRight(grid) {
  const rev = reverseRows(grid);
  const { grid: moved, changed } = moveLeft(rev);
  return { grid: reverseRows(moved), changed };
}

function moveUp(grid) {
  const t = transpose(grid);
  const { grid: moved, changed } = moveLeft(t);
  return { grid: transpose(moved), changed };
}

function moveDown(grid) {
  const t = transpose(grid);
  const { grid: moved, changed } = moveRight(t);
  return { grid: transpose(moved), changed };
}

function renderGrid(grid, score) {
  const rows = grid.map(r => r.map(v => (v === EMPTY ? ' . ' : String(v).padStart(3,' '))).map(c=>c).join(''));
  const header = `2048 - Score: ${score}`.padEnd(SIZE*3);
  return [header, ...rows.split('').length ? grid.map(r=>r.map(v => (v===0 ? ' . ' : String(v).padStart(3,' '))).map(rr => rr.join('')) ) : []];
}

export async function play2048() {
  hideCursor();
  let grid = makeGrid();
  addRandom(grid); addRandom(grid);
  let score = 0;
  let running = true;

  const stdin = process.stdin;
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding('utf8');

  function onKey(k) {
    if (k === '\u0003') running = false;
    let moved = { changed: false, grid: grid };
    if (k === 'a' || k === '\u001b[D') moved = moveLeft(grid);
    if (k === 'd' || k === '\u001b[C') moved = moveRight(grid);
    if (k === 'w' || k === '\u001b[A') moved = moveUp(grid);
    if (k === 's' || k === '\u001b[B') moved = moveDown(grid);
    if (moved.changed) {
      grid = moved.grid;
      addRandom(grid);
    }
  }

  stdin.on('data', onKey);

  while (running) {
    const rows = grid.map(r => r.map(v => (v === EMPTY ? ' . ' : String(v).padStart(3,' '))).join(''));
    const header = `2048 - Score: ${score}`.padEnd(SIZE*3);
    renderFrame([header, ...rows.map(r => r)]);
    // check game over: no moves
    const moves = [moveLeft(grid), moveRight(grid), moveUp(grid), moveDown(grid)];
    if (!moves.some(m => m.changed)) break;
    await sleep(120);
  }

  stdin.removeListener('data', onKey);
  try { stdin.setRawMode(false); } catch(e){}
  showCursor();

  await animations.typeOut?.('Game over — final board:', 30).catch(()=>{});
  await sleep(300);
  renderFrame([`Final Score: ${score}`, ...grid.map(r => r.map(v => (v === EMPTY ? ' . ' : String(v).padStart(3,' '))).join(''))]);
  await animations.confetti?.({ duration: 800, count: 50 }).catch(()=>{});
  console.log('\nReturning to menu...\n');
  await sleep(700);
}
