import { hideCursor, showCursor, sleep } from '../../core/utils.js';
import { renderFrame } from '../../core/renderer.js';
import { animations } from '../../ui/animations.js';

const W = 48;
const H = 18;
const EMPTY = ' ';
const BALL = 'o';
const PADDLE = '|';
const WIN_SCORE = 7;
const FRAME_MS = 40;

export async function playPong() {
  hideCursor();
  let leftPaddleY = Math.floor(H / 2) - 1;
  let rightPaddleY = Math.floor(H / 2) - 1;
  const paddleH = 3;
  let ball = { x: Math.floor(W / 2), y: Math.floor(H / 2), vx: 1, vy: 0 };
  let scoreL = 0, scoreR = 0;
  let running = true;
  let pausedTicks = 0;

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
      if (k === 'o') rightPaddleY = Math.max(0, rightPaddleY - 1);
      if (k === 'l') rightPaddleY = Math.min(H - paddleH, rightPaddleY + 1);
    }
    stdin.on('data', onKey);

    function render() {
      const grid = Array.from({ length: H }, () => Array.from({ length: W }, () => EMPTY));
      for (let i = 0; i < paddleH; i++) {
        const ly = Math.min(H - 1, Math.max(0, leftPaddleY + i));
        const ry = Math.min(H - 1, Math.max(0, rightPaddleY + i));
        grid[ly][1] = PADDLE;
        grid[ry][W - 2] = PADDLE;
      }
      if (ball.y >= 0 && ball.y < H && ball.x >= 0 && ball.x < W) grid[ball.y][ball.x] = BALL;
      const header = `Pong  ${scoreL}:${scoreR}   (w/s or ↑/↓ to move, q to quit)`.padEnd(W);
      renderFrame([header, ...grid.map(r => r.join(''))]);
    }

    function aiMove() {
      const center = rightPaddleY + Math.floor(paddleH / 2);
      if (ball.x > W / 2) {
        if (ball.y < center) rightPaddleY = Math.max(0, rightPaddleY - 1);
        else if (ball.y > center) rightPaddleY = Math.min(H - paddleH, rightPaddleY + 1);
      } else {
        if (center < Math.floor(H/2)) rightPaddleY++;
        else if (center > Math.floor(H/2)) rightPaddleY--;
      }
    }

    async function doScore(isLeft) {
      pausedTicks = 6;
      render();
      await animations.typeOut?.(isLeft ? 'Point Left!' : 'Point Right!', 30).catch(()=>{});
      ball = { x: Math.floor(W/2), y: Math.floor(H/2), vx: isLeft ? -1 : 1, vy: 0 };
    }

    while (running) {
      const k = keyQueue;
      keyQueue = null;
      if (k === 'w' || k === '\u001b[A') leftPaddleY = Math.max(0, leftPaddleY - 1);
      if (k === 's' || k === '\u001b[B') leftPaddleY = Math.min(H - paddleH, leftPaddleY + 1);

      if (pausedTicks > 0) {
        pausedTicks--;
        render();
        await sleep(FRAME_MS);
        continue;
      }

      ball.x += ball.vx;
      ball.y += ball.vy;

      if (ball.y <= 0) { ball.y = 0; ball.vy *= -1; }
      if (ball.y >= H - 1) { ball.y = H - 1; ball.vy *= -1; }

      if (ball.x === 2) {
        if (ball.y >= leftPaddleY && ball.y < leftPaddleY + paddleH) {
          ball.vx = Math.abs(ball.vx);
          const rel = (ball.y - leftPaddleY) - Math.floor(paddleH / 2);
          ball.vy = rel; 
        }
      }

      if (ball.x === W - 3) {
        if (ball.y >= rightPaddleY && ball.y < rightPaddleY + paddleH) {
          ball.vx = -Math.abs(ball.vx);
          const rel = (ball.y - rightPaddleY) - Math.floor(paddleH / 2);
          ball.vy = rel;
        }
      }

      if (ball.x < 0) {
        scoreR++;
        await doScore(false);
      } else if (ball.x >= W) {
        scoreL++;
        await doScore(true);
      }

      aiMove();

      render();

      if (scoreL >= WIN_SCORE || scoreR >= WIN_SCORE) { running = false; break; }

      await sleep(FRAME_MS);
    }

    stdin.removeListener('data', onKey);
  } finally {
    try { stdin.setRawMode(false); } catch(e) {}
    try { stdin.pause(); } catch(e) {}
    showCursor();
  }

  const winner = scoreL > scoreR ? 'You (Left)' : (scoreR > scoreL ? 'Right (AI)' : 'Draw');
  await animations.confetti?.({ duration: 800, count: 40 }).catch(()=>{});
  await animations.typeOut?.(`Game over — Winner: ${winner}`, 40).catch(()=>{});
  console.log('\nReturning to menu...\n');
  await sleep(700);
}
