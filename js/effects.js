/**
 * effects.js
 * ----------
 * Lightweight canvas visual effects: meteor explosion particles,
 * floating score popups, and glowing combo/bonus announcements.
 */

export function createEffectsManager() {
  const particles = [];
  const floatingTexts = [];
  let banner = null;

  return {
    spawnExplosion(x, y, size) {
      const count = size === 'large' ? 16 : 9;
      const colors = ['#38bdf8', '#94a3b8', '#fbbf24', '#f8fafc'];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = (size === 'large' ? 1.8 : 1.3) + Math.random() * 2.8;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.8 + Math.random() * 2.6,
          alpha: 1,
          decay: 0.022 + Math.random() * 0.02,
          color: colors[i % colors.length],
        });
      }
    },

    spawnFloatingText(x, y, text, color = '#34d399') {
      floatingTexts.push({
        x,
        y,
        text,
        color,
        alpha: 1,
        vy: -1.35,
      });
    },

    showBanner(text, color = '#fbbf24', durationMs = 1500) {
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

      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y += ft.vy;
        ft.alpha -= 0.02;
        if (ft.alpha <= 0) {
          floatingTexts.splice(i, 1);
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

      ctx.shadowBlur = 10;
      ctx.textAlign = 'center';
      ctx.font = '700 18px "Segoe UI", sans-serif';
      for (const ft of floatingTexts) {
        ctx.globalAlpha = Math.max(0, ft.alpha);
        ctx.fillStyle = ft.color;
        ctx.shadowColor = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }

      if (banner) {
        const progress = 1 - banner.remainingMs / banner.durationMs;
        const alpha = progress > 0.7 ? (1 - progress) / 0.3 : Math.min(1, progress / 0.15);
        const scale = 0.95 + Math.sin(Math.min(1, progress * 2) * Math.PI * 0.5) * 0.08;

        ctx.translate(canvasWidth / 2, 86);
        ctx.scale(scale, scale);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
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
      floatingTexts.length = 0;
      banner = null;
    },
  };
}
