/**
 * ship.js
 * -------
 * Spaceship state, movement, and neon blue rendering.
 */

export function createShip(canvasWidth, canvasHeight) {
  return {
    x: canvasWidth / 2,
    y: canvasHeight - 55,
    width: 40,
    height: 44,
    speed: 6,
  };
}

export function updateShip(ship, input, canvasWidth) {
  if (input.left) {
    ship.x -= ship.speed;
  }
  if (input.right) {
    ship.x += ship.speed;
  }

  const halfWidth = ship.width / 2;
  if (ship.x < halfWidth) {
    ship.x = halfWidth;
  } else if (ship.x > canvasWidth - halfWidth) {
    ship.x = canvasWidth - halfWidth;
  }
}

export function drawShip(ctx, ship) {
  const halfW = ship.width / 2;
  const halfH = ship.height / 2;

  ctx.save();
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 12;
  ctx.strokeStyle = '#38bdf8';
  ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 2.5;

  // Main triangular hull
  ctx.beginPath();
  ctx.moveTo(ship.x, ship.y - halfH);
  ctx.lineTo(ship.x - halfW, ship.y + halfH);
  ctx.lineTo(ship.x, ship.y + halfH - 10);
  ctx.lineTo(ship.x + halfW, ship.y + halfH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cockpit accent
  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.arc(ship.x, ship.y + 2, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
