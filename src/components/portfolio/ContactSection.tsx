'use client';

import { useState, type FormEvent } from 'react';
import { RevealHeading } from './RevealHeading';
import { WaveText } from './WaveText';
import { siteConfig } from '@/lib/site-config';

interface ContactSectionProps {
  email: string;
  location: string;
}

export function ContactSection({ email, location }: ContactSectionProps) {
  const [form, setForm] = useState({ name: '', from: '', message: '' });

  // No backend: the form opens a pre-filled draft in the visitor's mail app.
  const createDraft = (e: FormEvent) => {
    e.preventDefault();
    const subject = form.name ? `Hello from ${form.name}` : 'Hello from your portfolio';
    const signature = [form.name && `— ${form.name}`, form.from].filter(Boolean).join('\n');
    const body = signature ? `${form.message}\n\n${signature}` : form.message;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="contact" className="sc-section">
      <div className="sc-wrap ct-layout">
        <div className="ct-opening">
          <RevealHeading text="Let’s talk." />
          <p>
            Whether it&apos;s a forward-deployed, AI, full stack or backend role, or an automation that&apos;s eating
            your week, my inbox is open. Based in {location}, working remotely.
          </p>

          <div id="resumes" className="ct-resumes">
            <p>Pick the resume for your role</p>
            <ul>
              {siteConfig.resumes.map((r) => (
                <li key={r.href}>
                  <a className="wave-target" href={r.href} target="_blank" rel="noopener noreferrer">
                    <WaveText text={r.role} />
                    <span aria-hidden="true">PDF ↓</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <form className="ct-form" onSubmit={createDraft}>
          <div className="ct-field">
            <label htmlFor="ct-name">Your name</label>
            <input
              id="ct-name"
              name="name"
              autoComplete="name"
              placeholder="What should I call you?"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="ct-field">
            <label htmlFor="ct-email">Email address</label>
            <input
              id="ct-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={form.from}
              onChange={(e) => setForm({ ...form, from: e.target.value })}
            />
          </div>
          <div className="ct-field ct-wide">
            <label htmlFor="ct-message">What do you have in mind?</label>
            <textarea
              id="ct-message"
              name="message"
              required
              placeholder="An agent, a pipeline, a role…"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </div>
          <div className="ct-wide">
            <button type="submit" className="ct-submit wave-target">
              <WaveText text="Create email draft" />
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
