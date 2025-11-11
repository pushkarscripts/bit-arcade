import { hideCursor, showCursor, sleep } from '../../core/utils.js';
import { renderFrame } from '../../core/renderer.js';
import { animations } from '../../ui/animations.js';

const WIDTH = 24;
const HEIGHT = 12;

export async function playSnake() {
  hideCursor();
  const stdin = process.stdin;
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding('utf8');

  let dir = 'R';
  let snake = [{ x: 4, y: 6 }, { x: 3, y: 6 }, { x: 2, y: 6 }];
  let apple = placeApple(snake);
  let running = true;
  let score = 0;
  let speed = 120;

  function onKey(key) {
    if (key === '\u0003') { running = false; } // ctrl-c
    if (key === 'w' || key === 'W' || key === '\u001b[A') dir = 'U';
    if (key === 's' || key === 'S' || key === '\u001b[B') dir = 'D';
    if (key === 'a' || key === 'A' || key === '\u001b[D') dir = 'L';
    if (key === 'd' || key === 'D' || key === '\u001b[C') dir = 'R';
  }

  stdin.on('data', onKey);

  while (running) {
    const head = { ...snake[0] };
    if (dir === 'R') head.x++;
    if (dir === 'L') head.x--;
    if (dir === 'U') head.y--;
    if (dir === 'D') head.y++;

    if (head.x < 0 || head.x >= WIDTH || head.y < 0 || head.y >= HEIGHT) {
      running = false;
      break;
    }

    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      running = false;
      break;
    }

    snake.unshift(head);

    if (head.x === apple.x && head.y === apple.y) {
      score += 10;
      apple = placeApple(snake);
      speed = Math.max(50, speed - 6);
    } else {
      snake.pop();
    }

    const grid = Array.from({ length: HEIGHT }, () => Array.from({ length: WIDTH }, () => ' '));
    for (const s of snake) grid[s.y][s.x] = '█';
    grid[apple.y][apple.x] = '●';

    const header = `Score: ${score}`.padEnd(WIDTH);
    renderFrame([header, ...grid.map(r => r.join(''))]);

    await sleep(speed);
  }

  stdin.removeListener('data', onKey);
  try { stdin.setRawMode(false); } catch (e) {}
  showCursor();

  await animations.shake?.('Game Over!', { magnitude: 2 }).catch(()=>{});
  if (animations.typeOut) await animations.typeOut(`Your score: ${score}`, 40).catch(()=>{});
  if (animations.confetti) await animations.confetti({ duration: 900, count: 40 }).catch(()=>{});
  console.log('\nReturning to menu...\n');
  await sleep(700);
  return;
}

function placeApple(snake) {
  while (true) {
    const x = Math.floor(Math.random() * WIDTH);
    const y = Math.floor(Math.random() * HEIGHT);
    if (!snake.some(s => s.x === x && s.y === y)) return { x, y };
  }
}
