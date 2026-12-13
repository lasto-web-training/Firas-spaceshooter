/**
 * game.js
 * -------
 * Main entry point, game loop, meteors, collisions, score, lives, and Game Over.
 */

import { createShip, updateShip, drawShip } from './ship.js?v=20261213-6';
import { createLaserManager } from './laser.js?v=20261213-6';
import { createMeteorManager } from './meteor.js?v=20261213-6';
import { checkCollisions } from './collision.js?v=20261213-4';
import { createEffectsManager } from './effects.js?v=20261213-4';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const scoreEl = document.querySelector('.hud-score');
const scoreValue = document.getElementById('scoreValue');
const highScoreValue = document.getElementById('highScoreValue');
const newHighBadge = document.getElementById('newHighBadge');
const comboBadge = document.getElementById('comboBadge');
const comboHits = document.getElementById('comboHits');
const comboBarFill = document.getElementById('comboBarFill');
const finalScoreValue = document.getElementById('finalScoreValue');
const finalHighScoreValue = document.getElementById('finalHighScoreValue');
const finalMeteorsValue = document.getElementById('finalMeteorsValue');
const finalBestComboValue = document.getElementById('finalBestComboValue');
const finalTimeValue = document.getElementById('finalTimeValue');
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
  targetX: null,
};

const ship = createShip(canvas.width, canvas.height);
const laserManager = createLaserManager();
const meteorManager = createMeteorManager(canvas.width, canvas.height);
const effects = createEffectsManager();

const HIGH_SCORE_KEY = 'space_shooter_high_score';
const COMBO_WINDOW_MS = 3000;
const SURVIVAL_BONUS_INTERVAL_SEC = 30;
const SURVIVAL_BONUS_POINTS = 500;

let isPlaying = false;
let score = 0;
let displayedScore = 0;
let highScore = loadHighScore();
let bestAtRunStart = highScore;
let newHighScoreShown = false;
let lives = 3;
let comboCount = 0;
let comboMultiplier = 1;
let comboRemainingMs = 0;
let highestCombo = 0;
let meteorsDestroyed = 0;
let survivalMs = 0;
let nextSurvivalBonusSec = SURVIVAL_BONUS_INTERVAL_SEC;
let lastFrameTime = 0;
let lastSpawnTime = 0;
let scorePopTimer = null;
const SPAWN_INTERVAL_MS = 1400;

