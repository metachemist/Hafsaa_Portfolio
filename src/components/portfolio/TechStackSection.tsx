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
    title: 'AI & Automation',
    note: 'LLM apps, agentic workflows, RAG and production automation pipelines.',
    items: ['LLMs', 'RAG', 'Agentic Workflows', 'Prompt Engineering', 'LangGraph', 'CrewAI', 'MCP Servers', 'Vector Search', 'n8n', 'Claude', 'Hugging Face'],
  },
  {
    title: 'Languages & Frameworks',
    note: 'Typed full-stack builds, REST APIs and LLM integration.',
    items: ['TypeScript', 'Python', 'JavaScript', 'Next.js', 'React', 'FastAPI', 'Node.js', 'Tailwind CSS', 'Java', 'C', 'HTML5', 'CSS3'],
  },
  {
    title: 'Data, Cloud & Tools',
    note: 'Databases, vector stores, deployment and day-to-day tooling.',
    items: ['PostgreSQL', 'Supabase', 'Neon DB', 'Docker', 'Vercel', 'Render', 'Git & GitHub', 'Postman', 'Linux'],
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
