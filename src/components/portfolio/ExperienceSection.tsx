'use client';

import { motion } from 'framer-motion';
import { SectionHeading } from './SectionHeading';

interface Role {
  id: string;
  company: string;
  role: string;
  type?: string;
  date: string;
  points: string[];
  tags: string[];
}

const roles: Role[] = [
  {
    id: 'vk-agents',
    company: 'VK Agents',
    role: 'Junior AI Engineer',
    type: 'Agentic-AI startup',
    date: 'Jan 2026 – Jun 2026',
    points: [
      'Scoped and delivered AI automation for B2B clients in n8n, from requirements through deployment.',
      'Built backend integrations (REST APIs, webhooks, OAuth 2.0) and automation services for client workflows.',
      'Built a RAG proposal pipeline: brief classification with GPT-4o-mini, pgvector retrieval of past proposals and GPT-4o structured output, exported to Google Slides and PDF behind a Gmail approve/reject gate.',
      'Built a four-workflow cold-email system: lead filtering from Google Sheets, ICP-based templates sent through the Zoho Mail API with threaded day-2 and day-3 follow-ups, and open-tracking webhooks that log engagement to the CRM.',
      'Deployed voice-agent pipelines on RunPod GPU instances to benchmark latency and identify bottlenecks.',
      'Debugged production OAuth, webhook, rate-limit, duplicate-detection and conversation-thread-continuity failures.',
      'Shipped features in a production Next.js application in agile sprints, using a pull-request workflow, and revamped client websites for UX, load speed and functionality.',
    ],
    tags: ['n8n', 'RAG', 'pgvector', 'OAuth 2.0', 'Webhooks', 'RunPod', 'Next.js'],
  },
  {
    id: 'zay',
    company: 'ZayTechnologies',
    role: 'AI Training Facilitator',
    type: 'Part-time, remote',
    date: 'Jun 2026 – Aug 2026',
    points: [
      'Designed the workflow logic for intern-built n8n automations that return the nearest hospital, gym or restaurant with timings, and support appointment booking from a mobile-app location input.',
      'Guided interns through Firecrawl API integration and implementation.',
      'Reviewed intern code for structure, documentation and deployment readiness.',
    ],
    tags: ['n8n', 'Firecrawl', 'Code review', 'Mentoring'],
  },
];

export function ExperienceSection() {
  return (
    <section id="experience" className="sc-section">
      <div className="sc-wrap">
        <SectionHeading
          title="Experience."
          aside={
            <>
              Where I&apos;ve shipped
              <br /> for real clients.
            </>
          }
        />

        <ol className="ex-list">
          {roles.map((r, i) => (
            <motion.li
              key={r.id}
              className="ex-item"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8% 0px' }}
              transition={{ duration: 0.6, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="ex-head">
                <p className="ex-date">{r.date}</p>
                <h3>{r.company}</h3>
                <p className="ex-role">
                  {r.role}
                  {r.type && <span>{r.type}</span>}
                </p>
              </div>
              <div className="ex-body">
                <ul className="ex-points">
                  {r.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <ul className="sc-mosaic small">
                  {r.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
