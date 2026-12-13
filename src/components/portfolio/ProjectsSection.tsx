'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useGithubData } from '@/hooks/use-github-data';
import { SectionHeading } from './SectionHeading';

interface FeaturedProject {
  id: string;
  name: string;
  short: string;
  kicker: string;
  description: string;
  stack: string[];
  highlight: string;
}

const featuredProjects: FeaturedProject[] = [
  {
    id: 'proposal-engine',
    name: 'Proposal Engine',
    short: 'RAG proposal generation',
    kicker: 'n8n · RAG · GPT-4o',
    description:
      'RAG-powered proposal generation pipeline in n8n: webhook ingests a client brief → GPT-4o-mini classifies metadata → brief is embedded and matched against a Supabase pgvector store → top-3 results injected as context → GPT-4o outputs a structured JSON proposal.',
    stack: ['n8n', 'GPT-4o', 'OpenAI Embeddings', 'Supabase pgvector', 'Google Slides API', 'Drive API', 'Gmail API'],
    highlight: 'Fully automated document delivery: Slides → PDF → Drive → Gmail approve/reject webhook with zero manual formatting.',
  },
  {
    id: 'cold-outreach',
    name: 'Cold Outreach',
    short: 'B2B email automation',
    kicker: 'n8n · Zoho · OAuth 2.0',
    description:
      '4-workflow n8n outreach system: daily trigger pulls and filters leads from Google Sheets, injects ICP-specific variables into HTML templates, and sends via Zoho Mail API with day-2 and day-3 follow-ups maintaining thread continuity.',
    stack: ['n8n', 'Zoho Mail API', 'Google Sheets', 'OAuth 2.0'],
    highlight: 'Open-tracking webhook writes engagement events and PKT timestamps to CRM; randomized delays eliminate manual outreach effort.',
  },
  {
    id: 'carousel',
    name: 'Carousel Studio',
    short: 'LinkedIn content pipeline',
    kicker: 'n8n · GPT-4o · PDF.co',
    description:
      '13-node n8n pipeline that parses PDFs via PDF.co API, generates carousel copy with GPT-4o, and uploads to Google Drive — reducing creation time from hours to under 3 minutes with zero manual steps.',
    stack: ['n8n', 'GPT-4o', 'PDF.co API', 'Google Drive'],
    highlight: 'End-to-end automation: PDF parse → AI copy generation → Drive upload in under 3 minutes.',
  },
];

interface Repo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
}

/** Lower-cased repo names shown in the open-source row. */
const featuredRepos = new Set([
  'hybrid-retrieval-based-conversational-assistant-for-university-admissions',
  'full-time-employee',
  'nlp-based-grammar-and-spelling-error-detection',
]);

const prettyRepoName = (name: string) =>
  name
    .split('-')
    .map((w) => (w.length > 3 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');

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

export function ProjectsSection({ username }: { username: string }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = featuredProjects.find((p) => p.id === openId) ?? null;

  const { data, loading, error } = useGithubData<Repo[]>(`/api/github/repos?username=${username}`);
  const repos = (data ?? [])
    .filter((r) => !r.fork && !r.archived && featuredRepos.has(r.name.toLowerCase()))
    .slice(0, 3);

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
          Automation pipelines and AI systems I&apos;ve shipped. Open a folder to see how it works.
        </p>

        <div className="pf-grid">
          {featuredProjects.map((p, i) => {
            const expanded = openId === p.id;
            return (
              <FolderItem key={p.id} index={i}>
                <button
                  type="button"
                  className="pf-folder"
                  aria-expanded={expanded}
                  aria-controls="project-study"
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
              id="project-study"
              className="pf-study"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <h3>{open.name}</h3>
                <p className="pf-study-desc">{open.description}</p>
                <p className="pf-study-lead">{open.highlight}</p>
              </div>
              <div>
                <p className="pf-study-label">Built with</p>
                <ul className="sc-mosaic small">
                  {open.stack.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </motion.article>
          )}
        </AnimatePresence>

        <div className="pf-sub">
          <h3>Open source.</h3>
          <a className="sc-link" href={`https://github.com/${username}?tab=repositories`} target="_blank" rel="noopener noreferrer">
            All repositories <span className="sc-arrow" aria-hidden="true">↗</span>
          </a>
        </div>

        {error && <p className="sc-error">{error}</p>}

        <div className="pf-grid">
          {loading
            ? [0, 1, 2].map((i) => <div key={i} className="sc-skeleton" style={{ height: 260 }} />)
            : repos.map((r, i) => {
                const title = prettyRepoName(r.name);
                return (
                  <FolderItem key={r.id} index={i}>
                    <a className="pf-folder" href={r.html_url} target="_blank" rel="noopener noreferrer">
                      <span className="sr-only">{title} on GitHub</span>
                      <FolderScene title={title} kicker={r.language ?? 'Repository'} />
                    </a>
                    <div className="pf-caption">
                      <span>
                        {r.language ? `${r.language} · ` : ''}
                        updated {formatDistanceToNow(new Date(r.pushed_at), { addSuffix: true })}
                      </span>
                      <a className="pf-action" href={r.html_url} target="_blank" rel="noopener noreferrer">
                        View repo <span aria-hidden="true">↗</span>
                      </a>
                    </div>
                    {r.description && (
                      <p style={{ margin: '0 4px', color: 'var(--sc-soft)', fontSize: 14, lineHeight: 1.6 }}>{r.description}</p>
                    )}
                  </FolderItem>
                );
              })}
        </div>
      </div>
    </section>
  );
}
