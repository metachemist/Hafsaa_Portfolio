'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { siteConfig } from '@/lib/site-config';
import { CodeBackground } from './CodeBackground';
import { WaveText } from './WaveText';

interface HeroSectionProps {
  name: string;
  title: string;
  bio: string;
  avatarUrl: string;
  githubUrl: string;
  resumeUrl?: string;
}

const TITLE_LINES = ['FORWARD', 'DEPLOYED', 'AI ENGINEER'];
const ROLES = [
  '/FORWARD DEPLOYED AI ENGINEER',
  '/AI ENGINEER',
  '/FULL STACK ENGINEER',
  '/SOFTWARE ENGINEER',
  '/BACKEND ENGINEER',
];

const HERO_CODE = `const hafsa = {
  roles: ["Forward Deployed AI", "AI", "Full Stack", "Software", "Backend"],
  location: "${siteConfig.location}",
  stack: ["Python", "TypeScript", "FastAPI", "Next.js", "PostgreSQL"],
  focus: ["RAG", "agents", "evals", "n8n pipelines"],
  shipsTo: "production",
};

async function runAgent(task) {
  const context = await retrieve(task, { topK: 8 });
  const plan = await llm.plan({ task, context });
  for (const step of plan.steps) {
    const result = await tools[step.tool](step.args);
    memory.write({ step, result });
  }
  return llm.respond({ task, memory: memory.read() });
}

const rag = pipeline()
  .load("docs/**/*.md")
  .chunk({ size: 800, overlap: 120 })
  .embed("gemini-embedding")
  .search(hybrid({ fts: true, pgvector: true, fuse: "rrf" }));

workflow("lead-intake")
  .on("webhook")
  .then(classify({ model: "claude" }))
  .then(enrich)
  .then(notify("slack"));

export default function Portfolio() {
  return <Agents prompt="build something useful" />;
}
`;

function OpenMark() {
  return (
    <span className="hx-mark hx-mark-open" aria-hidden="true">
      <svg viewBox="20 0 110 160" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="square" strokeLinejoin="miter">
        <path className="hx-mark-depth" d="M105 30 48 80 105 130" transform="translate(5 6)" />
        <path d="M105 30 48 80 105 130" />
      </svg>
    </span>
  );
}

function CloseMark() {
  return (
    <span className="hx-mark hx-mark-close" aria-hidden="true">
      <svg viewBox="0 0 180 160" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="square" strokeLinejoin="miter">
        <path className="hx-mark-depth" d="M65 30 25 130M100 30 157 80 100 130" transform="translate(5 6)" />
        <path d="M65 30 25 130M100 30 157 80 100 130" />
      </svg>
    </span>
  );
}

/**
 * Types each phrase out, holds it, deletes it and moves to the next, terminal
 * style. Starts empty on server and client. Reduced motion: shows the first
 * phrase without animating.
 */
function useTypedCycle(phrases: string[], delay = 900) {
  const [typed, setTyped] = useState('');
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = setTimeout(() => setTyped(phrases[0]), 0);
      return () => clearTimeout(id);
    }
    let p = 0;
    let i = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const text = phrases[p];
      if (!deleting) {
        i += 1;
        setTyped(text.slice(0, i));
        if (i < text.length) timer = setTimeout(tick, 38 + Math.random() * 40);
        else {
          deleting = true;
          timer = setTimeout(tick, 2200);
        }
      } else {
        i -= 1;
        setTyped(text.slice(0, i));
        if (i > 0) timer = setTimeout(tick, 22);
        else {
          deleting = false;
          p = (p + 1) % phrases.length;
          timer = setTimeout(tick, 380);
        }
      }
    };
    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [phrases, delay]);
  return typed;
}

/**
 * The small hero portrait grows into the large biography portrait as the
 * page scrolls. One "traveller" image is interpolated between the two slots;
 * the slots keep their own images for no-JS and reduced-motion visitors.
 */
function usePortraitJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const fromRef = useRef<HTMLAnchorElement>(null);
  const toRef = useRef<HTMLElement>(null);
  const travellerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const from = fromRef.current;
    const to = toRef.current;
    const traveller = travellerRef.current;
    if (!section || !from || !to || !traveller) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    type Box = { x: number; y: number; w: number; h: number };
    let a: Box = { x: 0, y: 0, w: 0, h: 0 };
    let b: Box = a;
    let start = 0;
    let end = 1;
    let frame = 0;

    const boxOf = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      const s = section.getBoundingClientRect();
      return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
    };

    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const update = () => {
      frame = 0;
      const p = ease(Math.min(1, Math.max(0, (window.scrollY - start) / (end - start))));
      const lerp = (k: keyof Box) => a[k] + (b[k] - a[k]) * p;
      traveller.style.transform = `translate3d(${lerp('x')}px, ${lerp('y')}px, 0)`;
      traveller.style.width = `${lerp('w')}px`;
      traveller.style.height = `${lerp('h')}px`;
      traveller.style.borderRadius = `${9 + 7 * p}px`;
    };

    const measure = () => {
      a = boxOf(from);
      b = boxOf(to);
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      start = sectionTop;
      // Arrive when the bio portrait is centred in the viewport (or as close as it gets).
      end = Math.max(start + 1, sectionTop + b.y - Math.max(0, (window.innerHeight - b.h) / 2));
      update();
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    section.dataset.journey = 'on';
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      delete section.dataset.journey;
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return { sectionRef, fromRef, toRef, travellerRef };
}

