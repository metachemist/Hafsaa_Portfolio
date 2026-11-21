'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * The live Lenis instance (null when scrolling is native — e.g. reduced
 * motion, or before mount). Exposed so components that trigger scrolls
 * (Navigation) can drive Lenis instead of fighting its rAF loop with
 * native `scrollIntoView`.
 */
let lenisInstance: Lenis | null = null;

export const getLenis = (): Lenis | null => lenisInstance;

/**
 * Momentum smooth-scrolling via Lenis. Mounted once at the root.
 * Disabled entirely when the visitor prefers reduced motion — native
 * scrolling takes over and anchor jumps resolve instantly.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      anchors: true,
    });
    lenisInstance = lenis;

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisInstance = null;
    };
  }, []);

  return null;
}
