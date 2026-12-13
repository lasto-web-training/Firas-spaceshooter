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
    input.targetX = null;
    ship.x -= ship.speed;
  } else if (input.right) {
    input.targetX = null;
    ship.x += ship.speed;
  } else if (typeof input.targetX === 'number') {
    const diff = input.targetX - ship.x;
    ship.x += Math.abs(diff) < 0.5 ? diff : diff * 0.28;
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
  const flicker = 0.85 + Math.sin(performance.now() * 0.03) * 0.15;

  ctx.save();
  ctx.translate(ship.x, ship.y);

  // Thruster flames (center + twin side thrusters)
  const drawFlame = (fx, fy, w, h) => {
    const grad = ctx.createLinearGradient(fx, fy, fx, fy + h * flicker);
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(0.4, '#38bdf8');
    grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(fx - w / 2, fy);
    ctx.lineTo(fx, fy + h * flicker);
    ctx.lineTo(fx + w / 2, fy);
    ctx.closePath();
    ctx.fill();
  };

  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 14;
  drawFlame(-9, halfH - 4, 6, 15);
  drawFlame(9, halfH - 4, 6, 15);
  drawFlame(0, halfH - 2, 9, 20);

  // Outer swept wings
  const wingGrad = ctx.createLinearGradient(-halfW, 0, halfW, 0);
  wingGrad.addColorStop(0, '#1e293b');
  wingGrad.addColorStop(0.5, '#64748b');
  wingGrad.addColorStop(1, '#1e293b');

  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -halfH);
  ctx.lineTo(-halfW - 4, halfH - 4);
  ctx.lineTo(-halfW + 6, halfH + 2);
  ctx.lineTo(-7, halfH - 7);
  ctx.lineTo(0, halfH - 2);
  ctx.lineTo(7, halfH - 7);
  ctx.lineTo(halfW - 6, halfH + 2);
  ctx.lineTo(halfW + 4, halfH - 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner metallic fuselage
  const bodyGrad = ctx.createLinearGradient(0, -halfH, 0, halfH);
  bodyGrad.addColorStop(0, '#cbd5e1');
  bodyGrad.addColorStop(0.55, '#64748b');
  bodyGrad.addColorStop(1, '#334155');

  ctx.shadowBlur = 6;
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(0, -halfH + 2);
  ctx.lineTo(-10, halfH - 8);
  ctx.lineTo(0, halfH - 3);
  ctx.lineTo(10, halfH - 8);
  ctx.closePath();
  ctx.fill();

  // Glowing wing-edge accents
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-4, -halfH + 10);
  ctx.lineTo(-halfW + 1, halfH - 5);
  ctx.moveTo(4, -halfH + 10);
  ctx.lineTo(halfW - 1, halfH - 5);
  ctx.stroke();

  // Glowing blue cockpit canopy
  const cockpitGrad = ctx.createRadialGradient(0, -3, 1, 0, -2, 8);
  cockpitGrad.addColorStop(0, '#e0f2fe');
  cockpitGrad.addColorStop(0.5, '#38bdf8');
  cockpitGrad.addColorStop(1, '#0369a1');
  ctx.fillStyle = cockpitGrad;
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.ellipse(0, -2, 4.2, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
