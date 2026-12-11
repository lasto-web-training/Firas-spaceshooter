/**
 * laser.js
 * --------
 * Laser creation, upward movement, off-screen cleanup, and rendering.
 */

export function createLaserManager() {
  const lasers = [];
  const LASER_WIDTH = 4;
  const LASER_HEIGHT = 18;
  const LASER_SPEED = 9;
  const COOLDOWN_MS = 300;
  let lastShotTime = 0;

  return {
    lasers,

    shoot(x, y) {
      const now = performance.now();
      if (now - lastShotTime < COOLDOWN_MS) {
        return;
      }
      lastShotTime = now;

      lasers.push({
        x: x - LASER_WIDTH / 2,
        y: y - LASER_HEIGHT,
        width: LASER_WIDTH,
        height: LASER_HEIGHT,
        speed: LASER_SPEED,
      });
    },

    update() {
      for (let i = lasers.length - 1; i >= 0; i--) {
        lasers[i].y -= lasers[i].speed;
        if (lasers[i].y + lasers[i].height < 0) {
          lasers.splice(i, 1);
        }
      }
    },

    draw(ctx) {
      ctx.save();
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#34d399';

      for (const laser of lasers) {
        ctx.fillRect(laser.x, laser.y, laser.width, laser.height);
      }

      ctx.restore();
    },
  };
}
