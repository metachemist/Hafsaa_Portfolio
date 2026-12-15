'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { getLenis } from '@/components/SmoothScroll';
import { siteConfig } from '@/lib/site-config';
import { WaveText } from './WaveText';

interface NavigationProps {
  sections: { id: string; label: string }[];
}

/** Floating pill: name + menu button that opens a panel of large links. */
export function Navigation({ sections }: NavigationProps) {
  const [activeSection, setActiveSection] = useState('hero');
  const [open, setOpen] = useState(false);
  // Hidden while the visitor scrolls up; shown again on scroll down or near the top.
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // Resolve the DOM nodes once instead of on every scroll event.
    const targets = sections
      .map((section) => ({ id: section.id, el: document.getElementById(section.id) }))
      .filter((t): t is { id: string; el: HTMLElement } => t.el !== null);

    let frame = 0;
    let lastY = window.scrollY;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      // A few pixels of tolerance so tiny jitters don't toggle it.
      if (y < 80) setHidden(false);
      else if (y < lastY - 4) setHidden(true);
      else if (y > lastY + 4) setHidden(false);
      if (Math.abs(y - lastY) > 4) lastY = y;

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
    // events on every animation frame.
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [sections]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const scrollToSection = (id: string) => {
    setOpen(false);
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
      className="nv"
      initial={{ opacity: 0, y: -12 }}
      animate={hidden && !open ? { opacity: 0, y: -100 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: hidden && !open ? 'none' : undefined }}
      aria-hidden={hidden && !open ? true : undefined}
    >
      <div className="nv-pill">
        <button type="button" className="nv-name" onClick={() => scrollToSection('hero')}>
          {siteConfig.name.split(' ')[0]}
        </button>
        <button
          type="button"
          className="nv-menu-btn"
          aria-expanded={open}
          aria-controls="nav-panel"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
            </svg>
          )}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="nav-panel"
            className="nv-panel"
            aria-label="Main"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="nv-links">
              {sections.map((section, i) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="wave-target"
                  aria-current={activeSection === section.id}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(section.id);
                  }}
                >
                  <WaveText text={section.label} />
                  <small>0{i + 1}</small>
                </a>
              ))}
            </div>
            <div className="nv-foot">
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
              <a href={siteConfig.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href={siteConfig.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
