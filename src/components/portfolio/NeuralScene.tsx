'use client';

import { useEffect, useRef, useState } from 'react';

interface Node {
  x: number;
  y: number;
  r: number;
  next: number; // index of the node a signal hops to next; -1 = the portrait
}

interface Pulse {
  from: number; // -2 = spawned at the node itself
  to: number;
  t: number;
  speed: number;
}

const INK = '#141414';

/**
 * Footer finale: a field of network nodes. Signals hop node to node toward
 * the portrait in the middle ("traffic"). Click to send a burst.
 */
export function NeuralScene({ onArrive }: { onArrive?: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<() => void>(() => {});
  const arriveRef = useRef(onArrive);
  useEffect(() => {
    arriveRef.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let nodes: Node[] = [];
    let pulses: Pulse[] = [];
    let width = 0;
    let height = 0;
    let cx = 0;
    let cy = 0;
    let frame = 0;
    let visible = false;
    let last = 0;
    let spawnClock = 0;

    // Deterministic pseudo-random so the layout is stable between resizes.
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const build = () => {
      seed = 7;
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = width / 2;
      cy = height * 0.62;

      // Jittered grid, kept clear of the portrait in the middle.
      const gap = Math.max(46, Math.min(70, width / 22));
      nodes = [];
      for (let y = gap * 0.6; y < height - 8; y += gap * 0.86) {
        for (let x = gap * 0.5; x < width; x += gap) {
          const nx = x + (rand() - 0.5) * gap * 0.8;
          const ny = y + (rand() - 0.5) * gap * 0.6;
          if (Math.abs(nx - cx) < Math.min(150, width * 0.13) && ny > height * 0.12) continue;
          nodes.push({ x: nx, y: ny, r: 2 + rand() * 3.5 + (rand() > 0.9 ? 3 : 0), next: -1 });
        }
      }

      // Each node points to its nearest neighbour that is closer to the portrait.
      const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);
      nodes.forEach((n) => {
        const own = dist(n.x, n.y, cx, cy);
        if (own < 190) return;
        let best = -1;
        let bestD = Infinity;
        nodes.forEach((m, j) => {
          if (dist(m.x, m.y, cx, cy) > own - 25) return;
          const d = dist(n.x, n.y, m.x, m.y);
          if (d < bestD) {
            bestD = d;
            best = j;
          }
        });
        n.next = best;
      });
      pulses = [];
      draw(0);
    };

    const spawn = (count: number) => {
      for (let k = 0; k < count && nodes.length; k++) {
        const from = Math.floor(rand() * nodes.length);
        pulses.push({ from: -2, to: from, t: 1, speed: 1.6 + rand() * 1.4 });
      }
    };

    const pos = (i: number) => (i === -1 ? { x: cx, y: cy } : nodes[i]);

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      // Edges
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.18;
      ctx.beginPath();
      nodes.forEach((n) => {
        const to = pos(n.next);
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(to.x, to.y);
      });
      ctx.stroke();

      // Nodes
      ctx.globalAlpha = 0.85;
      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        if (n.r > 5) {
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else {
          ctx.fillStyle = INK;
          ctx.fill();
        }
      });

      // Pulses
      const alive: Pulse[] = [];
      for (const p of pulses) {
        p.t += dt * p.speed;
        if (p.t >= 1) {
          if (p.to === -1) {
            arriveRef.current?.();
            continue;
          }
          p.from = p.to;
          p.to = nodes[p.to].next;
          p.t = 0;
        }
        if (p.from === -2) continue;
        const a = pos(p.from);
        const b = pos(p.to);
        const x = a.x + (b.x - a.x) * p.t;
        const y = a.y + (b.y - a.y) * p.t;
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(a.x + (b.x - a.x) * Math.max(0, p.t - 0.35), a.y + (b.y - a.y) * Math.max(0, p.t - 0.35));
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = INK;
        ctx.fill();
        alive.push(p);
      }
      pulses = alive;
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      spawnClock += dt;
      if (spawnClock > 0.35) {
        spawnClock = 0;
        spawn(1);
      }
      draw(dt);
      frame = visible ? requestAnimationFrame(loop) : 0;
    };

    const start = () => {
      if (reduceMotion || frame) return;
      last = 0;
      frame = requestAnimationFrame(loop);
    };

    burstRef.current = () => {
      spawn(reduceMotion ? 0 : 36);
      start();
    };

    const ro = new ResizeObserver(build);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(host);

    return () => {
      ro.disconnect();
      io.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={hostRef} className="fx-network" onClick={() => burstRef.current()} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

/** Counter of signals that reached the portrait. */
export function useTrafficCounter() {
  const [count, setCount] = useState(0);
  return { count, bump: () => setCount((c) => c + 1) };
}
