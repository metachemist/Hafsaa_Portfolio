'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useGithubData } from '@/hooks/use-github-data';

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
  { label: 'Contributions', value: stats.totalContributions },
  { label: 'Current Streak', value: stats.currentStreak, suffix: ' days' },
  { label: 'Longest Streak', value: stats.longestStreak, suffix: ' days' },
];

export function StatsDashboard({ username }: StatsDashboardProps) {
  const { data, error } = useGithubData<Stats>(`/api/github/stats?username=${username}`);
  const stats = data ?? ZERO_STATS;

  return (
    <section id="stats" className="py-24 px-6" style={{ borderTop: '1px solid var(--ed-border)' }}>
      <div className="container mx-auto max-w-6xl">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="section-label mb-12"
        >
          GitHub Stats
        </motion.p>

        {error && (
          <div
            className="mb-6 p-4 rounded-lg text-sm"
            style={{ background: 'rgba(180,80,80,0.1)', border: '1px solid rgba(180,80,80,0.2)', color: '#f08080', fontFamily: 'var(--font-sans), sans-serif' }}
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px" style={{ background: 'var(--ed-border)' }}>
          {statItems(stats).map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="px-5 py-6"
              style={{ background: 'var(--ed-bg)' }}
            >
              <div
                className="text-3xl font-semibold mb-1"
                style={{ fontFamily: 'var(--font-serif), Playfair Display, serif', color: 'var(--ed-text)' }}
              >
                <AnimatedNumber value={item.value} />{item.suffix || ''}
              </div>
              <div className="text-xs" style={{ color: 'var(--ed-muted)', fontFamily: 'var(--font-sans), sans-serif' }}>
                {item.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
