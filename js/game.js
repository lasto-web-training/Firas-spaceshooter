/**
 * game.js
 * -------
 * Main entry point, game loop, and desktop/mobile input handling.
 */

import { createShip, updateShip, drawShip } from './ship.js';
import { createLaserManager } from './laser.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('startScreen');
const startBtn = document.getElementById('startBtn');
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
let isPlaying = false;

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

// Keyboard controls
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

// Mobile touch & pointer controls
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

// Tap canvas to shoot on mobile/desktop
canvas.addEventListener('pointerdown', () => {
  fireLaser();
});

function gameLoop() {
  if (!isPlaying) return;

  if (input.shoot) {
    fireLaser();
  }

  updateShip(ship, input, canvas.width);
  laserManager.update();

  drawBackground();
  laserManager.draw(ctx);
  drawShip(ctx, ship);

  requestAnimationFrame(gameLoop);
}

startBtn.addEventListener('click', () => {
  startScreen.classList.add('hidden');
  isPlaying = true;
  requestAnimationFrame(gameLoop);
});

// Initial render behind Start screen
drawBackground();
drawShip(ctx, ship);
