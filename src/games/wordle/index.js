import readline from 'readline';
import { animations } from '../../ui/animations.js';
import { sleep } from '../../core/utils.js';

const WORDS = ['APPLE','BERRY','CRANE','FRAME','LIGHT','PLANT','TRACK','STONE','BRAVE','GHOST','SHINE','QUEST'];

const ANSI_RESET = '\u001b[0m';
const ANSI_GREEN_BG = '\u001b[42m\u001b[30m'; 
const ANSI_YELLOW_BG = '\u001b[43m\u001b[30m';
const ANSI_GRAY_BG = '\u001b[47m\u001b[30m';

function styleLetter(ch, status) {
  if (status === 'correct') return `${ANSI_GREEN_BG} ${ch} ${ANSI_RESET}`;
  if (status === 'present') return `${ANSI_YELLOW_BG} ${ch} ${ANSI_RESET}`;
  return `${ANSI_GRAY_BG} ${ch} ${ANSI_RESET}`;
}

export async function playWordle() {
  const target = WORDS[Math.floor(Math.random() * WORDS.length)];

  const stdin = process.stdin;
  let prevRaw = false;
  try {
    if (typeof stdin.isRaw === 'boolean') prevRaw = stdin.isRaw;
    if (stdin.isRaw) {
      try { stdin.setRawMode(false); } catch (e) { /* ignore if not supported */ }
    }
  } catch (e) {
  }

  const rl = readline.createInterface({ input: stdin, output: process.stdout });
  const ask = (q) => new Promise(res => rl.question(q, a => res(a.trim().toUpperCase())));

  console.log('Guess the 5-letter word. 6 tries. Press Enter after each guess.');

  for (let attempt = 1; attempt <= 6; attempt++) {
    let guess = await ask(`${attempt}> `);
    guess = guess.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0,5);
    if (guess.length !== 5) {
      console.log('Please enter exactly 5 alphabetic letters.');
      attempt--;
      continue;
    }

    await (animations.caret ? animations.caret(guess, { speed: 18, blinkTimes: 0 }) : Promise.resolve());

    const feedback = computeFeedback(guess, target);

    for (let i = 0; i < 5; i++) {
      const styledParts = [];
      for (let j = 0; j < 5; j++) {
        if (j <= i) styledParts.push(styleLetter(guess[j], feedback[j]));
        else styledParts.push(` ${guess[j]} `);
      }
      process.stdout.write('\u001b[2K\r' + styledParts.join(' '));
      await sleep(220);
    }
    process.stdout.write('\n');

    if (guess === target) {
      await animations.confetti?.({ duration: 900, count: 45 }).catch(()=>{});
      await animations.typeOut?.('Correct! You solved it!', 30).catch(()=>{});
      rl.close();
      try { if (prevRaw) stdin.setRawMode(true); } catch(e) {}
      await sleep(400);
      return;
    }
  }

  console.log(`Out of tries — the word was: ${target}`);
  rl.close();
  try { if (prevRaw) stdin.setRawMode(true); } catch(e) {}
  await sleep(600);
}

function computeFeedback(guess, target) {
  const res = Array(5).fill('absent');
  const t = target.split('');
  for (let i = 0; i < 5; i++) {
    if (guess[i] === t[i]) { res[i] = 'correct'; t[i] = null; }
  }
  for (let i = 0; i < 5; i++) {
    if (res[i] === 'correct') continue;
    const idx = t.indexOf(guess[i]);
    if (idx !== -1) { res[i] = 'present'; t[idx] = null; }
  }
  return res;
}
