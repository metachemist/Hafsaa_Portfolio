'use client';

import { useEffect, useRef, useState } from 'react';
import { SectionHeading } from './SectionHeading';

interface Stop {
  id: string;
  date: string;
  badge?: string;
  title: string;
  place: string;
  placeNote?: string;
  description?: string;
  tags?: string[];
  now?: boolean;
}

const stops: Stop[] = [
  {
    id: 'degree',
    badge: 'Class of 2026',
    date: 'Feb 2023 – Dec 2026',
    title: 'B.Sc. Computer Science',
    place: 'University of Karachi',
    placeNote: 'Karachi, Pakistan',
    description: 'Software Engineering, AI, Data Structures, Statistics, Computer Networks and Database Systems.',
  },
  {
    id: 'fde',
    badge: 'Ongoing',
    date: 'Feb 2024 – Present',
    title: 'Forward-Deployed Engineering Training',
    place: 'Governor Initiative for Artificial Intelligence',
    placeNote: 'Panaversity',
    description:
      'Started with TypeScript and web development, moved on to cloud and Docker, and now training as a forward deployed engineer on agentic AI with Claude, Claude Code and MCP.',
    tags: ['TypeScript', 'Docker', 'Cloud', 'Claude Code', 'MCP'],
    now: true,
  },
  {
    id: 'vk-agents',
    date: 'Jan 2026 – Jun 2026',
    title: 'Junior AI Engineer',
    place: 'VK Agents',
    placeNote: 'Agentic-AI startup',
    description:
      'Scoped and delivered AI automation for B2B clients, from requirements to deployment. Built REST, webhook and OAuth integrations, a RAG proposal engine and a cold-email system, benchmarked voice agents on RunPod, debugged production failures and shipped features to a production Next.js app.',
    tags: ['n8n', 'RAG', 'OAuth 2.0', 'Webhooks', 'RunPod', 'Next.js'],
  },
  {
    id: 'zay',
    date: 'Jun 2026 – Aug 2026',
    title: 'AI Training Facilitator',
    place: 'ZayTechnologies',
    placeNote: 'Part-time, remote',
    description:
      'Designed the workflow logic for intern-built n8n location automations with appointment booking, guided interns through Firecrawl integration and reviewed their code for deployment readiness.',
    tags: ['n8n', 'Firecrawl', 'Code review'],
  },
  {
    id: 'freelance',
    badge: 'Ongoing',
    date: 'Nov 2026 – Present',
    title: 'Forward Deployed AI Engineer',
    place: 'Freelance',
    description: 'Built a RAG system and chatbots for clients and integrated them into their existing systems.',
    tags: ['RAG', 'Chatbots', 'Integration'],
    now: true,
  },
];

/**
 * Draws a smooth road through every stop's marker. Recomputed on resize so
 * it always passes through the markers wherever the grid puts them.
 */
function useRoad() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [road, setRoad] = useState({ d: '', w: 0, h: 0 });
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const measure = () => {
      const box = map.getBoundingClientRect();
      const points = [...map.querySelectorAll<HTMLElement>('.jr-marker')].map((m) => {
        const r = m.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      });
      let d = '';
      points.forEach((p, i) => {
        if (i === 0) {
          d = `M ${p.x} ${p.y}`;
          return;
        }
        const prev = points[i - 1];
        const mid = (prev.x + p.x) / 2;
        d += ` C ${mid} ${prev.y}, ${mid} ${p.y}, ${p.x} ${p.y}`;
      });
      setRoad({ d, w: box.width, h: box.height });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(map);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(map);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return { mapRef, road, drawn };
}

export function EducationSection() {
  const { mapRef, road, drawn } = useRoad();

  return (
    <section id="education" className="sc-section">
      <div className="sc-wrap">
        <SectionHeading
          title="Background."
          aside={
            <>
              Studied. Shipped.
              <br /> Still training.
            </>
          }
        />

        <div
          ref={mapRef}
          className="jr-roadmap"
          data-drawn={drawn}
          style={{ '--stops': stops.length } as React.CSSProperties}
        >
          <svg className="jr-road" width={road.w} height={road.h} viewBox={`0 0 ${road.w || 1} ${road.h || 1}`} aria-hidden="true">
            <path className="jr-road-base" d={road.d} />
            <path className="jr-road-ink" d={road.d} pathLength={1} />
          </svg>

          {stops.map((s) => (
            <article key={s.id} className={`jr-stop${s.now ? ' jr-now' : ''}`} aria-labelledby={`${s.id}-title`}>
              <span className="jr-marker" aria-hidden="true">
                <span />
              </span>
              <div className="jr-content">
                <p className="jr-date">
                  {s.badge && <span className="jr-badge">{s.badge}</span>}
                  {s.date}
                </p>
                <h3 id={`${s.id}-title`}>{s.title}</h3>
                <p className="jr-place">
                  {s.place}
                  {s.placeNote && <span>{s.placeNote}</span>}
                </p>
                {s.description && <p className="jr-desc">{s.description}</p>}
                {s.tags && (
                  <ul className="sc-mosaic small">
                    {s.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
