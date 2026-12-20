'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Fragment, useState, type ReactNode } from 'react';
import { SectionHeading } from './SectionHeading';

interface FeaturedProject {
  id: string;
  name: string;
  /** Caption under the folder. */
  short: string;
  /** Small label on the folder's preview paper. */
  kicker: string;
  /** One plain-English sentence: what it is and who it is for. */
  summary: string;
  /** Quick facts, shown as a label / value list. */
  facts: { label: string; value: string }[];
  /** Why it was needed. Only where the source material supports it. */
  problem?: string;
  /** Short, labelled bullets: "Label: what it does." */
  built: { label: string; text: string }[];
  /** The outcome, in one or two sentences. */
  result: string;
  stack: string[];
  links?: { label: string; href: string }[];
}

const products: FeaturedProject[] = [
  {
    id: 'rehnuma',
    name: 'Rehnuma',
    short: 'Admissions assistant',
    kicker: 'Final year project I · RAG',
    summary:
      'A chat assistant that answers University of Karachi admission questions in English and Roman Urdu, using the university\u2019s own documents.',
    facts: [
      { label: 'Type', value: 'Final year project I' },
      { label: 'Hosting', value: 'Vercel, Render, Neon' },
    ],
    problem:
      'Students ask the same admission questions in different words and in two languages, and every answer has to come from official documents. Keyword search alone missed too many of the right passages.',
    built: [
      { label: 'Hybrid search', text: 'Keyword search (PostgreSQL full-text) and meaning-based search (pgvector), merged with Reciprocal Rank Fusion.' },
      { label: 'Answers', text: 'Gemini writes the reply, retrying and falling back to a second model if a call fails.' },
      { label: 'Chat app', text: 'Next.js interface with streaming replies, JWT login and an admin dashboard.' },
      { label: 'API', text: 'FastAPI with Redis caching, rate limiting and four Alembic migrations.' },
      { label: 'Model switch', text: 'Moved every embedding from OpenAI to Gemini when the API budget ran out, with a migration and a full re-embed.' },
      { label: 'Testing', text: 'pytest unit tests and a GitHub Actions pipeline (ruff, pytest against a pgvector Postgres).' },
    ],
    result:
      'On 38 labelled test questions, hybrid search put the right passage in the top 5 results 89% of the time, up from 76% with keyword search alone.',
    stack: ['Next.js 14', 'TypeScript', 'FastAPI', 'PostgreSQL', 'pgvector', 'Redis', 'Alembic', 'Gemini API'],
    links: [
      { label: 'Live demo', href: 'https://hybrid-retrieval-based-conversation-indol.vercel.app' },
      { label: 'Repository', href: 'https://github.com/metachemist/Hybrid-Retrieval-Based-Conversational-Assistant-for-University-Admissions' },
    ],
  },
  {
    id: 'mcp-trust-layer',
    name: 'MCP Trust Layer',
    short: 'Guardrails for AI tool calls',
    kicker: 'Final year project II · Security',
    summary:
      'A guard that sits between an AI assistant and the tools it can use, checking every action against a policy before anything happens.',
    facts: [
      { label: 'Type', value: 'Final year project II' },
      { label: 'Role', value: 'Solo' },
    ],
    problem:
      'Through MCP, an assistant can delete files, send email or issue refunds. A poisoned tool description or an instruction hidden in a document can talk it into doing real damage.',
    built: [
      { label: 'Policy proxy', text: 'Wraps any MCP server and checks each tool call against a YAML policy: allow, deny, redact or hold for a person to approve.' },
      { label: 'Three checks', text: 'Rules on the request (recursive deletes, secret files, refund limits and hourly caps), redaction of keys and passwords in results, and pinned tool definitions that catch tools changed after approval.' },
      { label: 'Approvals', text: 'A local dashboard to approve or deny held calls, locked to this machine with a per-launch token so a web page cannot approve for you.' },
      { label: 'Audit log', text: 'Every decision is chained to the previous one with SHA-256, so a verify command spots any edited or deleted record.' },
      { label: 'Evaluation', text: '73 scripted scenarios (45 attacks, 28 normal tasks) replayed against mock file, payment and email servers, including a held-out set written before tuning; 72 pytest tests.' },
    ],
    result:
      'Attacks that got through fell from 96% with no guard to 11% under the full policy (33% on the held-out set), while 89% of normal tasks still finished and each call took 3.7 ms longer.',
    stack: ['Python', 'MCP', 'Pydantic', 'PyYAML', 'pytest', 'uv'],
    links: [{ label: 'Repository', href: 'https://github.com/metachemist/mcp-trust-layer' }],
  },
  {
    id: 'digital-fte',
    name: 'Digital FTE',
    short: 'Autonomous business agent',
    kicker: 'Hackathon · Agents',
    summary:
      'An AI agent that watches email and files, prepares business tasks, and only carries them out after a person approves them.',
    facts: [
      { label: 'Type', value: 'Hackathon project' },
      { label: 'Role', value: 'Solo' },
    ],
    problem:
      'An agent that can post, email and update a CRM is useful, but it should never act on its own. Every action needed a human check and a record.',
    built: [
      { label: 'Watchers', text: 'Python scripts, kept alive by PM2, watch Gmail and the file system and drop tasks into an Obsidian vault.' },
      { label: 'Safety checks', text: 'A rule-based planner sorts tasks by risk (rules in YAML), filters prompt-injection attempts and logs to JSONL.' },
      { label: 'Actions', text: 'Approved tasks run as Claude Code skills across Gmail, LinkedIn, X, Facebook, Instagram and Odoo CRM.' },
      { label: 'Testing', text: 'pytest unit and integration tests; packaged with Docker.' },
    ],
    result: 'Nothing goes out without a human approval, and every action lands in an audit log.',
    stack: ['Python', 'Claude Code skills', 'Playwright', 'Gmail API', 'Odoo CRM', 'PM2', 'Docker', 'Obsidian'],
    links: [{ label: 'Repository', href: 'https://github.com/metachemist/Full-Time-Employee' }],
  },
  {
    id: 'learn-mcp',
    name: 'Learn MCP',
    short: 'Remote MCP servers',
    kicker: 'Bootcamp · MCP',
    summary:
      'Remote MCP servers on Cloudflare Workers that Claude and ChatGPT can connect to, built step by step in a Panaversity bootcamp.',
    facts: [
      { label: 'Type', value: 'Bootcamp work' },
      { label: 'Scope', value: 'Steps 00 to 02' },
      { label: 'Hosting', value: 'Cloudflare Workers' },
    ],
    built: [
      { label: 'Stateless server', text: 'Builds a fresh MCP server for every request, so any copy of the Worker can answer any call.' },
      { label: 'Concurrency test', text: '20 tool calls at once, which catches a shared-server bug that one-at-a-time tests miss.' },
      { label: 'Notes tools', text: 'List, read, save and delete notes in Workers KV, with paged lists, strict Zod schemas, helpful error messages and a warning flag on delete.' },
      { label: 'Tool design', text: 'A written side-by-side of a deliberately bad tool and a good one, showing why the model picks the good one.' },
      { label: 'Testing', text: '17 tests in the Workers runtime, plus plain-language prompts tried in Claude and ChatGPT.' },
    ],
    result:
      'Claude picked the right tool for all five plain-language prompts; ChatGPT did too once the connector had a clear name and description.',
    stack: ['TypeScript', 'Cloudflare Workers', 'Workers KV', 'MCP', 'Zod', 'Vitest'],
    links: [
      { label: 'Step 01 code', href: 'https://github.com/metachemist/learn-mcp/tree/main/step-01-hello-world' },
      { label: 'Step 02 code', href: 'https://github.com/metachemist/learn-mcp/tree/main/step-02-tool-design' },
    ],
  },
  {
    id: 'physical-ai',
    name: 'Physical AI Textbook',
    short: 'AI textbook with RAG',
    kicker: 'Hackathon · RAG',
    summary: 'An online textbook with a built-in AI tutor: highlight any passage and ask about it, in English or Urdu.',
    facts: [
      { label: 'Type', value: 'Hackathon project' },
      { label: 'Role', value: 'Solo' },
    ],
    built: [
      { label: 'Ask about a passage', text: 'Select text and ask a question; answers are grounded in the book\u2019s own content.' },
      { label: 'Search', text: 'Qdrant vector search over sentence-transformers embeddings, with answers generated through OpenRouter.' },
      { label: 'Reader tools', text: 'Content personalisation, Urdu translation and agents that call retrieval tools.' },
      { label: 'Platform', text: 'Docusaurus front end, FastAPI back end and Neon Postgres, with CI/CD workflows.' },
    ],
    result: 'Answer quality is checked by a benchmark script against a 30-question golden set.',
    stack: ['Docusaurus', 'FastAPI', 'Qdrant', 'sentence-transformers', 'OpenRouter', 'PostgreSQL (Neon)', 'Alembic'],
    links: [{ label: 'Repository', href: 'https://github.com/metachemist/Physical-AI-Textbook-with-RAG' }],
  },
  {
    id: 'evolution-of-todo',
    name: 'Evolution of Todo',
    short: 'Full-stack task manager',
    kicker: 'Hackathon · Full stack',
    summary: 'A full-stack task manager, written spec-first, with a back end built and tested like a production service.',
    facts: [
      { label: 'Type', value: 'Hackathon project' },
      { label: 'Role', value: 'Solo' },
      { label: 'Process', value: 'Specs and ADRs first' },
    ],
    built: [
      { label: 'Back end', text: 'FastAPI split into routes, services and schemas, with JWT login and six Alembic migrations.' },
      { label: 'Rate limits', text: '1,000 requests an hour per user, and 100 an hour per IP on login endpoints, stored in memory or Redis.' },
      { label: 'Failure policy', text: 'If the limiter\u2019s store is down, it can let traffic through (fail open) or block it (fail closed).' },
      { label: 'Testing', text: 'pytest for routes, models and migrations, plus performance and Locust load tests in GitHub Actions.' },
    ],
    result: 'A rate limiter you can set to fail open or closed, checked under load with Locust.',
    stack: ['Next.js', 'TypeScript', 'FastAPI', 'Alembic', 'PostgreSQL (Neon)', 'Redis', 'pytest', 'Locust', 'GitHub Actions'],
    links: [
      { label: 'Live demo', href: 'https://focentra-productivity.vercel.app' },
      { label: 'Repository', href: 'https://github.com/metachemist/Evolution-of-TodoList' },
    ],
  },
  {
    id: 'proposal-engine',
    name: 'B2B Proposal Generation Engine',
    short: 'Proposal generation',
    kicker: 'Client project · n8n',
    summary: 'An n8n workflow that turns a client brief into a finished proposal deck, drawing on the most similar past proposals.',
    facts: [
      { label: 'Type', value: 'Client project' },
      { label: 'For', value: 'VK Agents' },
    ],
    built: [
      { label: 'Read the brief', text: 'GPT-4o-mini tags the incoming brief with metadata.' },
      { label: 'Find similar work', text: 'pgvector (Supabase) matches it against past proposals.' },
      { label: 'Write', text: 'GPT-4o drafts the new proposal as structured JSON.' },
      { label: 'Deliver', text: 'Fills a Google Slides template, exports a PDF and saves it to Drive.' },
    ],
    result: 'A Gmail approve / reject step means nothing reaches the client until someone signs off.',
    stack: ['n8n', 'GPT-4o', 'GPT-4o-mini', 'OpenAI Embeddings', 'Supabase (pgvector)', 'Google Workspace APIs'],
  },
  {
    id: 'cold-email',
    name: 'Cold Emailing System for Zoho Mail',
    short: 'Outreach automation',
    kicker: 'Client project · n8n',
    summary: 'An n8n outreach system that sends tailored cold emails, follows up in the same thread and logs every open.',
    facts: [
      { label: 'Type', value: 'Client project' },
      { label: 'For', value: 'VK Agents' },
    ],
    built: [
      { label: 'Leads', text: 'Filters leads from Google Sheets and picks a template by ideal customer profile (ICP).' },
      { label: 'Sending', text: 'Sends through the Zoho Mail API.' },
      { label: 'Follow-ups', text: 'Day-2 and day-3 follow-ups reply inside the original thread.' },
      { label: 'Tracking', text: 'Open-tracking webhooks log engagement to the CRM.' },
    ],
    result: 'Four workflows, one thread per lead, and every open logged to the CRM.',
    stack: ['n8n', 'Zoho Mail API', 'Google Sheets', 'Webhooks', 'OAuth 2.0'],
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
            <div className="pf-study-bar">
              <span>Project details</span>
              <button type="button" className="pf-close" onClick={() => setOpenId(null)} aria-label={`Close ${open.name}`}>
                ×
              </button>
            </div>
            <div className="pf-study-grid">
              <div className="pf-study-intro">
                <h3>{open.name}</h3>
                <p className="pf-study-kicker">{open.kicker}</p>
                <p className="pf-study-summary">{open.summary}</p>
                <dl className="pf-facts">
                  {open.facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="pf-stack" aria-label="Built with">
                  {open.stack.map((t, i) => (
                    <Fragment key={t}>
                      {i > 0 && <span aria-hidden="true"> / </span>}
                      {t}
                    </Fragment>
                  ))}
                </p>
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
              <div className="pf-study-body">
                {open.problem && (
                  <section>
                    <h4>The problem</h4>
                    <p>{open.problem}</p>
                  </section>
                )}
                <section>
                  <h4>What I built</h4>
                  <ul className="pf-built">
                    {open.built.map((b) => (
                      <li key={b.label}>
                        <strong>{b.label}:</strong> {b.text}
                      </li>
                    ))}
                  </ul>
                </section>
                <section>
                  <h4>The result</h4>
                  <p className="pf-result">{open.result}</p>
                </section>
              </div>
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
