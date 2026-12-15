import { GraphQLClient, gql } from 'graphql-request';
import { languageColors } from '@/lib/language-colors';

const GITHUB_GRAPHQL_API = 'https://api.github.com/graphql';
const GITHUB_REST_API = 'https://api.github.com';
const GITHUB_ACCEPT_HEADER = 'application/vnd.github+json';

const getGitHubToken = (): string | null => process.env.GITHUB_TOKEN || null;

const createRestHeaders = (headers?: HeadersInit): HeadersInit => {
  const token = getGitHubToken();

  return {
    Accept: GITHUB_ACCEPT_HEADER,
    'User-Agent': 'portfolio-app',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };
};

let graphqlClient: GraphQLClient | null = null;

/**
 * Returns a process-wide GraphQL client, creating it on first use.
 *
 * Previously every call to `getContributionsForRange` built a brand-new
 * `GraphQLClient` (and a new HTTP connection). Since a single page load fires
 * several contribution queries, that meant several redundant connections for
 * identical work. The token is read once at creation; if `GITHUB_TOKEN` is not
 * set the caller gets the same explicit error as before.
 */
const getGraphQLClient = (): GraphQLClient => {
  if (graphqlClient) return graphqlClient;

  const token = getGitHubToken();

  if (!token) {
    throw new Error('GITHUB_TOKEN is required for contribution data.');
  }

  graphqlClient = new GraphQLClient(GITHUB_GRAPHQL_API, {
    headers: {
      authorization: `Bearer ${token}`,
    },
  });

  return graphqlClient;
};

const fetchGitHubREST = async (endpoint: string, options: RequestInit = {}) => {
  const response = await fetch(`${GITHUB_REST_API}${endpoint}`, {
    ...options,
    cache: 'no-store',
    headers: createRestHeaders(options.headers),
  });

  if (!response.ok) {
    throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Like fetchGitHubREST, but resolves to `fallback` instead of throwing when the
 * request fails. Used for supplementary feeds where an outage or a forbidden
 * endpoint should not fail the whole page — e.g. an empty activity feed is
 * better than a 500. Pass `silent: true` for calls where such a failure is
 * expected so it doesn't spam the console.
 */
const fetchGitHubRESTSafe = async <T>(
  endpoint: string,
  fallback: T,
  options: RequestInit = {},
  silent = false
): Promise<T> => {
  try {
    return await fetchGitHubREST(endpoint, options);
  } catch (error) {
    if (!silent) {
      console.warn(`GitHub REST request failed for ${endpoint}:`, error);
    }
    return fallback;
  }
};

export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  location: string | null;
  blog: string | null;
  twitter_username: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  topics: string[];
  created_at: string;
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  disabled: boolean;
  license: { name: string } | null;
}

export interface ContributionData {
  totalContributions: number;
  weeks: {
    firstDay: string;
    contributionDays: {
      contributionCount: number;
      date: string;
      weekday: number;
    }[];
  }[];
}

interface ContributionRange {
  from: string;
  to: string;
}

export interface GitHubStats {
  totalStars: number;
  totalForks: number;
  totalRepos: number;
  followers: number;
  following: number;
  totalContributions: number;
  currentStreak: number;
  longestStreak: number;
  contributionsByYear: { year: number; count: number }[];
  languages: { name: string; color: string; size: number }[];
}

export async function getUser(username: string): Promise<GitHubUser> {
  return fetchGitHubREST(`/users/${username}`);
}

async function getReposPage(
  username: string,
  page: number,
  perPage: number = 100,
  sort: 'created' | 'updated' | 'pushed' | 'full_name' = 'updated',
  direction: 'asc' | 'desc' = 'desc'
): Promise<GitHubRepo[]> {
  return fetchGitHubREST(
    `/users/${username}/repos?per_page=${perPage}&page=${page}&sort=${sort}&direction=${direction}`
  );
}

export async function getAllRepos(username: string): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  let page = 1;

  while (true) {
    const batch = await getReposPage(username, page);
    repos.push(...batch);

    if (batch.length < 100) {
      break;
    }

    page += 1;
  }

  return repos;
}

export interface RecentCommit {
  sha: string;
  message: string;
  url: string;
  date: string;
  repo: string;
  repoUrl: string;
}

interface GitHubCommitResponse {
  sha: string;
  html_url: string;
  commit: { message: string; author: { date: string } | null; committer: { date: string } | null };
}

/**
 * The user's latest commits across their own repos, newest first.
 *
 * GitHub's public events feed lags by hours and drops pushes, so instead this
 * takes the few most recently pushed repos (whose `pushed_at` is current) and
 * reads their commit lists directly: one request per repo.
 */
