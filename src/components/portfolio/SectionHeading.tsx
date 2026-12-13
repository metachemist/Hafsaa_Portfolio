import type { ReactNode } from 'react';
import { RevealHeading } from './RevealHeading';

interface SectionHeadingProps {
  title: string;
  /** Small muted line (or link) aligned to the heading's baseline on the right. */
  aside?: ReactNode;
}

/** Large left-aligned heading with a quiet aside, shared by every section. */
export function SectionHeading({ title, aside }: SectionHeadingProps) {
  return (
    <div className="sc-heading">
      <RevealHeading text={title} className="sc-h2" />
      {aside && <div className="sc-aside">{aside}</div>}
    </div>
  );
}
