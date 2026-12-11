# Space Shooter — GitHub Practical Project

A simple 2D Space Shooter game inspired by classic *Asteroids*, built with **HTML5, CSS, Vanilla JavaScript, and HTML5 Canvas**.

> **Training Objective:** Practice Git, GitHub, branch management, pull requests, code review, merge conflicts, and team collaboration.

---

## Project Structure

```text
space-shooter/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── game.js        # Game loop, state management, HUD & UI overlays
│   ├── ship.js        # Spaceship state, movement, keyboard/touch input, rendering
│   ├── laser.js       # Laser spawning, movement, rendering, cooldown
│   ├── meteor.js      # Meteor spawning, movement, splitting, rendering
│   └── collision.js   # Laser-meteor & meteor-ship collision detection
├── assets/
├── docs/
│   └── GITHUB_ISSUES.md
└── README.md
```

---

## Module Responsibilities & Interfaces

| Module | Branch | Responsibilities | Key Exports |
| :--- | :--- | :--- | :--- |
| `js/game.js` | `main` (foundation) | Canvas setup, game state (`start`, `playing`, `gameover`), HUD, game loop | Entry point |
| `js/ship.js` | `feat/ship-and-lasers` | Spaceship state, left/right movement, keyboard & mobile touch controls, rendering | `createShip`, `updateShip`, `drawShip` |
| `js/laser.js` | `feat/ship-and-lasers`, `fix/bullet-cooldown` | Laser creation, upward movement, off-screen cleanup, 300ms cooldown | `createLaserManager` |
| `js/meteor.js` | `feat/splitting-meteors` | Meteor spawning, movement, splitting large meteors into 2 small ones, rendering | `createMeteorManager` |
| `js/collision.js` | `feat/splitting-meteors` | Detect laser-meteor and meteor-ship collisions, trigger score/life callbacks | `checkCollisions` |

---

## Development Roadmap

1. **Phase 1 — Planning:** Define requirements, prepare repository structure, create GitHub Issues. *(Current Stage)*
2. **Phase 2 — Design:** Prepare gameplay UI mockup, ship/meteor/laser visuals, Start & Game Over screens. *(Foundation ready)*
3. **Phase 3 — Feature Development:**
   - `feat/ship-and-lasers`: Spaceship movement, controls, and laser shooting.
   - `feat/splitting-meteors`: Meteor spawning, splitting, collision, score, lives, and Game Over.
4. **Phase 4 — Bug Fixing:**
   - `fix/bullet-cooldown`: Enforce a 300ms shooting cooldown (created **after** `feat/ship-and-lasers` is merged into `main`).
5. **Phase 5 — Integration:** Open Pull Requests, conduct code reviews, resolve any merge conflicts, and merge into `main`.
6. **Phase 6 — Testing:** Verify desktop & mobile controls, shooting cooldown, meteor splitting, score, lives, and restart flow.
7. **Phase 7 — Deployment:** Deploy via GitHub Pages and finalize documentation.

---

## Branch Development & Integration Workflow

1. **Create a branch from `main`:**
   ```bash
   git checkout main
   git pull origin main
   git checkout -b <branch-name>
   ```
2. **Develop & commit:** Keep changes focused on your branch's assigned modules.
3. **Push & open a Pull Request (PR):**
   ```bash
   git push -u origin <branch-name>
   ```
   Link the PR to its corresponding GitHub Issue (see [docs/GITHUB_ISSUES.md](docs/GITHUB_ISSUES.md)).
4. **Code Review & Merge:** At least one teammate reviews the PR. Resolve any merge conflicts locally if `main` has moved ahead, then merge into `main`.
5. **Sequential dependency:** `fix/bullet-cooldown` must be branched from `main` **after** `feat/ship-and-lasers` is merged.
