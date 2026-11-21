import { NextRequest, NextResponse } from 'next/server';
import { siteConfig } from '@/lib/site-config';
import {
  getAllRepos,
  getUserStats,
  getRecentContributions,
  getRecentRepoActivity,
} from '@/lib/github/github-api';

const CACHE_NO_STORE = { 'Cache-Control': 'no-store, max-age=0' } as const;

/**
 * Server-side TTL cache for GitHub-backed responses.
 *
 * Every section on the page polls its endpoint every 60s; without this each
 * poll went straight through to GitHub (4 round-trips per visitor per minute,
 * and the stargazer/REST calls that produced 403s). Responses are now cached
 * here for 60s so back-to-back visitor polls are served from memory, and
 * concurrent requests for the same resource share one in-flight promise.
 *
 * A per-process Map is enough: the standalone server is a single Node process,
 * and a stale-by-up-to-60s portfolio number is fine.
 */
const CACHE_TTL_MS = 60_000;
const responseCache = new Map<string, { expires: number; value: unknown }>();
const inFlight = new Map<string, Promise<unknown>>();

async function cached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const hit = responseCache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value as T;

  const pending = inFlight.get(key);
  if (pending) return pending as Promise<T>;

  const promise = fetcher()
    .then((value) => {
      responseCache.set(key, { expires: Date.now() + CACHE_TTL_MS, value });
      return value;
    })
    .finally(() => inFlight.delete(key));

  inFlight.set(key, promise);
  return promise;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const resource = path[0];
  const qs = new URLSearchParams(request.nextUrl.searchParams);
  const username = qs.get('username') || siteConfig.githubUsername;

  try {
    switch (resource) {
      case 'repos':
        return await handleRepos(username, qs);
      case 'stats':
        return await handleStats(username);
      case 'contributions':
        return await handleContributions(username);
      case 'activity':
        return await handleActivity(username);
      default:
        return NextResponse.json(
          { error: `Unknown endpoint ${resource}` },
          { status: 404, headers: CACHE_NO_STORE },
        );
    }
  } catch (error) {
    console.error('Error fetching github:', error);
    return NextResponse.json(
      { error: 'Failed to fetch github data' },
      { status: 500, headers: CACHE_NO_STORE },
    );
  }
}

async function handleRepos(username: string, searchParams: URLSearchParams) {
  const perPage = parseInt(searchParams.get('per_page') || '100');

  const repos = await cached(`repos:${username}:${perPage}`, async () => {
    const all = await getAllRepos(username);
    return all
      .filter((repo) => !repo.fork && !repo.archived && !repo.disabled)
      .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
      .slice(0, perPage);
  });

  return NextResponse.json(repos, { headers: CACHE_NO_STORE });
}

async function handleStats(username: string) {
  const stats = await cached(`stats:${username}`, () => getUserStats(username));
  return NextResponse.json(stats, { headers: CACHE_NO_STORE });
}

async function handleContributions(username: string) {
  const contributions = await cached(`contributions:${username}`, () =>
    getRecentContributions(username),
  );
  return NextResponse.json(contributions, { headers: CACHE_NO_STORE });
}

async function handleActivity(username: string) {
  const events = await cached(`activity:${username}`, () => getRecentRepoActivity(username));
  return NextResponse.json(events, { headers: CACHE_NO_STORE });
}
