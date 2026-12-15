'use client';

import { motion } from 'framer-motion';
import { SectionHeading } from './SectionHeading';

interface Specimen {
  title: string;
  note: string;
  items: string[];
}

const specimens: Specimen[] = [
  {
    title: 'AI & Agents',
    note: 'Retrieval, agents and the evals that show they work.',
    items: ['RAG', 'Hybrid search', 'Embeddings', 'Evals', 'Prompt engineering', 'Agentic workflows', 'Voice agents', 'MCP', 'OpenAI API', 'Gemini API', 'Claude API', 'Claude Code', 'OpenRouter', 'sentence-transformers'],
  },
  {
    title: 'Backend & APIs',
    note: 'Authenticated, rate-limited services with migrations and tests.',
    items: ['FastAPI', 'REST APIs', 'OAuth 2.0', 'JWT', 'Webhooks', 'SQLAlchemy', 'Alembic'],
  },
  {
    title: 'Languages & Frontend',
    note: 'Typed interfaces with streaming responses and dashboards.',
    items: ['Python', 'TypeScript', 'JavaScript', 'C', 'Next.js', 'React', 'Tailwind CSS', 'ShadCN UI', 'Docusaurus'],
  },
  {
    title: 'Data & Vector Stores',
    note: 'Relational, vector and cache layers.',
    items: ['PostgreSQL', 'pgvector', 'Qdrant', 'Supabase', 'Neon', 'Redis'],
  },
  {
    title: 'Automation & Integrations',
    note: 'Client workflows wired across the tools teams already use.',
    items: ['n8n', 'Playwright', 'Gmail API', 'Google Workspace APIs', 'Zoho Mail API', 'Odoo CRM', 'Firecrawl', 'Obsidian'],
  },
  {
    title: 'Testing, CI & Deployment',
    note: 'From pytest to GPU instances.',
    items: ['pytest', 'Locust', 'ruff', 'GitHub Actions', 'Docker', 'Git', 'Linux', 'PM2', 'Vercel', 'Render', 'RunPod', 'Hugging Face Spaces'],
  },
];

export function TechStackSection() {
  return (
    <section id="techstack" className="sc-section">
      <div className="sc-wrap">
        <SectionHeading
          title="Tech Stack"
          aside={
            <>
              The tools behind
              <br /> my work.
            </>
          }
        />

        <div className="sk-specimens">
          {specimens.map((s, i) => (
            <motion.article
              key={s.title}
              className="sk-specimen"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <h3>{s.title}</h3>
              <p className="sk-note">{s.note}</p>
              <ul className="sc-mosaic">
                {s.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
