/**
 * game.js
 * -------
 * Main entry point, game loop, meteors, collisions, score, lives, and Game Over.
 */

import { createShip, updateShip, drawShip } from './ship.js?v=20261213-7';
import { createLaserManager } from './laser.js?v=20261213-7';
import { createMeteorManager } from './meteor.js?v=20261213-7';
import { checkCollisions } from './collision.js?v=20261213-7';
import { createEffectsManager } from './effects.js?v=20261213-7';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const scoreValue = document.getElementById('scoreValue');
const finalScoreValue = document.getElementById('finalScoreValue');
const powerBadge = document.getElementById('powerBadge');
const powerProgressText = document.getElementById('powerProgressText');
const powerBarFill = document.getElementById('powerBarFill');
const hearts = document.querySelectorAll('#livesContainer .heart');

const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');
const btnShoot = document.getElementById('btnShoot');

const dbgStatus = document.getElementById('dbgStatus');
const dbgMouseX = document.getElementById('dbgMouseX');
const dbgCanvasX = document.getElementById('dbgCanvasX');
const dbgShipX = document.getElementById('dbgShipX');
const dbgClick = document.getElementById('dbgClick');
const dbgEvent = document.getElementById('dbgEvent');
const dbgLasers = document.getElementById('dbgLasers');
const dbgErrors = document.getElementById('dbgErrors');

const debugState = {
  status: 'Waiting',
  mouseX: '-',
  canvasX: '-',
  leftClick: 'Released',
  lastEvent: 'None',
  error: 'None',
};

function updateDebugPanel() {
  if (!dbgStatus) return;
  dbgStatus.textContent = debugState.status;
  dbgMouseX.textContent = debugState.mouseX;
  dbgCanvasX.textContent = debugState.canvasX;
  dbgShipX.textContent = ship.x.toFixed(1);
  dbgClick.textContent = debugState.leftClick;
  dbgEvent.textContent = debugState.lastEvent;
  dbgLasers.textContent = String(laserManager.lasers.length);
  dbgErrors.textContent = debugState.error;
  dbgErrors.classList.toggle('has-error', debugState.error !== 'None');
}

window.addEventListener('error', (e) => {
  debugState.error = e.message || 'Runtime error';
  updateDebugPanel();
});

window.addEventListener('unhandledrejection', (e) => {
  debugState.error = (e.reason && e.reason.message) || String(e.reason || 'Promise rejection');
  updateDebugPanel();
});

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
  targetX: null,
};

const ship = createShip(canvas.width, canvas.height);
const laserManager = createLaserManager();
const meteorManager = createMeteorManager(canvas.width, canvas.height);
const effects = createEffectsManager();

const POWER_KILLS_REQUIRED = 5;
const POWER_DURATION_MS = 10000;

let isPlaying = false;
let score = 0;
let lives = 3;
let powerKills = 0;
let powerActive = false;
let powerRemainingMs = 0;
let lastFrameTime = 0;
let lastSpawnTime = 0;
const SPAWN_INTERVAL_MS = 1400;

function updateHUD() {
  scoreValue.textContent = String(score);
  if (powerBadge && powerProgressText && powerBarFill) {
    powerBadge.textContent = powerActive ? 'POWER ACTIVE' : 'POWER';
    powerBadge.classList.toggle('active', powerActive);
    if (powerActive) {
      const secLeft = (Math.max(0, powerRemainingMs) / 1000).toFixed(1);
      powerProgressText.textContent = `${secLeft}s`;
      powerBarFill.style.width = `${Math.max(0, Math.min(100, (powerRemainingMs / POWER_DURATION_MS) * 100))}%`;
    } else {
      powerProgressText.textContent = `${powerKills}/${POWER_KILLS_REQUIRED}`;
      powerBarFill.style.width = `${Math.max(0, Math.min(100, (powerKills / POWER_KILLS_REQUIRED) * 100))}%`;
    }
  }
  hearts.forEach((heart, index) => {
    heart.classList.toggle('lost', index >= lives);
  });
}

function triggerGameOver() {
  isPlaying = false;
  debugState.status = 'Game Over';
  debugState.leftClick = 'Released';
  input.left = false;
  input.right = false;
  input.shoot = false;
  input.targetX = null;
  finalScoreValue.textContent = String(score);
  gameOverScreen.classList.remove('hidden');
  updateDebugPanel();
}