function loadHighScore() {
  try {
    const saved = Number(localStorage.getItem(HIGH_SCORE_KEY));
    return Number.isFinite(saved) && saved > 0 ? Math.floor(saved) : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(value) {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(value));
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

function getComboMultiplier(hits) {
  if (hits >= 10) return 5;
  if (hits >= 5) return 3;
  if (hits >= 3) return 2;
  return 1;
}

function formatSurvivalTime(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function addScore(points) {
  if (points <= 0) return;
  score += points;

  if (scoreEl) {
    scoreEl.classList.add('score-pop');
    clearTimeout(scorePopTimer);
    scorePopTimer = setTimeout(() => scoreEl.classList.remove('score-pop'), 160);
  }

  if (score > highScore) {
    highScore = score;
    saveHighScore(highScore);
    if (!newHighScoreShown && bestAtRunStart > 0) {
      newHighScoreShown = true;
      newHighBadge.classList.remove('hidden');
      effects.showBanner('NEW HIGH SCORE!', '#fbbf24', 1800);
    }
  }
}

function resetCombo() {
  comboCount = 0;
  comboMultiplier = 1;
  comboRemainingMs = 0;
}

function updateHUD() {
  scoreValue.textContent = String(displayedScore);
  highScoreValue.textContent = String(highScore);
  comboBadge.textContent = `x${comboMultiplier}`;
  comboBadge.classList.toggle('active', comboMultiplier > 1);
  comboHits.textContent = `${comboCount} HIT${comboCount === 1 ? '' : 'S'}`;
  const pct = comboCount > 0 ? Math.max(0, Math.min(100, (comboRemainingMs / COMBO_WINDOW_MS) * 100)) : 0;
  comboBarFill.style.width = `${pct}%`;

  hearts.forEach((heart, index) => {
    heart.classList.toggle('lost', index >= lives);
  });
}

function triggerGameOver() {
  isPlaying = false;
  displayedScore = score;
  input.left = false;
  input.right = false;
  input.shoot = false;
  input.targetX = null;

  finalScoreValue.textContent = String(score);
  finalHighScoreValue.textContent = String(highScore);
  finalMeteorsValue.textContent = String(meteorsDestroyed);
  finalBestComboValue.textContent = highestCombo > 0 ? `${highestCombo} (x${getComboMultiplier(highestCombo)})` : '0';
  finalTimeValue.textContent = formatSurvivalTime(survivalMs);

  gameOverScreen.classList.remove('hidden');
  updateHUD();
}

function resetGame() {
  score = 0;
  displayedScore = 0;
  bestAtRunStart = highScore;
  newHighScoreShown = false;
  newHighBadge.classList.add('hidden');
  lives = 3;
  resetCombo();
  highestCombo = 0;
  meteorsDestroyed = 0;
  survivalMs = 0;
  nextSurvivalBonusSec = SURVIVAL_BONUS_INTERVAL_SEC;
  lastFrameTime = performance.now();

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

function getCanvasXFromClientX(clientX) {
  const rect = canvas.getBoundingClientRect();
  const innerWidth = canvas.clientWidth || rect.width;
  if (innerWidth <= 0) return null;
  const rawX = ((clientX - rect.left - canvas.clientLeft) / innerWidth) * canvas.width;
  return Math.max(0, Math.min(canvas.width, rawX));
}

window.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' || !isPlaying) return;
  const canvasX = getCanvasXFromClientX(e.clientX);
  if (canvasX !== null) {
    input.targetX = canvasX;
  }
});

canvas.addEventListener('pointerdown', (e) => {
  if (!isPlaying) return;
  if (e.pointerType === 'touch') {
    fireLaser();
    return;
  }
  if (e.button !== 0) return;
  const canvasX = getCanvasXFromClientX(e.clientX);
  if (canvasX !== null) {
    input.targetX = canvasX;
  }
  input.shoot = true;
  fireLaser();
});

window.addEventListener('pointerup', (e) => {
  if (e.pointerType === 'touch') return;
  if (e.button === 0 || input.shoot) {
    input.shoot = false;
  }
});

window.addEventListener('pointercancel', () => {
  input.shoot = false;
});

window.addEventListener('blur', () => {
  input.left = false;
  input.right = false;
  input.shoot = false;
});

function gameLoop(timestamp) {
  if (!isPlaying) return;

  const dtMs = lastFrameTime > 0 ? Math.min(100, Math.max(0, timestamp - lastFrameTime)) : 16.67;
  lastFrameTime = timestamp;

  survivalMs += dtMs;
  if (Math.floor(survivalMs / 1000) >= nextSurvivalBonusSec) {
    addScore(SURVIVAL_BONUS_POINTS);
    effects.showBanner(`+${SURVIVAL_BONUS_POINTS} SURVIVAL BONUS!`, '#38bdf8', 1600);
    nextSurvivalBonusSec += SURVIVAL_BONUS_INTERVAL_SEC;
  }

  if (comboCount > 0) {
    comboRemainingMs -= dtMs;
    if (comboRemainingMs <= 0) {
      resetCombo();
    }
  }

  if (displayedScore < score) {
    const step = Math.max(1, Math.ceil((score - displayedScore) * 0.25));
    displayedScore = Math.min(score, displayedScore + step);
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
      const hit = meteorManager.hitMeteor(meteorIndex);
      if (!hit) return;

      laserManager.lasers.splice(laserIndex, 1);
      meteorsDestroyed += 1;
      comboCount += 1;
      comboRemainingMs = COMBO_WINDOW_MS;
      comboMultiplier = getComboMultiplier(comboCount);
      highestCombo = Math.max(highestCombo, comboCount);

      const gained = hit.points * comboMultiplier;
      addScore(gained);

      effects.spawnExplosion(hit.x, hit.y, hit.size);
      const textColor = comboMultiplier >= 5 ? '#f472b6' : comboMultiplier >= 2 ? '#fbbf24' : '#34d399';
      effects.spawnFloatingText(
        hit.x,
        hit.y - 8,
        comboMultiplier > 1 ? `+${gained} x${comboMultiplier}` : `+${gained}`,
        textColor
      );

      if (comboCount === 3) {
        effects.showBanner('NICE SHOT! x2', '#34d399', 1300);
      } else if (comboCount === 5) {
        effects.showBanner('AMAZING! x3', '#fbbf24', 1400);
      } else if (comboCount === 10) {
        effects.showBanner('UNSTOPPABLE! x5', '#f472b6', 1600);
      }

      updateHUD();
    },
    onMeteorHitShip: (meteorIndex) => {
      const meteor = meteorManager.meteors[meteorIndex];
      if (!meteor || meteor.destroyed) return;
      meteor.destroyed = true;
      meteorManager.meteors.splice(meteorIndex, 1);
      resetCombo();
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
  drawShip(ctx, ship);
  effects.draw(ctx, canvas.width);
  updateHUD();

  if (isPlaying) {
    requestAnimationFrame(gameLoop);
  }
}

startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  startScreen.classList.add('hidden');
  resetGame();
  isPlaying = true;
  requestAnimationFrame(gameLoop);
});

restartBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  gameOverScreen.classList.add('hidden');
  resetGame();
  isPlaying = true;
  requestAnimationFrame(gameLoop);
});

drawBackground();
drawShip(ctx, ship);
updateHUD();
