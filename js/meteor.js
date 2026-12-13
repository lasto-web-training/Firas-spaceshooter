/**
 * meteor.js
 * ---------
 * Meteor spawning, movement, splitting, and grey meteor rendering.
 */

export function createMeteorManager(canvasWidth, canvasHeight) {
  const meteors = [];
  const LARGE_RADIUS = 30;
  const SMALL_RADIUS = 15;

  function createRockShape(radius, size) {
    const pointCount = size === 'large' ? 11 : 9;
    const vertices = [];
    for (let i = 0; i < pointCount; i++) {
      const angle = (Math.PI * 2 * i) / pointCount;
      const r = radius * (0.82 + Math.random() * 0.26);
      vertices.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r });
    }
    const craterCount = size === 'large' ? 4 : 2;
    const craters = [];
    for (let i = 0; i < craterCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = radius * (0.15 + Math.random() * 0.35);
      craters.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        r: radius * (0.14 + Math.random() * 0.14),
      });
    }
    return { vertices, craters };
  }

  return {
    meteors,

    spawn() {
      const radius = LARGE_RADIUS;
      const x = radius + Math.random() * (canvasWidth - radius * 2);
      const shape = createRockShape(radius, 'large');
      meteors.push({
        x,
        y: -radius,
        radius,
        vx: (Math.random() - 0.5) * 1.5,
        vy: 1.8 + Math.random() * 1.4,
        size: 'large',
        destroyed: false,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        vertices: shape.vertices,
        craters: shape.craters,
      });
    },

    hitMeteor(index) {
      const meteor = meteors[index];
      if (!meteor || meteor.destroyed) return null;

      meteor.destroyed = true;
      meteors.splice(index, 1);

      if (meteor.size === 'large') {
        const speedY = Math.max(2, meteor.vy);
        const shapeA = createRockShape(SMALL_RADIUS, 'small');
        const shapeB = createRockShape(SMALL_RADIUS, 'small');
        meteors.push(
          {
            x: meteor.x - 14,
            y: meteor.y,
            radius: SMALL_RADIUS,
            vx: -1.8,
            vy: speedY,
            size: 'small',
            destroyed: false,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.035,
            vertices: shapeA.vertices,
            craters: shapeA.craters,
          },
          {
            x: meteor.x + 14,
            y: meteor.y,
            radius: SMALL_RADIUS,
            vx: 1.8,
            vy: speedY,
            size: 'small',
            destroyed: false,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.035,
            vertices: shapeB.vertices,
            craters: shapeB.craters,
          }
        );
        return { points: 100, x: meteor.x, y: meteor.y, size: 'large' };
      }

      return { points: 50, x: meteor.x, y: meteor.y, size: 'small' };
    },

    update() {
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.rotation += m.rotSpeed || 0;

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
      for (const m of meteors) {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.rotation || 0);

        const grad = ctx.createRadialGradient(
          m.radius * 0.35,
          -m.radius * 0.35,
          m.radius * 0.12,
          0,
          0,
          m.radius * 1.1
        );
        grad.addColorStop(0, '#c2b59b');
        grad.addColorStop(0.45, '#64748b');
        grad.addColorStop(1, '#1e293b');

        ctx.fillStyle = grad;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        if (m.vertices && m.vertices.length) {
          ctx.moveTo(m.vertices[0].x, m.vertices[0].y);
          for (let i = 1; i < m.vertices.length; i++) {
            ctx.lineTo(m.vertices[i].x, m.vertices[i].y);
          }
          ctx.closePath();
        } else {
          ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.stroke();

        // Shaded craters
        if (m.craters) {
          for (const c of m.craters) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.r, -Math.PI * 0.7, Math.PI * 0.2);
            ctx.stroke();
          }
        }

        ctx.restore();
      }
    },

    reset() {
      meteors.length = 0;
    },
  };
}
