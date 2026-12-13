/**
 * Single source of truth for GitHub language colours.
 *
 * Shared by the server data layer (`lib/github/github-api.ts`) and the client
 * project cards (`components/portfolio/ProjectsSection.tsx`) so the two stay
 * in sync instead of drifting apart.
 */
export const languageColors: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f7df1e',
  Python: '#3776ab',
  Java: '#b07219',
  'C++': '#f34b7d',
  'C#': '#239120',
  Go: '#00add8',
  Rust: '#dea584',
  Ruby: '#cc342d',
  PHP: '#4f5d95',
  HTML: '#e34c26',
  CSS: '#563d7c',
  SCSS: '#c6538c',
  Shell: '#89e051',
  Vue: '#41b883',
  Kotlin: '#A97BFF',
  Swift: '#F05138',
  Dart: '#00B4AB',
  Jupyter: '#F37626',
};

/** Colour for a language, with a safe fallback for unknown entries. */
export const languageColor = (language: string | null, fallback = '#858585'): string =>
  language ? languageColors[language] ?? fallback : fallback;
