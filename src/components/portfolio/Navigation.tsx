'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { getLenis } from '@/components/SmoothScroll';

interface NavigationProps {
  sections: { id: string; label: string }[];
}

export function Navigation({ sections }: NavigationProps) {
  const [activeSection, setActiveSection] = useState('hero');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    // Resolve the DOM nodes once instead of on every scroll event.
    const targets = sections
      .map((section) => ({ id: section.id, el: document.getElementById(section.id) }))
      .filter((t): t is { id: string; el: HTMLElement } => t.el !== null);

    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 40);

      const scrollPosition = window.scrollY + window.innerHeight / 3;
      for (const { id, el } of targets) {
        const { offsetTop, offsetHeight } = el;
        if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
          setActiveSection(id);
          break;
        }
      }
    };

    // Coalesce scroll bursts into one rAF callback — Lenis fires scroll
    // events on every animation frame, and this handler is not cheap.
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    update(); // set the initial state without waiting for a scroll
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [sections]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;

    // Drive Lenis when it owns the scroll — a native smooth scrollIntoView
    // runs its own animation that Lenis's rAF loop keeps overriding.
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el);
    else el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(14,14,12,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(240,235,225,0.08)' : '1px solid transparent',
      }}
    >
      <div className="container mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <button
          onClick={() => scrollToSection('hero')}
          className="text-sm font-medium tracking-wide"
          style={{ color: 'var(--ed-text)', fontFamily: 'var(--font-sans), DM Sans, sans-serif' }}
        >
          Hafsa Shahid
        </button>

        <nav className="hidden md:flex items-center gap-1">
          {sections.slice(1).map((section) => (
            <button
              key={section.id}
              onClick={() => scrollToSection(section.id)}
              className="px-3 py-1.5 rounded text-sm transition-all duration-200"
              style={{
                color: activeSection === section.id ? 'var(--ed-text)' : 'var(--ed-muted)',
                background: activeSection === section.id ? 'rgba(240,235,225,0.08)' : 'transparent',
                fontFamily: 'var(--font-sans), sans-serif',
              }}
            >
              {section.label}
            </button>
          ))}
        </nav>

        <a
          href="#contact"
          onClick={(e) => { e.preventDefault(); scrollToSection('contact'); }}
          className="text-sm transition-opacity hover:opacity-60"
          style={{ color: 'var(--ed-muted)', fontFamily: 'var(--font-sans), sans-serif' }}
        >
          Say hello
        </a>
      </div>
    </motion.header>
  );
}
