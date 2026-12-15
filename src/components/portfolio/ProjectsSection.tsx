'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { SectionHeading } from './SectionHeading';

interface FeaturedProject {
  id: string;
  name: string;
  short: string;
  kicker: string;
  context: string;
  points: string[];
  stack: string[];
  highlight: string;
  links?: { label: string; href: string }[];
}

const products: FeaturedProject[] = [
  {
    id: 'rehnuma',
    name: 'Rehnuma',
    short: 'Hybrid-retrieval admissions assistant',
    kicker: 'Final year project · RAG',
    context: 'Final Year Project',
    points: [
      'Bilingual (English / Roman Urdu) RAG assistant for University of Karachi admissions: PostgreSQL full-text search plus pgvector similarity fused with Reciprocal Rank Fusion, and Gemini generation with retry and secondary-model fallback.',
      'Migrated embeddings from OpenAI to Gemini (768-d) with an Alembic migration and full re-embedding when the API budget ran out.',
      'Next.js 14 chat interface with streaming responses, JWT auth and an admin dashboard; API layer with Redis caching and rate limiting and four Alembic migrations.',
      'pytest unit tests and a GitHub Actions pipeline (ruff, pytest against pgvector Postgres); deployed on Vercel, Render and Neon.',
    ],
    highlight:
      'Evaluated on 38 labeled queries: hybrid retrieval raised recall@5 from 76% to 89% over keyword-only, with recall@10 of 82% keyword, 95% hybrid and 100% semantic.',
    stack: ['Next.js 14', 'TypeScript', 'FastAPI', 'PostgreSQL', 'pgvector (Neon)', 'Redis', 'Alembic', 'Gemini API'],
    links: [
      { label: 'Live demo', href: 'https://hybrid-retrieval-based-conversation-indol.vercel.app' },
      { label: 'Repository', href: 'https://github.com/metachemist/Hybrid-Retrieval-Based-Conversational-Assistant-for-University-Admissions' },
    ],
  },
  {
    id: 'digital-fte',
    name: 'Digital FTE',
    short: 'Autonomous business agent',
    kicker: 'Hackathon · Agents',
    context: 'Hackathon project, solo',
    points: [
      'Human-in-the-loop autonomous agent: PM2-managed Python watchers (Gmail, filesystem) feed an Obsidian vault.',
      'A rule-based planning engine handles YAML-configured risk classification, prompt-injection filtering and JSONL audit logging.',
      'Approved actions run through Claude Code skills across Gmail, LinkedIn, X, Facebook, Instagram and Odoo CRM, using Playwright and native APIs.',
      'Covered with pytest unit and integration tests; containerized with Docker.',
    ],
    highlight: 'Nothing leaves without a human approval gate, and every action lands in an audit log.',
    stack: ['Python', 'Claude Code skills', 'Playwright', 'Gmail API', 'Odoo CRM', 'PM2', 'Docker', 'Obsidian'],
    links: [{ label: 'Repository', href: 'https://github.com/metachemist/Full-Time-Employee' }],
  },
  {
    id: 'physical-ai',
    name: 'Physical AI Textbook',
    short: 'AI textbook with RAG',
    kicker: 'Hackathon · RAG',
    context: 'Hackathon project, solo',
    points: [
      'AI textbook platform: Docusaurus frontend, FastAPI backend, Qdrant vector search with sentence-transformers embeddings, an OpenRouter LLM gateway and Neon Postgres.',
      'Selected-text Q&A, content personalization, Urdu translation and retrieval-tool agents.',
      'A 30-question golden-set benchmark script and CI/CD workflows.',
    ],
    highlight: 'Highlight any passage and ask about it, in English or Urdu.',
    stack: ['Docusaurus', 'FastAPI', 'Qdrant', 'sentence-transformers', 'OpenRouter', 'PostgreSQL (Neon)', 'Alembic'],
    links: [{ label: 'Repository', href: 'https://github.com/metachemist/Physical-AI-Textbook-with-RAG' }],
  },
  {
    id: 'evolution-of-todo',
    name: 'Evolution of Todo',
    short: 'Full-stack task manager',
    kicker: 'Hackathon · Full stack',
    context: 'Hackathon project, solo, spec-driven',
    points: [
      'Full-stack task manager with JWT auth, layered FastAPI routes / services / schemas and six Alembic migrations.',
      'Rate-limiting middleware (1,000 requests/hour per user, 100/hour per IP on auth endpoints) with in-memory and Redis adapters and a configurable fail-open / fail-closed policy.',
      'pytest suites for routes, models and migrations, plus performance and Locust load tests; GitHub Actions CI.',
      'Developed spec-first, with written specs and ADRs.',
    ],
    highlight: 'Rate limiting that can fail open or closed, load-tested with Locust.',
    stack: ['Next.js (App Router)', 'TypeScript', 'FastAPI', 'Alembic', 'PostgreSQL (Neon)', 'Redis', 'pytest', 'Locust', 'GitHub Actions'],
    links: [
      { label: 'Live demo', href: 'https://focentra-productivity.vercel.app' },
      { label: 'Repository', href: 'https://github.com/metachemist/Evolution-of-TodoList' },
    ],
  },
  {
    id: 'proposal-engine',
    name: 'B2B Proposal Engine',
    short: 'RAG proposal generation',
    kicker: 'Client project · n8n',
    context: 'Client project, VK Agents',
    points: [
      'RAG proposal pipeline in n8n: client brief, GPT-4o-mini metadata classification, pgvector match against past proposals and GPT-4o structured JSON output.',
      'Output populates a Google Slides template, exports to PDF and syncs to Drive.',
    ],
    highlight: 'A Gmail approve/reject webhook gates final delivery.',
    stack: ['n8n', 'GPT-4o', 'GPT-4o-mini', 'OpenAI Embeddings', 'Supabase (pgvector)', 'Google Workspace APIs'],
  },
  {
    id: 'cold-email',
    name: 'Cold-Email System',
    short: 'Four-workflow outreach',
    kicker: 'Client project · n8n',
    context: 'Client project, VK Agents',
    points: [
      'Lead filtering from Google Sheets and ICP-based templates sent through the Zoho Mail API.',
      'Threaded day-2 and day-3 follow-ups that keep the conversation in one thread.',
      'Open-tracking webhooks that log engagement to the CRM.',
    ],
    highlight: 'Four workflows, one thread per lead, every open logged to the CRM.',
    stack: ['n8n', 'Zoho Mail API', 'Google Sheets', 'Webhooks', 'OAuth 2.0'],
  },
  {
    id: 'nlp-error-detection',
    name: 'NLP Based Grammar and Spelling Error Detection',
    short: 'Layered NLP error detection',
    kicker: 'NLP · Python',
    context: 'Open-source project',
    points: [
      'Layered NLP pipeline that flags spelling and grammar mistakes in English text and highlights them in a Streamlit web app.',
      'spaCy tokenization and sentence segmentation, then dictionary and edit-distance spelling correction with pyspellchecker.',
      'About seven hand-written grammar rules over POS tags and the dependency parse.',
      'Optional T5 seq2seq grammar correction from Hugging Face, diffed against the input; evaluated on a 36-pair minimal-pair test set.',
    ],
    highlight: 'The rule-based layers run offline in milliseconds; the Transformer layer is optional.',
    stack: ['Python', 'spaCy', 'pyspellchecker', 'Hugging Face Transformers', 'T5', 'Streamlit'],
    links: [
      { label: 'Live demo', href: 'https://nlp-based-grammar-and-spelling-error-detection.streamlit.app/' },
      { label: 'Repository', href: 'https://github.com/metachemist/NLP-Based-Grammar-and-Spelling-Error-Detection' },
    ],
  },
];


function DocIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8" />
    </svg>
  );
}

/** The folder illustration: back panel, three fanned papers and a front flap. */
function FolderScene({ title, kicker }: { title: string; kicker: string }) {
  return (
    <span className="pf-scene" aria-hidden="true">
      <span className="pf-back" />
      <span className="pf-paper pf-paper-back">
        <DocIcon />
      </span>
      <span className="pf-paper pf-paper-preview">
        <span className="pf-case">
          <small>{kicker}</small>
          <strong>{title}</strong>
        </span>
      </span>
      <span className="pf-paper pf-paper-front">
        <DocIcon />
        <span className="pf-lines" />
      </span>
      <span className="pf-front">
        <span className="pf-title">{title}</span>
        <span className="pf-icon">↗</span>
      </span>
    </span>
  );
}

function FolderItem({ index, children }: { index: number; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** A grid of folders that open into a case study below the grid. */
function ProjectGroup({ projects }: { projects: FeaturedProject[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = projects.find((p) => p.id === openId) ?? null;
  const studyId = `study-${projects[0].id}`;

  return (
    <>
      <div className="pf-grid">
        {projects.map((p, i) => {
          const expanded = openId === p.id;
          return (
            <FolderItem key={p.id} index={i}>
              <button
                type="button"
                className="pf-folder"
                aria-expanded={expanded}
                aria-controls={studyId}
                onClick={() => setOpenId(expanded ? null : p.id)}
              >
                <span className="sr-only">{expanded ? 'Close' : 'Open'} {p.name}</span>
                <FolderScene title={p.name} kicker={p.kicker} />
              </button>
              <div className="pf-caption">
                <span>{p.short}</span>
                <button type="button" className="pf-action" onClick={() => setOpenId(expanded ? null : p.id)}>
                  {expanded ? 'Close' : 'Read case study'} <span aria-hidden="true">{expanded ? '×' : '↗'}</span>
                </button>
              </div>
            </FolderItem>
          );
        })}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {open && (
          <motion.article
            key={open.id}
            id={studyId}
            className="pf-study"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div>
              <p className="pf-study-label">{open.context}</p>
              <h3>{open.name}</h3>
              <ul className="pf-study-points">
                {open.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <p className="pf-study-lead">{open.highlight}</p>
            </div>
            <div>
              <p className="pf-study-label">Built with</p>
              <ul className="sc-mosaic small">
                {open.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {open.links && (
                <div className="pf-study-links">
                  {open.links.map((l) => (
                    <a key={l.href} className="sc-link" href={l.href} target="_blank" rel="noopener noreferrer">
                      {l.label} <span className="sc-arrow" aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </>
  );
}

export function ProjectsSection({ username }: { username: string }) {
  return (
    <section id="projects" className="sc-section">
      <div className="sc-wrap">
        <SectionHeading
          title="Featured Projects"
          aside={
            <a className="sc-link" href={`https://github.com/${username}`} target="_blank" rel="noopener noreferrer">
              GitHub <span className="sc-arrow" aria-hidden="true">↗</span>
            </a>
          }
        />
        <p className="sc-intro">
          RAG systems, agents, client automations and full-stack apps, built end to end with tests, migrations and CI. Open a folder to
          see how it works.
        </p>

        <ProjectGroup projects={products} />
      </div>
    </section>
  );
}
