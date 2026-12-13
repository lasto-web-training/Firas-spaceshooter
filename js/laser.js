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

    shoot(x, y, { triple = false, powered = false } = {}) {
      const now = performance.now();
      const activeCooldown = powered ? COOLDOWN_MS / 1.5 : COOLDOWN_MS;
      if (now - lastShotTime < activeCooldown) {
        return;
      }
      lastShotTime = now;

      if (triple) {
        const offsets = [
          { dx: 0, vx: 0 },
          { dx: -14, vx: -1.4 },
          { dx: 14, vx: 1.4 },
        ];
        for (const o of offsets) {
          lasers.push({
            x: x + o.dx - LASER_WIDTH / 2,
            y: y - LASER_HEIGHT + Math.abs(o.dx) * 0.35,
            width: LASER_WIDTH + (powered ? 1 : 0),
            height: LASER_HEIGHT + (powered ? 4 : 0),
            vx: o.vx,
            speed: LASER_SPEED + (powered ? 2 : 0),
            powered,
          });
        }
        return;
      }

      lasers.push({
        x: x - LASER_WIDTH / 2,
        y: y - LASER_HEIGHT,
        width: LASER_WIDTH,
        height: LASER_HEIGHT,
        vx: 0,
        speed: LASER_SPEED,
        powered: false,
      });
    },

    update() {
      for (let i = lasers.length - 1; i >= 0; i--) {
        lasers[i].x += lasers[i].vx || 0;
        lasers[i].y -= lasers[i].speed;
        if (lasers[i].y + lasers[i].height < 0) {
          lasers.splice(i, 1);
        }
      }
    },

    draw(ctx) {
      ctx.save();

      for (const laser of lasers) {
        if (laser.powered) {
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 16;
          ctx.fillStyle = '#7dd3fc';
          ctx.fillRect(laser.x - 1, laser.y, laser.width + 2, laser.height);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(laser.x + 1, laser.y + 2, Math.max(2, laser.width - 2), laser.height - 4);
        } else {
          ctx.shadowColor = '#34d399';
          ctx.shadowBlur = 10;
          ctx.fillStyle = '#34d399';
          ctx.fillRect(laser.x, laser.y, laser.width, laser.height);
        }
      }

      ctx.restore();
    },
  };
}