/** "Download resume" button that opens a menu of the role-specific resumes. */
function ResumeMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="bx-resume" ref={rootRef}>
      <button
        type="button"
        className="bx-btn wave-target"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="bx-resume-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <WaveText text="Download resume" />
        <span aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <ul id="bx-resume-menu" className="bx-resume-menu">
          {siteConfig.resumes.map((r) => (
            <li key={r.href}>
              <a href={r.href} download onClick={() => setOpen(false)}>
                {r.role}
                <span aria-hidden="true">PDF ↓</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function HeroSection({ name, title, bio, avatarUrl, githubUrl, resumeUrl }: HeroSectionProps) {
  const firstName = name.split(' ')[0];
  const [rolePrimary, ...roleRest] = title.split(' & ');
  const typed = useTypedCycle(ROLES);
  const { sectionRef, fromRef, toRef, travellerRef } = usePortraitJourney();
  let letterIndex = 0;

  return (
    <section id="hero" ref={sectionRef} className="hx-section">
      <div className="hx">
        <CodeBackground code={HERO_CODE} />

        <div className="hx-wrap">
          <div className="hx-heading">
            <h1 className="hx-title" aria-label={`${TITLE_LINES.join(' ')}, ${name}`}>
              {TITLE_LINES.map((line, li) => (
                <span key={line} className="hx-line" aria-hidden="true">
                  <span className="hx-word">
                    {li === 0 && <OpenMark />}
                    {line.split('').map((ch, i) =>
                      ch === ' ' ? (
                        <span key={i} className="hx-space" />
                      ) : (
                        <span key={i} className="hx-letter-window">
                          <span className="hx-letter" style={{ '--i': letterIndex++ } as React.CSSProperties}>
                            {ch}
                          </span>
                        </span>
                      ),
                    )}
                    {li === TITLE_LINES.length - 1 && <CloseMark />}
                  </span>
                </span>
              ))}
            </h1>
          </div>

          <a href="#about-me" className="hx-portrait" ref={fromRef} aria-label={`About ${firstName}`}>
            <Image src={avatarUrl} alt="" fill sizes="320px" priority />
          </a>

          <div className="hx-foot">
            <span className="hx-year">©{new Date().getFullYear()}</span>
            <span className="hx-focus">
              <span className="sr-only">{ROLES.map((r) => r.slice(1)).join(', ')}</span>
              <span className="hx-terminal" aria-hidden="true">
                {'{{ '}
                {typed}
                <span className={`hx-caret${ROLES.includes(typed) ? ' done' : ''}`} />
                {' }}'}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div id="about-me" className="hx-wrap bx">
        <div className="bx-intro">
          <h2>
            Hi, I&apos;m
            <br /> {firstName}.
          </h2>
          <p className="bx-role">
            {rolePrimary}
            {roleRest.length > 0 && <span>&amp; {roleRest.join(' & ')}.</span>}
          </p>
        </div>

        <figure className="bx-portrait" ref={toRef}>
          <Image src={avatarUrl} alt={`Portrait of ${name}`} fill sizes="(max-width: 700px) 100vw, 360px" />
        </figure>

        <div className="bx-desc">
          <p className="bx-lead">
            I build <strong>RAG systems</strong>, <strong>autonomous agents</strong> and the{' '}
            <strong>APIs and apps</strong> around them, and I measure whether they work.
          </p>
          <p className="bx-body">{bio}</p>
          <div className="bx-actions">
            <a className="bx-btn primary wave-target" href="#projects">
              <WaveText text="Explore projects" />
              <span aria-hidden="true">↗</span>
            </a>
            <a className="bx-btn wave-target" href={githubUrl} target="_blank" rel="noopener noreferrer">
              <WaveText text="GitHub" />
            </a>
            {resumeUrl && <ResumeMenu />}
          </div>
        </div>
      </div>

      {/* The portrait that travels from the hero slot to the bio slot. */}
      <div ref={travellerRef} className="hx-traveller" aria-hidden="true">
        <Image src={avatarUrl} alt="" fill sizes="(max-width: 700px) 100vw, 360px" />
      </div>
    </section>
  );
}
