'use client';

import { Fragment } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import type { CSSProperties, ElementType } from 'react';
import { useHasMounted } from '@/hooks/use-has-mounted';

interface RevealHeadingProps {
  text: string;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  /** Seconds between each word. */
  stagger?: number;
}

const wordVariants: Variants = {
  hidden: { y: '115%' },
  visible: { y: '0%' },
};

/**
 * Editorial heading whose words rise into view one after another as it
 * scrolls in. Renders as plain static text until hydrated (and under
 * prefers-reduced-motion), so it is never left invisible if JS fails.
 */
export function RevealHeading({
  text,
  as: Tag = 'h2',
  className,
  style,
  stagger = 0.08,
}: RevealHeadingProps) {
  // Progressive enhancement: the server HTML and the first client render are
  // plain, visible text. The animated (initially clipped) version only takes
  // over once React has hydrated on a browser that can actually run the
  // in-view trigger. If JS fails, hydration breaks, or IntersectionObserver is
  // missing, the heading simply stays readable instead of hidden forever.
  const prefersReducedMotion = useReducedMotion();
  const hasMounted = useHasMounted();
  const canAnimate =
    hasMounted &&
    !prefersReducedMotion &&
    typeof window !== 'undefined' &&
    'IntersectionObserver' in window;
  const words = text.split(' ');

  if (!canAnimate) {
    return (
      <Tag className={className} style={style}>
        {text}
      </Tag>
    );
  }

  return (
    <Tag className={className} style={style} aria-label={text}>
      {words.map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span
            aria-hidden
            style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom' }}
          >
            <motion.span
              style={{ display: 'inline-block', willChange: 'transform', paddingBottom: '0.12em' }}
              variants={wordVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-12% 0px' }}
              transition={{ delay: i * stagger, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Tag>
  );
}
