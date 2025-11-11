import { moveCursorHome } from './utils.js';
export function renderFrame(lines) {
  moveCursorHome();
  const out = lines.map(l => l.padEnd(process.stdout.columns || 80)).join('\n');
  process.stdout.write(out + '\n');
}
