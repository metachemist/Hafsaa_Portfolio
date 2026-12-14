'use client';

import { motion } from 'framer-motion';
import { SectionHeading } from './SectionHeading';
import { useEffect, useState } from 'react';
import { useGithubData } from '@/hooks/use-github-data';
import { ContributionHeatmap } from './ContributionHeatmap';
import { ActivityFeed } from './ActivityFeed';

interface Stats {
  totalRepos: number;
  totalStars: number;
  totalForks: number;
  followers: number;
  following: number;
  currentStreak: number;
  longestStreak: number;
  totalContributions: number;
}

interface StatsDashboardProps {
  username: string;
}

const ZERO_STATS: Stats = {
  totalRepos: 0, totalStars: 0, totalForks: 0, followers: 0,
  following: 0, currentStreak: 0, longestStreak: 0, totalContributions: 0,
};

/**
 * Counts up to `value` over 2s.
 *
 * Used to be a `setInterval` firing 50 times per stat (300 state updates across
 * the grid for one data load). A single `requestAnimationFrame` loop is smoother,
 * stops on its own when the tab is backgrounded, and honours reduced-motion —
 * in that case `display` stays null and the real value renders directly.
 */
const AnimatedNumber = ({ value }: { value: number }) => {
  const [display, setDisplay] = useState<number | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const duration = 2000;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out
      setDisplay(Math.round(value * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{(display ?? value).toLocaleString()}</>;
};

const statItems = (stats: Stats) => [
  { label: 'Repositories', value: stats.totalRepos },
  { label: 'Total Stars', value: stats.totalStars },
  { label: 'Followers', value: stats.followers },
  { label: 'All-time Contributions', value: stats.totalContributions },
  { label: 'Current Streak', value: stats.currentStreak, suffix: ' days' },
  { label: 'Longest Streak', value: stats.longestStreak, suffix: ' days' },
];

export function StatsDashboard({ username }: StatsDashboardProps) {
  const { data, error } = useGithubData<Stats>(`/api/github/stats?username=${username}`);
  const stats = data ?? ZERO_STATS;

  return (
    <section id="stats" className="sc-section">
      <div className="sc-wrap">
        <SectionHeading
          title="In the open."
          aside={
            <a className="sc-link" href={`https://github.com/${username}`} target="_blank" rel="noopener noreferrer">
              View GitHub <span className="sc-arrow" aria-hidden="true">↗</span>
            </a>
          }
        />

        {error && <p className="sc-error">{error}</p>}

        <dl className="gh-strip">
          {statItems(stats).map((item, i) => (
            <motion.div
              key={item.label}
              className="gh-stat"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <dd>
                <AnimatedNumber value={item.value} />
                {item.suffix && <small>{item.suffix.trim()}</small>}
              </dd>
              <dt>{item.label}</dt>
            </motion.div>
          ))}
        </dl>

        <div className="gh-split">
          <ContributionHeatmap username={username} />
          <ActivityFeed username={username} />
        </div>
      </div>
    </section>
  );
}
