import { useEffect, useRef } from 'react';

export default function BackgroundFX() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');

    let rafId = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const mouse = { x: -9999, y: -9999, active: false };

    const NODE_COUNT = width < 768 ? 26 : 48;
    const nodes = Array.from({ length: NODE_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: 1.4 + Math.random() * 1.3,
    }));

    let scanY = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const onPointerMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const onPointerLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle downward crimson scanline sweep
      scanY = (scanY + 0.45) % (height + 160);
      const scanGrad = ctx.createLinearGradient(0, scanY - 80, 0, scanY + 80);
      scanGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      scanGrad.addColorStop(0.5, 'rgba(239, 68, 68, 0.09)');
      scanGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 80, width, 160);

      // Update and draw drifting nodes
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0) n.x = width;
        if (n.x > width) n.x = 0;
        if (n.y < 0) n.y = height;
        if (n.y > height) n.y = 0;

        // Distance to cursor
        const mdx = mouse.x - n.x;
        const mdy = mouse.y - n.y;
        const mDist = Math.hypot(mdx, mdy);
        const nearMouse = mouse.active && mDist < 185;

        // Connect nearby nodes
        for (let j = i + 1; j < nodes.length; j += 1) {
          const other = nodes[j];
          const dx = other.x - n.x;
          const dy = other.y - n.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 145) {
            const alpha = (1 - dist / 145) * (nearMouse ? 0.45 : 0.22);
            ctx.strokeStyle = `rgba(239, 68, 68, ${alpha.toFixed(3)})`;
            ctx.lineWidth = nearMouse ? 1.15 : 0.85;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
          }
        }

        // Connect node to cursor
        if (nearMouse) {
          const alpha = (1 - mDist / 185) * 0.55;
          ctx.strokeStyle = `rgba(248, 113, 113, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        // Draw node dot
        ctx.fillStyle = nearMouse
          ? 'rgba(248, 113, 113, 0.95)'
          : 'rgba(239, 68, 68, 0.55)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, nearMouse ? n.r * 1.55 : n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
