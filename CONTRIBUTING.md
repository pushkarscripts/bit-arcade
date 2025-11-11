# 🧩 Contributing to Bit-Arcade

First off, thank you for taking the time to contribute! 💙  
Bit-Arcade thrives on open collaboration — whether it's fixing a bug, improving a game, or adding a new one.

---

## 🧰 Getting Started

### 1️⃣ Fork & Clone
```bash
git clone https://github.com/pushkarscripts/bit-arcade.git
cd bit-arcade
npm install
````

### 2️⃣ Run Locally

```bash
npm run start
# or test globally before publish
npm link
bit-arcade
```

---

## 🧱 Project Structure

```
bit-arcade/
├── bin/                # CLI entrypoint
├── src/
│   ├── cli/            # Menu and UI
│   ├── core/           # Utils, renderer, helpers
│   ├── games/          # Game implementations
│   └── ui/             # Animations and styling
├── package.json
└── README.md
```

Each game is inside `src/games/<game-name>/index.js` and exports an async `play<CapitalizedName>()`.

---

## 🧠 Code Style

* Use **ESM (`import/export`)** syntax.
* Use **async/await** (no callback hell).
* Keep games modular — each game has its own file.
* Prefer **readable** over clever code.
* Keep the terminal experience smooth — no unnecessary logs.

---

## 🧩 Adding a New Game

1. Create a new folder under `src/games/`:

   ```
   src/games/my-new-game/index.js
   ```
2. Export a main function:

   ```js
   export async function playMyNewGame() {
     // your logic
   }
   ```
3. Add it to the menu in `src/cli/menu.js`.

---

## 🧪 Testing

Run locally with:

```bash
npm run start
```

If your game needs raw input, test it in a full terminal (not inside VS Code’s limited shell).

---

## 🧾 Commit Style

Use short, descriptive commit messages:

```
feat: add pong game
fix: prevent duplicate key input
docs: update README for v1.0.0
```

---

## 🚀 Publishing

Push changes to `main` and tag releases:

```bash
git tag v1.0.1
git push origin v1.0.1
```

Then publish:

```bash
npm publish --access public
```

---

## 💬 Need Help?

* File an issue on GitHub
* Tag @pushkarscripts for questions

Thank you for making Bit-Arcade awesome! 💫
