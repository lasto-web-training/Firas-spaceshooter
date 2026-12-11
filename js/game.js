/**
 * game.js
 * -------
 * Main entry point, game loop, meteors, collisions, score, lives, and Game Over.
 */

import { createShip, updateShip, drawShip } from './ship.js';
import { createLaserManager } from './laser.js';
import { createMeteorManager } from './meteor.js';
import { checkCollisions } from './collision.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const scoreValue = document.getElementById('scoreValue');
const finalScoreValue = document.getElementById('finalScoreValue');
const hearts = document.querySelectorAll('#livesContainer .heart');

const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');
const btnShoot = document.getElementById('btnShoot');

const stars = Array.from({ length: 70 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  radius: Math.random() * 1.5 + 0.5,
  alpha: Math.random() * 0.6 + 0.4,
}));

const input = {
  left: false,
  right: false,
  shoot: false,
};

const ship = createShip(canvas.width, canvas.height);
const laserManager = createLaserManager();
const meteorManager = createMeteorManager(canvas.width, canvas.height);

let isPlaying = false;
let score = 0;
let lives = 3;
let lastSpawnTime = 0;
const SPAWN_INTERVAL_MS = 1400;

function updateHUD() {
  scoreValue.textContent = String(score);
  hearts.forEach((heart, index) => {
    heart.classList.toggle('lost', index >= lives);
  });
}

function triggerGameOver() {
  isPlaying = false;
  finalScoreValue.textContent = String(score);
  gameOverScreen.classList.remove('hidden');
}

function resetGame() {
  score = 0;
  lives = 3;
  ship.x = canvas.width / 2;
  laserManager.lasers.length = 0;
  meteorManager.reset();
  lastSpawnTime = performance.now();
  updateHUD();
}

function drawBackground() {
  ctx.fillStyle = '#050811';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const star of stars) {
    ctx.fillStyle = `rgba(226, 232, 240, ${star.alpha})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function fireLaser() {
  if (!isPlaying) return;
  laserManager.shoot(ship.x, ship.y - ship.height / 2);
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    input.left = true;
  } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    input.right = true;
  } else if (e.code === 'Space') {
    e.preventDefault();
    input.shoot = true;
    fireLaser();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    input.left = false;
  } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    input.right = false;
  } else if (e.code === 'Space') {
    input.shoot = false;
  }
});

function bindHoldButton(element, key) {
  const start = (e) => {
    e.preventDefault();
    input[key] = true;
  };
  const end = (e) => {
    e.preventDefault();
    input[key] = false;
  };
  element.addEventListener('pointerdown', start);
  element.addEventListener('pointerup', end);
  element.addEventListener('pointerleave', end);
  element.addEventListener('pointercancel', end);
}

bindHoldButton(btnLeft, 'left');
bindHoldButton(btnRight, 'right');

btnShoot.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  input.shoot = true;
  fireLaser();
});

btnShoot.addEventListener('pointerup', (e) => {
  e.preventDefault();
  input.shoot = false;
});

canvas.addEventListener('pointerdown', () => {
  fireLaser();
});

function gameLoop(timestamp) {
  if (!isPlaying) return;

  if (input.shoot) {
    fireLaser();
  }

  if (timestamp - lastSpawnTime >= SPAWN_INTERVAL_MS) {
    meteorManager.spawn();
    lastSpawnTime = timestamp;
  }

  updateShip(ship, input, canvas.width);
  laserManager.update();
  meteorManager.update();

  checkCollisions({
    ship,
    lasers: laserManager.lasers,
    meteors: meteorManager.meteors,
    onLaserHitMeteor: (laserIndex, meteorIndex) => {
      laserManager.lasers.splice(laserIndex, 1);
      score += meteorManager.hitMeteor(meteorIndex);
      updateHUD();
    },
    onMeteorHitShip: (meteorIndex) => {
      meteorManager.meteors.splice(meteorIndex, 1);
      lives -= 1;
      updateHUD();
      if (lives <= 0) {
        triggerGameOver();
      }
    },
  });

  drawBackground();
  laserManager.draw(ctx);
  meteorManager.draw(ctx);
  drawShip(ctx, ship);

  if (isPlaying) {
    requestAnimationFrame(gameLoop);
  }
}

startBtn.addEventListener('click', () => {
  startScreen.classList.add('hidden');
  resetGame();
  isPlaying = true;
  requestAnimationFrame(gameLoop);
});

restartBtn.addEventListener('click', () => {
  gameOverScreen.classList.add('hidden');
  resetGame();
  isPlaying = true;
  requestAnimationFrame(gameLoop);
});

drawBackground();
drawShip(ctx, ship);
