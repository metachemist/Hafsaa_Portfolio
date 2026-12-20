'use client';

import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { useGithubData } from '@/hooks/use-github-data';

interface ApiContributionDay {
  contributionCount: number;
  date: string;
  weekday: number;
}

interface ApiContributionWeek {
  firstDay: string;
  contributionDays: ApiContributionDay[];
}

interface ApiContributionData {
  totalContributions: number;
  weeks: ApiContributionWeek[];
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ContributionWeek {
  firstDay: string;
  days: ContributionDay[];
}

interface ContributionData {
  weeks: ContributionWeek[];
  totalContributions: number;
}

interface ContributionHeatmapProps {
  username: string;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** Cell size in px: a full year fits the left column of the GitHub section. */
const CELL = 10;

const getLevel = (count: number): 0 | 1 | 2 | 3 | 4 => {
  if (count === 0) return 0;
  if (count <= 3) return 1;
  if (count <= 6) return 2;
  if (count <= 9) return 3;
  return 4;
};

// Five levels from the four-colour palette: #16131a → #211c27 → #ece8f1,
// with the light colour stepped by opacity for the two middle-high levels.
const cellColors = [
  'var(--ed-surface)',
  'var(--ed-surface-2)',
  'color-mix(in srgb, var(--ed-text) 35%, transparent)',
  'color-mix(in srgb, var(--ed-text) 65%, transparent)',
  'var(--ed-text)',
];

const formatMonthLabels = (weeks: ContributionWeek[]) => {
  let last = '';
  const labels = weeks.map((week, i) => {
    const d = new Date(`${week.firstDay}T00:00:00Z`);
    const m = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
    const show = i === 0 || m !== last;
    if (show) last = m;
    return show ? m : '';
  });
  // A label is ~2 columns wide; drop one whose month is cut short (e.g. the
  // partial first month) so it doesn't run into the next label.
  return labels.map((m, i) => (m && labels.slice(i + 1, i + 3).some(Boolean) ? '' : m));
};

export function ContributionHeatmap({ username }: ContributionHeatmapProps) {
  const { data: raw, loading, error } = useGithubData<ApiContributionData>(
    `/api/github/contributions?username=${username}`,
  );

  // Transform the API payload into render-ready cells. Kept out of the fetch so
  // the store holds raw data and this stays a pure derivation of it.
  const data = useMemo<ContributionData | null>(() => {
    if (!raw) return null;

    const weeks: ContributionWeek[] = raw.weeks.map((week) => ({
      firstDay: week.firstDay,
      days: Array.from({ length: 7 }).map((_, dayIdx) => {
        const day = week.contributionDays[dayIdx];
        if (!day) return { date: '', count: 0, level: 0 as const };
        return {
          date: day.date,
          count: day.contributionCount,
          level: getLevel(day.contributionCount),
        };
      }),
    }));

    return { weeks, totalContributions: raw.totalContributions || 0 };
  }, [raw]);

  if (loading) {
    return (
      <div className="gh-panel">
        <div className="gh-label">
          <h3>Contributions</h3>
        </div>
        <div className="sc-skeleton" style={{ height: 120 }} />
      </div>
    );
  }

  const monthLabels = data ? formatMonthLabels(data.weeks) : [];
  const weekCount = data?.weeks.length ?? 0;
  const gridStyle = { display: 'grid', gap: 2, gridTemplateColumns: `repeat(${weekCount}, ${CELL}px)` };
  const cell = { width: CELL, height: CELL };

  return (
    <div className="gh-panel">
      <div className="gh-label">
        <h3>Contributions</h3>
        {data && (
          <p>
            <strong>{data.totalContributions.toLocaleString()}</strong> in the last year
          </p>
        )}
      </div>

      {error && <p className="sc-error">{error}</p>}

      {!error && data && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="gh-heat"
        >
          <div className="gh-heat-inner">
            <div className="gh-months" style={gridStyle}>
              {monthLabels.map((m, i) => (
                <span key={i}>{m}</span>
              ))}
            </div>

            <div className="gh-heat-body">
              <div className="gh-days">
                {DAYS.map((day, i) => (
                  <span key={day} style={{ height: CELL, visibility: i % 2 === 1 ? 'visible' : 'hidden' }}>
                    {day}
                  </span>
                ))}
              </div>

              <div style={gridStyle}>
                {data.weeks.map((week) => (
                  <div key={week.firstDay} style={{ display: 'grid', gap: 2 }}>
                    {week.days.map((day, di) => (
                      <div
                        key={di}
                        className="gh-cell"
                        style={{ ...cell, background: cellColors[day.level] }}
                        title={day.date ? `${day.count} contributions on ${day.date}` : ''}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {!error && data && (
        <div className="gh-legend">
          <span>One square a day</span>
          <div className="gh-legend-scale">
            <span>Less</span>
            {cellColors.map((c, i) => (
              <i key={i} style={{ background: c }} />
            ))}
            <span>More</span>
          </div>
        </div>
      )}
    </div>
  );
}
