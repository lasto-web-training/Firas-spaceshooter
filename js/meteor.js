/**
 * meteor.js
 * ---------
 * Meteor spawning, movement, splitting, and grey meteor rendering.
 */

export function createMeteorManager(canvasWidth, canvasHeight) {
  const meteors = [];
  const LARGE_RADIUS = 30;
  const SMALL_RADIUS = 15;

  return {
    meteors,

    spawn() {
      const radius = LARGE_RADIUS;
      const x = radius + Math.random() * (canvasWidth - radius * 2);
      meteors.push({
        x,
        y: -radius,
        radius,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 1.8 + Math.random() * 1.4,
        size: 'large',
      });
    },

    hitMeteor(index) {
      const meteor = meteors[index];
      if (!meteor) return 0;

      meteors.splice(index, 1);

      if (meteor.size === 'large') {
        const speedY = Math.max(2, meteor.vy);
        meteors.push(
          {
            x: meteor.x - 14,
            y: meteor.y,
            radius: SMALL_RADIUS,
            vx: -1.8,
            vy: speedY,
            size: 'small',
          },
          {
            x: meteor.x + 14,
            y: meteor.y,
            radius: SMALL_RADIUS,
            vx: 1.8,
            vy: speedY,
            size: 'small',
          }
        );
        return 10;
      }

      return 20;
    },

    update() {
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;

        if (m.x - m.radius < 0) {
          m.x = m.radius;
          m.vx *= -1;
        } else if (m.x + m.radius > canvasWidth) {
          m.x = canvasWidth - m.radius;
          m.vx *= -1;
        }

        if (m.y - m.radius > canvasHeight) {
          meteors.splice(i, 1);
        }
      }
    },

    draw(ctx) {
      ctx.save();
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;

      for (const m of meteors) {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    },

    reset() {
      meteors.length = 0;
    },
  };
}