export async function getRecentCommits(username: string, limit = 3): Promise<RecentCommit[]> {
  const repos = (await getAllRepos(username))
    .filter((r) => !r.fork && !r.archived)
    .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
    .slice(0, limit);

  const perRepo = await Promise.all(
    repos.map(async (repo) => {
      const commits = await fetchGitHubRESTSafe<GitHubCommitResponse[]>(
        `/repos/${repo.full_name}/commits?author=${encodeURIComponent(username)}&per_page=${limit}`,
        [],
      );
      return commits.map((c) => ({
        sha: c.sha,
        // First line only: the subject of the commit message.
        message: c.commit.message.split('\n')[0],
        url: c.html_url,
        date: c.commit.author?.date ?? c.commit.committer?.date ?? repo.pushed_at,
        repo: repo.name,
        repoUrl: repo.html_url,
      }));
    }),
  );

  return perRepo
    .flat()
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}

const CONTRIBUTIONS_QUERY = gql`
  query($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            firstDay
            contributionDays {
              contributionCount
              date
              weekday
            }
          }
        }
      }
    }
  }
`;

export async function getContributions(
  username: string,
  year: number
): Promise<ContributionData> {
  const from = new Date(Date.UTC(year, 0, 1)).toISOString();
  const to = new Date(Date.UTC(year, 11, 31, 23, 59, 59)).toISOString();

  return getContributionsForRange(username, { from, to });
}

export async function getRecentContributions(username: string): Promise<ContributionData> {
  const today = new Date();
  const end = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate(), 23, 59, 59)
  );
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 364);

  while (start.getUTCDay() !== 0) {
    start.setUTCDate(start.getUTCDate() - 1);
  }

  return getContributionsForRange(username, {
    from: start.toISOString(),
    to: end.toISOString(),
  });
}

async function getContributionsForRange(
  username: string,
  range: ContributionRange
): Promise<ContributionData> {
  const client = getGraphQLClient();
  const data = await client.request<{
    user: {
      contributionsCollection: {
        contributionCalendar: ContributionData;
      };
    } | null;
  }>(CONTRIBUTIONS_QUERY, {
    username,
    from: range.from,
    to: range.to,
  });

  if (!data.user?.contributionsCollection?.contributionCalendar) {
    throw new Error(`Unable to load contribution data for ${username}.`);
  }

  return data.user.contributionsCollection.contributionCalendar;
}

const getStreaks = (days: { date: string; count: number }[]) => {
  const sortedDays = [...days].sort((a, b) => a.date.localeCompare(b.date));

  let longestStreak = 0;
  let currentStreak = 0;
  let runningStreak = 0;

  for (const day of sortedDays) {
    if (day.count > 0) {
      runningStreak += 1;
      longestStreak = Math.max(longestStreak, runningStreak);
    } else {
      runningStreak = 0;
    }
  }

  const today = new Date();
  const todayIso = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
    .toISOString()
    .slice(0, 10);

  for (let index = sortedDays.length - 1; index >= 0; index -= 1) {
    const day = sortedDays[index];

    if (day.date > todayIso) {
      continue;
    }

    if (day.date === todayIso && day.count === 0) {
      continue;
    }

    if (day.count === 0) {
      break;
    }

    currentStreak += 1;
  }

  return { currentStreak, longestStreak };
};

export async function getMultiYearContributions(username: string): Promise<{
  totalContributions: number;
  currentStreak: number;
  longestStreak: number;
  contributionsByYear: { year: number; count: number }[];
}> {
  const currentYear = new Date().getUTCFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2];
  const results = await Promise.all(years.map((year) => getContributions(username, year)));
  const allDays: { date: string; count: number }[] = [];

  const contributionsByYear = results.map((data, index) => {
    for (const week of data.weeks) {
      for (const day of week.contributionDays) {
        allDays.push({ date: day.date, count: day.contributionCount });
      }
    }

    return {
      year: years[index],
      count: data.totalContributions,
    };
  });

  const totalContributions = contributionsByYear.reduce((sum, year) => sum + year.count, 0);
  const { currentStreak, longestStreak } = getStreaks(allDays);

  return { totalContributions, currentStreak, longestStreak, contributionsByYear };
}

export async function getUserStats(username: string): Promise<GitHubStats> {
  const [user, repos, contributions] = await Promise.all([
    getUser(username),
    getAllRepos(username),
    getMultiYearContributions(username),
  ]);

  let totalStars = 0;
  let totalForks = 0;
  const languageMap = new Map<string, { name: string; color: string; size: number }>();

  for (const repo of repos) {
    if (repo.fork || repo.archived || repo.disabled) {
      continue;
    }

    totalStars += repo.stargazers_count;
    totalForks += repo.forks_count;

    if (repo.language) {
      const existing = languageMap.get(repo.language);

      if (existing) {
        existing.size += 1;
      } else {
        languageMap.set(repo.language, {
          name: repo.language,
          color: languageColors[repo.language] || '#858585',
          size: 1,
        });
      }
    }
  }

  const languages = Array.from(languageMap.values())
    .sort((a, b) => b.size - a.size)
    .slice(0, 10);

  return {
    totalStars,
    totalForks,
    totalRepos: repos.filter((repo) => !repo.fork && !repo.archived && !repo.disabled).length,
    followers: user.followers,
    following: user.following,
    totalContributions: contributions.totalContributions,
    currentStreak: contributions.currentStreak,
    longestStreak: contributions.longestStreak,
    contributionsByYear: contributions.contributionsByYear,
    languages,
  };
}
