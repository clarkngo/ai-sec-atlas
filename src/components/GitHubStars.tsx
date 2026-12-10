import { useEffect, useState } from 'react';

// GitHub link with a live star count. The count is cached for an hour per
// browser to stay well under GitHub's unauthenticated API limit (60
// requests/hour per IP). If the request fails, the link just says "GitHub".
const REPO = 'clarkngo/ai-sec-atlas';
const KEY = 'aisecatlas-stars';
const MAX_AGE = 60 * 60 * 1000;

function readCache(): { n: number; t: number } | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return c && typeof c.n === 'number' ? c : null;
  } catch {
    return null;
  }
}

function format(n: number) {
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k';
  return String(n);
}

export function GitHubStars() {
  const [stars, setStars] = useState<number | null>(() => readCache()?.n ?? null);

  useEffect(() => {
    const cached = readCache();
    if (cached && Date.now() - cached.t < MAX_AGE) return;
    const ctrl = new AbortController();
    fetch(`https://api.github.com/repos/${REPO}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        const n = data?.stargazers_count;
        if (typeof n !== 'number') return;
        setStars(n);
        try {
          localStorage.setItem(KEY, JSON.stringify({ n, t: Date.now() }));
        } catch {
          /* storage unavailable */
        }
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  const label = stars === null ? 'AI Sec Atlas on GitHub' : `AI Sec Atlas on GitHub, ${stars} ${stars === 1 ? 'star' : 'stars'}`;

  return (
    <a
      href={`https://github.com/${REPO}`}
      target="_blank"
      rel="noopener"
      aria-label={label}
      title="Star on GitHub"
      className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--atlas-border)] bg-[var(--atlas-surface)] py-1 text-xs font-medium text-[var(--atlas-muted)] hover:border-[var(--atlas-accent)]/40 hover:text-[var(--atlas-text)] focus-visible:outline-2 focus-visible:outline-[var(--atlas-accent)] ${
        stars === null ? 'px-2.5' : 'pr-1 pl-2.5'
      }`}
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
      </svg>
      <span className="hidden sm:inline">GitHub</span>
      {stars !== null && (
        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--atlas-accent)]/15 px-2 py-px font-semibold text-[var(--atlas-text)] tabular-nums">
          <svg viewBox="0 0 16 16" className="h-3 w-3 fill-[#e3a72f]" aria-hidden>
            <path d="M8 .9l2.2 4.6 5 .7-3.6 3.5.9 5L8 12.3l-4.5 2.4.9-5L.8 6.2l5-.7z" />
          </svg>
          {format(stars)}
        </span>
      )}
    </a>
  );
}
