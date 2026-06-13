'use client';

import { useEffect, useRef } from 'react';

// A drifting hairline grid with two converging negotiation curves
// (buyer offer rising, seller ask easing) and plotted price points.
export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let t = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const css = (name: string) =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const ink = css('--ink') || '#14110d';
      const accent = css('--accent') || '#d6243a';
      ctx.clearRect(0, 0, w, h);

      // drifting grid
      const step = 48;
      const off = (t * 0.25) % step;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(20,17,13,0.07)';
      for (let x = -off; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = -off; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const padL = w * 0.06;
      const padR = w * 0.06;
      const top = h * 0.16;
      const bot = h * 0.84;
      const span = w - padL - padR;

      // seller ask curve (eases down toward a settlement band)
      const ask = (p: number) => top + (bot - top) * (0.18 + 0.22 * Math.cos(p * Math.PI * 0.5 + t * 0.004));
      // buyer offer curve (rises toward the band)
      const offer = (p: number) =>
        bot - (bot - top) * (0.16 + 0.2 * Math.cos(p * Math.PI * 0.5 - t * 0.004));

      const plot = (fn: (p: number) => number, color: string, lw: number) => {
        ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const p = i / 100;
          const x = padL + span * p;
          const y = fn(p);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineWidth = lw;
        ctx.strokeStyle = color;
        ctx.stroke();
      };

      plot(ask, ink, 2);
      plot(offer, accent, 2);

      // plotted points drifting along the curves
      const dots = 7;
      for (let i = 0; i < dots; i++) {
        const phase = (t * 0.0006 + i / dots) % 1;
        const x = padL + span * phase;
        const yA = ask(phase);
        const yO = offer(phase);
        ctx.fillStyle = ink;
        ctx.fillRect(x - 2.5, yA - 2.5, 5, 5);
        ctx.fillStyle = accent;
        ctx.fillRect(x - 2.5, yO - 2.5, 5, 5);
      }

      // settlement marker where the curves are closest (mid)
      const mid = 0.62;
      const mx = padL + span * mid;
      const my = (ask(mid) + offer(mid)) / 2;
      ctx.strokeStyle = ink;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mx, ask(mid));
      ctx.lineTo(mx, offer(mid));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(mx, my, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'var(--paper)';
      ctx.beginPath();
      ctx.arc(mx, my, 2, 0, Math.PI * 2);
      ctx.fillStyle = css('--paper') || '#f4f2ec';
      ctx.fill();

      t += 1;
      raf = requestAnimationFrame(draw);
    };

    if (reduce) {
      t = 120;
      draw();
      cancelAnimationFrame(raf);
    } else {
      const onVis = () => {
        if (document.hidden) cancelAnimationFrame(raf);
        else raf = requestAnimationFrame(draw);
      };
      document.addEventListener('visibilitychange', onVis);
      raf = requestAnimationFrame(draw);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVis);
      };
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    />
  );
}
