import readline from 'readline';
import { animations } from '../../ui/animations.js';
import { sleep } from '../../core/utils.js';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function ask(q) { return new Promise(res => rl.question(q, a => res(a.trim().toLowerCase()))); }

export async function playRPS() {
  console.log('Rock, Paper, Scissors — best of 3. Type r, p, or s.');
  let player = 0, bot = 0;
  while (player < 2 && bot < 2) {
    const a = await ask('Your move (r/p/s or q to quit): ');
    if (a === 'q') break;
    if (!['r','p','s'].includes(a)) { console.log('Invalid. Use r, p, or s.'); continue; }
    const moves = { r: 'Rock', p: 'Paper', s: 'Scissors' };
    const botMove = ['r','p','s'][Math.floor(Math.random()*3)];
    console.log(`You: ${moves[a]}  —  Bot: ${moves[botMove]}`);
    const res = determine(a, botMove);
    if (res === 1) { player++; await animations.confetti?.({ duration: 200, count: 12 }).catch(()=>{}); console.log('You win this round!'); }
    else if (res === -1) { bot++; await animations.shake?.('Ouch!', { magnitude: 1 }).catch(()=>{}); console.log('Bot wins this round.'); }
    else { console.log("It's a tie."); }
    console.log(`Score — You: ${player} | Bot: ${bot}\n`);
  }
  if (player > bot) { await animations.typeOut?.('You won the match! 🎉', 40).catch(()=>{}); }
  else if (bot > player) { await animations.typeOut?.('You lost the match. Try again!', 40).catch(()=>{}); }
  else { console.log('Match ended.'); }
  await sleep(600);
}

function determine(a,b) {
  if (a === b) return 0;
  if (a === 'r' && b === 's') return 1;
  if (a === 's' && b === 'p') return 1;
  if (a === 'p' && b === 'r') return 1;
  return -1;
}
