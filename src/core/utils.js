export const ESC = '\u001b[';
export function clearLine() { process.stdout.write(ESC + '2K' + '\r'); }
export function moveCursorHome() { process.stdout.write(ESC + 'H'); }
export function hideCursor() { process.stdout.write(ESC + '?25l'); }
export function showCursor() { process.stdout.write(ESC + '?25h'); }
export function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