function resetGame() {
  score = 0;
  lives = 3;
  powerKills = 0;
  powerActive = false;
  powerRemainingMs = 0;
  lastFrameTime = performance.now();
  debugState.leftClick = 'Released';
  input.left = false;
  input.right = false;
  input.shoot = false;
  input.targetX = null;
  ship.x = canvas.width / 2;
  laserManager.lasers.length = 0;
  meteorManager.reset();
  effects.reset();
  lastSpawnTime = performance.now();
  updateHUD();
  updateDebugPanel();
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
  laserManager.shoot(ship.x, ship.y - ship.height / 2, {
    triple: powerActive,
    powered: powerActive,
  });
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

function getCanvasXFromClientX(clientX) {
  const rect = canvas.getBoundingClientRect();
  const innerWidth = canvas.clientWidth || rect.width;
  if (innerWidth <= 0) return null;
  const rawX = ((clientX - rect.left - canvas.clientLeft) / innerWidth) * canvas.width;
  return Math.max(0, Math.min(canvas.width, rawX));
}

window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  const canvasX = getCanvasXFromClientX(e.clientX);
  debugState.mouseX = `${Math.round(e.clientX)}px`;
  debugState.canvasX = canvasX !== null ? `${canvasX.toFixed(1)}px` : '-';
  debugState.lastEvent = `pointermove (${e.pointerType || 'mouse'})`;

  if (isPlaying && canvasX !== null) {
    input.targetX = canvasX;
  }
  updateDebugPanel();
});

canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') {
    if (isPlaying) fireLaser();
    return;
  }
  if (e.button !== 0) return;

  const canvasX = getCanvasXFromClientX(e.clientX);
  debugState.mouseX = `${Math.round(e.clientX)}px`;
  debugState.canvasX = canvasX !== null ? `${canvasX.toFixed(1)}px` : '-';
  debugState.lastEvent = 'pointerdown (left)';

  if (!isPlaying) {
    updateDebugPanel();
    return;
  }

  if (canvasX !== null) {
    input.targetX = canvasX;
  }
  input.shoot = true;
  debugState.leftClick = 'Pressed';
  fireLaser();
  updateDebugPanel();
});

function stopMouseShoot(eventLabel) {
  input.shoot = false;
  debugState.leftClick = 'Released';
  debugState.lastEvent = eventLabel;
  updateDebugPanel();
}

window.addEventListener('pointerup', (e) => {
  if (e.pointerType === 'touch') return;
  if (e.button === 0 || input.shoot) {
    stopMouseShoot('pointerup (left)');
  }
});

window.addEventListener('pointercancel', () => {
  stopMouseShoot('pointercancel');
});

window.addEventListener('blur', () => {
  input.left = false;
  input.right = false;
  stopMouseShoot('window blur');
});

function gameLoop(timestamp) {
  if (!isPlaying) return;

  const dtMs = lastFrameTime > 0 ? Math.min(100, Math.max(0, timestamp - lastFrameTime)) : 16.67;
  lastFrameTime = timestamp;

  if (powerActive) {
    powerRemainingMs -= dtMs;
    if (Math.random() < 0.45) {
      effects.spawnElectricSpark(ship.x, ship.y);
    }
    if (powerRemainingMs <= 0) {
      powerActive = false;
      powerRemainingMs = 0;
      powerKills = 0;
    }
  }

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
  effects.update(dtMs);

  checkCollisions({
    ship,
    lasers: laserManager.lasers,
    meteors: meteorManager.meteors,
    onLaserHitMeteor: (laserIndex, meteorIndex) => {
      const target = meteorManager.meteors[meteorIndex];
      const hitX = target ? target.x : ship.x;
      const hitY = target ? target.y : ship.y;
      const hitSize = target ? target.size : 'small';
      laserManager.lasers.splice(laserIndex, 1);
      score += meteorManager.hitMeteor(meteorIndex);
      effects.spawnExplosion(hitX, hitY, hitSize);

      if (!powerActive) {
        powerKills += 1;
        if (powerKills >= POWER_KILLS_REQUIRED) {
          powerKills = POWER_KILLS_REQUIRED;
          powerActive = true;
          powerRemainingMs = POWER_DURATION_MS;
          effects.showBanner('POWER ACTIVE!', '#38bdf8', 1800);
        }
      }
      updateHUD();
    },
    onMeteorHitShip: (meteorIndex) => {
      meteorManager.meteors.splice(meteorIndex, 1);
      lives -= 1;
      effects.spawnExplosion(ship.x, ship.y, 'large');
      updateHUD();
      if (lives <= 0) {
        triggerGameOver();
      }
    },
  });

  drawBackground();
  laserManager.draw(ctx);
  meteorManager.draw(ctx);
  drawShip(ctx, ship, powerActive);
  effects.draw(ctx, canvas.width);
  updateHUD();
  updateDebugPanel();

  if (isPlaying) {
    requestAnimationFrame(gameLoop);
  }
}

startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  startScreen.classList.add('hidden');
  resetGame();
  isPlaying = true;
  debugState.status = 'Playing';
  updateDebugPanel();
  requestAnimationFrame(gameLoop);
});

restartBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  gameOverScreen.classList.add('hidden');
  resetGame();
  isPlaying = true;
  debugState.status = 'Playing';
  updateDebugPanel();
  requestAnimationFrame(gameLoop);
});

drawBackground();
drawShip(ctx, ship);
updateDebugPanel();
