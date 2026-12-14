'use client';

import { useState, type FormEvent } from 'react';
import { SiGithub } from 'react-icons/si';
import { FaLinkedin } from 'react-icons/fa';
import { RevealHeading } from './RevealHeading';
import { WaveText } from './WaveText';
import { siteConfig } from '@/lib/site-config';

interface ContactSectionProps {
  email: string;
  github: string;
  linkedin: string;
  location: string;
}

function CopyIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="8" width="14" height="14" rx="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

export function ContactSection({ email, github, linkedin, location }: ContactSectionProps) {
  const [copyStatus, setCopyStatus] = useState('');
  const [form, setForm] = useState({ name: '', from: '', message: '' });

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus('Email copied.');
    } catch {
      setCopyStatus('Copy failed. Select the address instead.');
    }
    setTimeout(() => setCopyStatus(''), 2400);
  };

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
            Whether it&apos;s an AI, full stack, backend or forward-deployed role, or an automation that&apos;s eating
            your week, my inbox is open. Based in {location}, working remotely.
          </p>

          <div className="ct-details">
            <a className="ct-mail wave-target" href={`mailto:${email}`}>
              <WaveText text={email} />
              <span aria-hidden="true">↗</span>
            </a>
            <button type="button" className="ct-copy" onClick={copyEmail} aria-label="Copy email address">
              <CopyIcon />
            </button>
          </div>
          <span className="ct-status" role="status">
            {copyStatus}
          </span>

          <div className="ct-socials">
            <a href={linkedin} target="_blank" rel="noopener noreferrer">
              <FaLinkedin aria-hidden="true" /> LinkedIn
            </a>
            <a href={github} target="_blank" rel="noopener noreferrer">
              <SiGithub aria-hidden="true" /> GitHub
            </a>
          </div>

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
