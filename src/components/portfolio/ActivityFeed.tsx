'use client';

import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { useGithubData } from '@/hooks/use-github-data';

interface Activity {
  id: string;
  type: string;
  actor: { login: string; avatar_url: string };
  repo: { name: string; url: string };
  created_at: string;
  payload: {
    action?: string;
    commits?: { message: string; sha: string }[];
    pull_request?: { title: string; number: number };
    issue?: { title: string; number: number };
    ref?: string;
  };
}

interface ActivityFeedProps {
  username: string;
}

const activityLabel = (a: Activity): { verb: string; detail?: string } => {
  switch (a.type) {
    case 'PushEvent': {
      const n = a.payload.commits?.length || 0;
      // The public events API often omits the commit list; don't claim "0 commits".
      if (n === 0) return { verb: 'Pushed to' };
      return { verb: `Pushed ${n} commit${n !== 1 ? 's' : ''} to`, detail: a.payload.commits?.[0]?.message };
    }
    case 'PullRequestEvent':
      return { verb: `${a.payload.action === 'opened' ? 'Opened' : a.payload.action === 'closed' ? 'Closed' : 'Updated'} a pull request in`, detail: a.payload.pull_request ? `#${a.payload.pull_request.number}: ${a.payload.pull_request.title}` : undefined };
    case 'IssuesEvent':
      return { verb: `${a.payload.action === 'opened' ? 'Opened' : 'Closed'} an issue in` };
    case 'CreateEvent':
      return { verb: a.payload.ref ? `Created branch ${a.payload.ref} in` : 'Created repository' };
    case 'WatchEvent':
      return { verb: 'Starred' };
    case 'ForkEvent':
      return { verb: 'Forked' };
    default:
      return { verb: 'Updated' };
  }
};

const typeSymbol: Record<string, string> = {
  PushEvent: '↑',
  PullRequestEvent: '⤢',
  IssuesEvent: '◎',
  CreateEvent: '+',
  WatchEvent: '★',
  ForkEvent: '⑂',
};

export function ActivityFeed({ username }: ActivityFeedProps) {
  const { data, loading, error } = useGithubData<Activity[]>(
    `/api/github/activity?username=${username}`,
  );
  // Things she built (not stars or forks of other people's repos), newest
  // event per project, so the list shows five different projects.
  const SHIPPED = new Set(['PushEvent', 'PullRequestEvent', 'CreateEvent', 'IssuesEvent', 'ReleaseEvent']);
  const shortName = (a: Activity) => a.repo.name.split('/').pop() ?? a.repo.name;
  const activities = (data ?? [])
    .filter((a) => SHIPPED.has(a.type))
    .filter((a, i, all) => all.findIndex((b) => shortName(b) === shortName(a)) === i)
    .slice(0, 5);

  const repoUrl = (a: Activity) =>
    a.repo.url.startsWith('https://api.github.com/repos/')
      ? a.repo.url.replace('https://api.github.com/repos/', 'https://github.com/')
      : a.repo.url || `https://github.com/${a.repo.name}`;

  return (
    <div className="gh-panel">
      <div className="gh-label">
        <h3>Recently shipped</h3>
      </div>

      {error && <p className="sc-error">{error}</p>}

      {loading ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="sc-skeleton" style={{ height: 44, borderRadius: 6 }} />
          ))}
        </div>
      ) : (
        <ul className="gh-rows">
          {activities.map((activity, i) => {
            const { verb } = activityLabel(activity);
            const symbol = typeSymbol[activity.type] || '·';
            return (
              <motion.li
                key={activity.id}
                className="gh-row"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="gh-row-icon" aria-hidden="true">{symbol}</span>
                <p>
                  <span className="sr-only">{verb} </span>
                  <a href={repoUrl(activity)} target="_blank" rel="noopener noreferrer" title={`${verb} ${activity.repo.name}`}>
                    {shortName(activity)}
                  </a>
                </p>
                <time dateTime={activity.created_at}>
                  {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                </time>
              </motion.li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
