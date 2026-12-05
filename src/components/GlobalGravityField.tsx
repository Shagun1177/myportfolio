import { useEffect, useRef } from 'react';

type Node = {
  x: number; y: number; homeX: number; homeY: number;
  vx: number; vy: number; radius: number; phase: number;
  hue: number; pulse: number;
};

/**
 * Full-site neural network field. Nodes form a living constellation;
 * the pointer bends the network, attracts nearby nodes and sends a subtle
 * signal pulse through connected edges. Canvas is visual-only.
 */
export default function GlobalGravityField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (reducedMotion || coarsePointer) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let raf = 0;
    let last = 0;
    let nodes: Node[] = [];
    const pointer = { x: -2000, y: -2000, active: false, speed: 0, lastX: -2000, lastY: -2000 };

    const createNetwork = () => {
      // Density adapts to viewport, capped to keep pair calculations inexpensive.
      const count = Math.max(54, Math.min(92, Math.round((width * height) / 12500)));
      nodes = Array.from({ length: count }, (_, index) => {
        const x = Math.random() * width;
        const y = Math.random() * height;
        return {
          x, y, homeX: x, homeY: y,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          radius: 1 + Math.random() * 1.5,
          phase: Math.random() * Math.PI * 2,
          hue: index % 4 === 0 ? 323 : 267,
          pulse: Math.random(),
        };
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNetwork();
    };

    const onPointerMove = (event: PointerEvent) => {
      const dx = event.clientX - pointer.lastX;
      const dy = event.clientY - pointer.lastY;
      pointer.speed = Math.min(1, Math.hypot(dx, dy) / 35);
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.lastX = pointer.x;
      pointer.lastY = pointer.y;
      pointer.active = true;
    };
    const onPointerLeave = () => { pointer.active = false; pointer.speed = 0; };

    const draw = (time: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(2, (time - (last || time)) / 16.67);
      last = time;
      ctx.clearRect(0, 0, width, height);

      // Soft gravitational well around the pointer, restrained to preserve readability.
      if (pointer.active) {
        const field = ctx.createRadialGradient(pointer.x, pointer.y, 2, pointer.x, pointer.y, 205);
        field.addColorStop(0, 'rgba(255, 22, 143, 0.075)');
        field.addColorStop(0.38, 'rgba(123, 44, 255, 0.045)');
        field.addColorStop(1, 'rgba(123, 44, 255, 0)');
        ctx.fillStyle = field;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 205, 0, Math.PI * 2);
        ctx.fill();
      }

      // Move neural nodes: ambient drift + spring-to-home + cursor gravity + tangential orbit.
      for (const node of nodes) {
        node.phase += 0.009 * dt;
        node.vx += (node.homeX - node.x) * 0.00048 * dt + Math.cos(node.phase) * 0.004 * dt;
        node.vy += (node.homeY - node.y) * 0.00048 * dt + Math.sin(node.phase * 0.83) * 0.004 * dt;

        if (pointer.active) {
          const dx = pointer.x - node.x;
          const dy = pointer.y - node.y;
          const distance = Math.max(1, Math.hypot(dx, dy));
          const radius = 265;
          if (distance < radius) {
            const influence = Math.pow(1 - distance / radius, 1.55);
            const pull = (0.055 + pointer.speed * 0.018) * influence * dt;
            const orbit = 0.024 * influence * dt;
            node.vx += (dx / distance) * pull - (dy / distance) * orbit;
            node.vy += (dy / distance) * pull + (dx / distance) * orbit;
            node.pulse = Math.max(node.pulse, influence);
          }
        }

        node.vx *= 0.984;
        node.vy *= 0.984;
        node.x += node.vx * dt;
        node.y += node.vy * dt;
        node.pulse *= 0.965;

        if (node.x < -12) node.x = width + 12;
        if (node.x > width + 12) node.x = -12;
        if (node.y < -12) node.y = height + 12;
        if (node.y > height + 12) node.y = -12;
      }

      // Neural synapses: connect nearby nodes, brighten edges influenced by the pointer.
      const linkDistance = Math.min(145, Math.max(105, width * 0.095));
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        let links = 0;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.hypot(dx, dy);
          if (distance < linkDistance && links < 5) {
            const proximity = 1 - distance / linkDistance;
            let alpha = 0.035 + proximity * 0.095;
            if (pointer.active) {
              const midX = (a.x + b.x) / 2;
              const midY = (a.y + b.y) / 2;
              const pointerDistance = Math.hypot(pointer.x - midX, pointer.y - midY);
              if (pointerDistance < 250) alpha += (1 - pointerDistance / 250) * 0.22;
            }
            ctx.strokeStyle = `rgba(181, 138, 255, ${Math.min(0.32, alpha)})`;
            ctx.lineWidth = 0.55 + proximity * 0.45;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            links++;
          }
        }
      }

      // Nodes and tiny signal cores.
      for (const node of nodes) {
        const active = Math.min(1, node.pulse);
        const alpha = 0.28 + active * 0.55;
        ctx.beginPath();
        ctx.fillStyle = node.hue === 323
          ? `rgba(255, 78, 174, ${alpha})`
          : `rgba(181, 138, 255, ${alpha})`;
        ctx.shadowColor = node.hue === 323 ? 'rgba(255,22,143,.8)' : 'rgba(123,44,255,.8)';
        ctx.shadowBlur = 5 + active * 12;
        ctx.arc(node.x, node.y, node.radius + active * 1.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (active > 0.24) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 78, 174, ${active * 0.22})`;
          ctx.lineWidth = 0.7;
          ctx.arc(node.x, node.y, 5 + active * 7, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Cursor-centred fine reticle: appears only while interacting, never replaces the cursor.
      if (pointer.active) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(255, 78, 174, 0.16)';
        ctx.lineWidth = 0.65;
        ctx.arc(pointer.x, pointer.y, 13, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="global-gravity-field" />;
}
