'use client';

import { motion } from 'framer-motion';
import { SectionHeading } from './SectionHeading';

const facts = [
  { n: '01', text: 'I started coding during lockdown and have not stopped since.' },
  { n: '02', text: 'I am equally fascinated by design and algorithms — the UI is part of the logic.' },
  { n: '03', text: "Karachi's traffic taught me asynchronous thinking long before I wrote async/await." },
  { n: '04', text: 'I name my projects like they are children — carefully, then immediately second-guess it.' },
  { n: '05', text: "My debugging process: search the error → Stack Overflow → GitHub issues → realize it was a typo." },
];

export function FunFactsSection() {
  return (
    <section id="funfacts" className="sc-section">
      <div className="sc-wrap">
        <SectionHeading
          title="Off the clock."
          aside={
            <>
              Five things you won&apos;t
              <br /> find on my CV.
            </>
          }
        />

        <ol className="ff-list">
          {facts.map((fact, i) => (
            <motion.li
              key={fact.n}
              className="ff-item"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-8% 0px' }}
              transition={{ duration: 0.6, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
            >
              <span>{fact.n}</span>
              <p>{fact.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
