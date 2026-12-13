'use client';

import { useEffect, useRef } from 'react';

interface CodeBackgroundProps {
  code: string;
}

const FONT_SIZE = 12;
const LINE_HEIGHT = FONT_SIZE * 1.7;
const COLUMN_WIDTH = 460;
const SPOT_RADIUS = 240;
const BASE_ALPHA = 0.05;
const SPOT_ALPHA = 0.5;

/**
 * A faint wall of source code behind the hero. Text near the cursor is lit
 * by a soft spotlight. Rendered on canvas: the code is painted once to an
 * offscreen layer, and each frame only composites that layer twice.
 */
export function CodeBackground({ code }: CodeBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const text = document.createElement('canvas');
    const spot = document.createElement('canvas');
    const lines = code.split('\n');
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let visible = true;

    const { color: ink, fontFamily } = getComputedStyle(host);

    const paintText = () => {
      const t = text.getContext('2d');
      if (!t) return;
      text.width = spot.width = canvas.width = Math.round(width * dpr);
      text.height = spot.height = canvas.height = Math.round(height * dpr);
      t.setTransform(dpr, 0, 0, dpr, 0, 0);
      t.font = `${FONT_SIZE}px ${fontFamily}`;
      t.textBaseline = 'top';

      const columns = Math.max(1, Math.ceil(width / COLUMN_WIDTH));
      const rows = Math.ceil(height / LINE_HEIGHT) + 1;
      for (let c = 0; c < columns; c++) {
        // Offset each column so neighbouring columns don't line up.
        const offset = c * 17;
        for (let r = 0; r < rows; r++) {
          const line = lines[(r + offset) % lines.length];
          const x = 20 + c * COLUMN_WIDTH;
          const y = 12 + r * LINE_HEIGHT;
          // String literals read a little brighter, like syntax highlighting.
          let cursor = x;
          for (const part of line.split(/("[^"]*")/)) {
            if (!part) continue;
            t.fillStyle = ink;
            t.globalAlpha = part.startsWith('"') ? 1 : 0.62;
            t.fillText(part, cursor, y);
            cursor += t.measureText(part).width;
          }
        }
      }
    };

    const draw = () => {
      frame = 0;
      // Ease the spotlight toward the pointer for a softer feel.
      pointer.x += (pointer.tx - pointer.x) * 0.18;
      pointer.y += (pointer.ty - pointer.y) * 0.18;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = BASE_ALPHA;
      ctx.drawImage(text, 0, 0);

      if (pointer.x > -1000) {
        const s = spot.getContext('2d');
        if (s) {
          const px = pointer.x * dpr;
          const py = pointer.y * dpr;
          s.globalCompositeOperation = 'source-over';
          s.clearRect(0, 0, spot.width, spot.height);
          s.drawImage(text, 0, 0);
          s.globalCompositeOperation = 'destination-in';
          const g = s.createRadialGradient(px, py, 0, px, py, SPOT_RADIUS * dpr);
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          s.fillStyle = g;
          s.fillRect(0, 0, spot.width, spot.height);
          ctx.globalAlpha = SPOT_ALPHA;
          ctx.drawImage(spot, 0, 0);
        }
      }

      const settling = Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.5;
      if (settling && visible) frame = requestAnimationFrame(draw);
    };

    const schedule = () => {
      if (frame === 0 && visible) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      paintText();
      schedule();
    };

    const onMove = (e: PointerEvent) => {
      if (reduceMotion) return;
      const rect = host.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      if (pointer.x < -1000) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
      schedule();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    io.observe(host);
    window.addEventListener('pointermove', onMove, { passive: true });
    // Webfonts can land after the first paint; repaint once they do.
    document.fonts?.ready.then(resize);

    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [code]);

  return (
    <div ref={hostRef} className="hx-code" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
