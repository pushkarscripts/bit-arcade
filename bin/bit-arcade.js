#!/usr/bin/env node
import { mainMenu } from '../src/cli/menu.js';

(async () => {
  try {
    await mainMenu();
    process.exit(0);
  } catch (err) {
    console.error('Fatal error:', err && err.stack ? err.stack : err);
    process.exit(1);
  }
})();
