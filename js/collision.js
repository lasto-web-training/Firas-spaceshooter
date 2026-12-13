/**
 * collision.js
 * ------------
 * Laser-meteor and meteor-ship collision detection.
 */

function circleRectCollides(cx, cy, cr, rx, ry, rw, rh) {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= cr * cr;
}

export function checkCollisions({
  ship,
  lasers,
  meteors,
  onLaserHitMeteor,
  onMeteorHitShip,
}) {
  for (let i = lasers.length - 1; i >= 0; i--) {
    const l = lasers[i];
    if (!l || l.consumed) continue;
    for (let j = meteors.length - 1; j >= 0; j--) {
      const m = meteors[j];
      if (!m || m.destroyed) continue;
      if (circleRectCollides(m.x, m.y, m.radius, l.x, l.y, l.width, l.height)) {
        l.consumed = true;
        onLaserHitMeteor(i, j);
        break;
      }
    }
  }

  const shipRx = ship.x - ship.width / 2;
  const shipRy = ship.y - ship.height / 2;
  for (let j = meteors.length - 1; j >= 0; j--) {
    const m = meteors[j];
    if (!m || m.destroyed) continue;
    if (circleRectCollides(m.x, m.y, m.radius, shipRx, shipRy, ship.width, ship.height)) {
      onMeteorHitShip(j);
    }
  }
}
