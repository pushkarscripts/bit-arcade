import readline from 'readline';
import { sleep } from '../core/utils.js';
import { animations } from '../ui/animations.js';

import { playSnake } from '../games/snake/index.js';
import { playWordle } from '../games/wordle/index.js';
import { playTetris } from '../games/tetris/index.js';
import { playSpaceInvaders } from '../games/space-invaders/index.js';
import { playRPS } from '../games/rps/index.js';
import { play2048 } from '../games/2048/index.js';
import { playPong } from '../games/pong/index.js';
import { playAsciiRacer } from '../games/ascii-racer/index.js';

function ensureCookedMode() {
  try {
    if (process.stdin && typeof process.stdin.setRawMode === 'function' && process.stdin.isRaw) {
      try { process.stdin.setRawMode(false); } catch (e) {}
    }
  } catch (e) {}
}

function createReadline() {
  ensureCookedMode();
  return readline.createInterface({ input: process.stdin, output: process.stdout });
}

function question(rl, q) {
  return new Promise((res) => rl.question(q, (a) => res(a)));
}

async function showHelp() {
  const helpLines = [
    'Bit-Arcade by pushkarscripts — Help',
    '',
    'Controls (general):',
    '  - Use arrow keys or a/d/w/s depending on game.',
    '  - Press q or Ctrl+C to quit a game.',
    '',
    'Menu shortcuts:',
    '  h  Show this help',
    '  q  Quit Bit-Arcade',
    '',
    'Have fun!'
  ];
  try {
    await animations.typeOut?.('Opening help...', 30).catch(()=>{});
  } catch {}
  console.log(helpLines.join('\n'));
  await sleep(600);
}

export async function mainMenu() {
  const rl = createReadline();

  console.clear();
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║              Bit-Arcade by pushkarscripts              ║');
  console.log('╠════════════════════════════════════════════════════════╣');
  console.log('║  A tiny, animated arcade suite for your terminal.      ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  try {
    await animations.slideIn?.('Welcome to Bit-Arcade!', { direction: 'left', duration: 420 }).catch(()=>{});
  } catch (e) {}

  let running = true;
  while (running) {
    console.log('\nSelect a game:\n');
    console.log('  1) Snake');
    console.log('  2) Wordle (mini)');
    console.log('  3) Tetris');
    console.log('  4) Space Invaders');
    console.log('  5) Rock Paper Scissors');
    console.log('  6) 2048');
    console.log('  7) Pong');
    console.log('  8) ASCII Racer');
    console.log('\n  h) Help    q) Quit\n');

    let choice = (await question(rl, '> ')).trim();

    if (choice.length > 1) choice = choice[0];

    try {
      switch (choice) {
        case '1':
          await animations.slideIn?.('Loading Snake...', { duration: 220 }).catch(()=>{});
          await playSnake();
          break;
        case '2':
          await animations.slideIn?.('Loading Wordle...', { duration: 220 }).catch(()=>{});
          rl.pause?.();
          await playWordle();
          break;
        case '3':
          await animations.slideIn?.('Loading Tetris...', { duration: 220 }).catch(()=>{});
          await playTetris();
          break;
        case '4':
          await animations.slideIn?.('Loading Space Invaders...', { duration: 220 }).catch(()=>{});
          await playSpaceInvaders();
          break;
        case '5':
          await animations.slideIn?.('Loading Rock Paper Scissors...', { duration: 220 }).catch(()=>{});
          await playRPS();
          break;
        case '6':
          await animations.slideIn?.('Loading 2048...', { duration: 220 }).catch(()=>{});
          await play2048();
          break;
        case '7':
          await animations.slideIn?.('Loading Pong...', { duration: 220 }).catch(()=>{});
          await playPong();
          break;
        case '8':
          await animations.slideIn?.('Loading ASCII Racer...', { duration: 220 }).catch(()=>{});
          await playAsciiRacer();
          break;
        case 'h':
        case 'H':
          await showHelp();
          break;
        case 'q':
        case 'Q':
          running = false;
          break;
        default:
          console.log('Invalid option. Try 1..8, h, or q.');
      }
    } catch (err) {
      console.error('Game error:', err && err.message ? err.message : err);
    }
    
    await sleep(120);
    ensureCookedMode();
  }

  try {
    await animations.marquee?.('Thanks for playing Bit-Arcade — see you soon!', { speed: 30, loop: false, padding: 4 }).catch(()=>{});
  } catch (e) {}

  rl.close();
}
