'use client';

import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { useGithubData } from '@/hooks/use-github-data';

/**
 * "Recently shipped": her three latest commits, read straight from the
 * commit lists of her most recently pushed repos (see getRecentCommits).
 * GitHub's events feed was dropped because it lags by hours.
 */
interface RecentCommit {
  sha: string;
  message: string;
  url: string;
  date: string;
  repo: string;
  repoUrl: string;
}

interface ActivityFeedProps {
  username: string;
}

export function ActivityFeed({ username }: ActivityFeedProps) {
  const { data, loading, error } = useGithubData<RecentCommit[]>(`/api/github/commits?username=${username}`);
  const commits = (data ?? []).slice(0, 3);

  return (
    <div className="gh-panel">
      <div className="gh-label">
        <h3>Recently shipped</h3>
      </div>

      {error && <p className="sc-error">{error}</p>}

      {loading ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} className="sc-skeleton" style={{ height: 56, borderRadius: 6 }} />
          ))}
        </div>
      ) : (
        <ul className="gh-rows">
          {commits.map((c, i) => (
            <motion.li
              key={c.sha}
              className="gh-row gh-commit"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="gh-row-icon" aria-hidden="true">↑</span>
              <p>
                <a href={c.url} target="_blank" rel="noopener noreferrer" title={c.message}>
                  {c.message}
                </a>
                <a className="gh-commit-repo" href={c.repoUrl} target="_blank" rel="noopener noreferrer">
                  {c.repo}
                </a>
              </p>
              <time dateTime={c.date}>{formatDistanceToNow(new Date(c.date), { addSuffix: true })}</time>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
