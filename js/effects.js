/**
 * effects.js
 * ----------
 * Lightweight canvas visual effects: meteor explosion particles,
 * electric power-up sparks, and glowing power-up announcements.
 */

export function createEffectsManager() {
  const particles = [];
  let banner = null;

  return {
    spawnExplosion(x, y, size) {
      const count = size === 'large' ? 14 : 8;
      const colors = ['#38bdf8', '#94a3b8', '#fbbf24', '#e0f2fe'];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = (size === 'large' ? 1.8 : 1.3) + Math.random() * 2.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.8 + Math.random() * 2.4,
          alpha: 1,
          decay: 0.025 + Math.random() * 0.02,
          color: colors[i % colors.length],
        });
      }
    },

    spawnElectricSpark(x, y) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 16 + Math.random() * 14;
      particles.push({
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        vx: Math.cos(angle) * 0.85,
        vy: Math.sin(angle) * 0.85 - 0.35,
        radius: 1.4 + Math.random() * 1.4,
        alpha: 0.95,
        decay: 0.06,
        color: Math.random() > 0.4 ? '#7dd3fc' : '#e0f2fe',
      });
    },

    showBanner(text, color = '#38bdf8', durationMs = 1800) {
      banner = {
        text,
        color,
        remainingMs: durationMs,
        durationMs,
      };
    },

    update(dtMs) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
        }
      }

      if (banner) {
        banner.remainingMs -= dtMs;
        if (banner.remainingMs <= 0) {
          banner = null;
        }
      }
    },

    draw(ctx, canvasWidth) {
      ctx.save();

      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (banner) {
        const progress = 1 - banner.remainingMs / banner.durationMs;
        const alpha = progress > 0.7 ? (1 - progress) / 0.3 : Math.min(1, progress / 0.15);
        const scale = 0.95 + Math.sin(Math.min(1, progress * 2) * Math.PI * 0.5) * 0.08;

        ctx.translate(canvasWidth / 2, 86);
        ctx.scale(scale, scale);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.textAlign = 'center';
        ctx.font = '800 28px "Segoe UI", sans-serif';
        ctx.fillStyle = banner.color;
        ctx.shadowColor = banner.color;
        ctx.shadowBlur = 18;
        ctx.fillText(banner.text, 0, 0);
      }

      ctx.restore();
    },

    reset() {
      particles.length = 0;
      banner = null;
    },
  };
}
