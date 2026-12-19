'use client';

import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/lib/site-config';
import { WaveText } from './WaveText';

/** "Download resume" button that opens a menu of the role-specific resumes. */
export function ResumeMenu({ menuId }: { menuId: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="bx-resume" ref={rootRef}>
      <button
        type="button"
        className="bx-btn wave-target"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        <WaveText text="Download resume" />
        <span aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <ul id={menuId} className="bx-resume-menu">
          {siteConfig.resumes.map((r) => (
            <li key={r.href}>
              <a href={r.href} download onClick={() => setOpen(false)}>
                {r.role}
                <span aria-hidden="true">PDF ↓</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
