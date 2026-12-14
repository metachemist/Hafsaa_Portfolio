'use client';

import Image from 'next/image';
import { siteConfig } from '@/lib/site-config';
import { WaveText } from './WaveText';

interface FooterProps {
  name: string;
}

const links = [
  { href: '#about-me', label: 'About' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#techstack', label: 'Skills' },
  { href: '#education', label: 'Background' },
  { href: '#stats', label: 'GitHub' },
  { href: '#contact', label: 'Contact' },
];

export function Footer({ name }: FooterProps) {
  const firstName = name.split(' ')[0];

  return (
    <footer className="fx">
      <div className="fx-top fx-wrap">
        <div className="fx-id">
          <h2>{firstName}.</h2>
          <p>
            AI, full stack &amp;
            <br />
            backend engineer.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <p>Explore</p>
          <div className="fx-links">
            {links.map((l) => (
              <a key={l.href} className="wave-target" href={l.href}>
                <WaveText text={l.label} />
              </a>
            ))}
          </div>
        </nav>

        <div className="fx-contact">
          <p>Get in touch</p>
          <a className="fx-mail wave-target" href={`mailto:${siteConfig.email}`}>
            <WaveText text={siteConfig.email} />
            <span aria-hidden="true">↗</span>
          </a>
          <div className="fx-socials">
            <a className="wave-target" href={siteConfig.githubUrl} target="_blank" rel="noopener noreferrer">
              <WaveText text="GitHub" />
            </a>
            <a className="wave-target" href={siteConfig.linkedinUrl} target="_blank" rel="noopener noreferrer">
              <WaveText text="LinkedIn" />
            </a>
          </div>
          <span className="fx-copy">
            © {new Date().getFullYear()} {name} · {siteConfig.location}
          </span>
        </div>
      </div>

      <div className="fx-finale">
        <div className="fx-head fx-wrap">
          <p>See you around.</p>
          <a href="#hero" className="wave-target">
            <WaveText text="Back to top" />
            <span aria-hidden="true">↑</span>
          </a>
        </div>

        <div className="fx-scene">
          <Image
            src="/images/footer.png"
            alt="Pixel-art city skyline at dusk, with street lamps and power lines"
            fill
            sizes="100vw"
            unoptimized
            style={{ objectFit: 'cover', objectPosition: 'center bottom', imageRendering: 'pixelated' }}
          />
        </div>

        <div className="fx-bottom fx-wrap">
          <small>Designed &amp; built by {name}.</small>
          <small>Thanks for scrolling all the way down.</small>
        </div>
      </div>
    </footer>
  );
}
