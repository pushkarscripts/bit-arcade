let flossum;
try {
  // prefer the package from node_modules
  flossum = (await import('flossum')).default;
} catch (err) {
  // Helpful runtime error so developers know how to fix it
  const msg = `
Bit-Arcade requires the "flossum" package (your terminal animation engine).

Fix options:
  1) Install a published flossum package:
     npm install flossum

  2) During local development (when flossum is in a sibling repo):
     cd ../path-to-flossum-repo
     npm link
     cd ../termarcade
     npm link flossum

After installing or linking, re-run Bit-Arcade.
Full error: ${err.message}
`;
  // throw an Error so the CLI exits fast and with instructions
  throw new Error(msg);
}

// Each wrapper calls flossum method if available and falls back gracefully
export const animations = {
  confetti: async (opts = {}) => flossum.confetti ? flossum.confetti(opts) : Promise.resolve(),
  slideIn: async (text, opts = {}) => flossum.slideIn ? flossum.slideIn(text, opts) : Promise.resolve(),
  fade: async (text, opts = {}) => flossum.fade ? flossum.fade(text, opts) : Promise.resolve(),
  shake: async (text, opts = {}) => flossum.shake ? flossum.shake(text, opts) : Promise.resolve(),
  flip: async (text, opts = {}) => flossum.flip ? flossum.flip(text, opts) : Promise.resolve(),
  marquee: async (text, opts = {}) => flossum.marquee ? flossum.marquee(text, opts) : Promise.resolve(),
  caret: async (text, opts = {}) => flossum.caret ? flossum.caret(text, opts) : Promise.resolve(),
  // keep compatibility: also export other common flossum methods if present
  typeOut: async (text, speed) => flossum.typeOut ? flossum.typeOut(text, speed) : Promise.resolve(),
  progressBar: async (opts) => flossum.progressBar ? flossum.progressBar(opts) : Promise.resolve()
};
