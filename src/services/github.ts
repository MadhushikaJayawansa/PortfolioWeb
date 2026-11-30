import { env } from "@/config/env";
import type {
  GithubRepo,
  GithubUserProfile,
  ProjectItem,
} from "@/types/portfolio";

const GITHUB_API_BASE = "https://api.github.com";
const GITHUB_RAW_BASE = "https://raw.githubusercontent.com";
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const CACHE_PREFIX = "madhu_portfolio_gh_";

interface CacheEntry<T> {
  timestamp: number;
  value: T;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

function deduplicate<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const existing = inFlight.get(key) as Promise<T> | undefined;
  if (existing) return existing;
  const promise = fn().finally(() => {
    inFlight.delete(key);
  });
  inFlight.set(key, promise);
  return promise;
}

function getCached<T>(key: string): T | null {
  const mem = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (mem && Date.now() - mem.timestamp < CACHE_TTL_MS) {
    return mem.value;
  }

  try {
    const raw = sessionStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (Date.now() - parsed.timestamp < CACHE_TTL_MS) {
      memoryCache.set(key, parsed);
      return parsed.value;
    }
    sessionStorage.removeItem(`${CACHE_PREFIX}${key}`);
  } catch {
    // Ignore storage access errors
  }
  return null;
}

function setCached<T>(key: string, value: T): void {
  const entry: CacheEntry<T> = { timestamp: Date.now(), value };
  memoryCache.set(key, entry);
  try {
    sessionStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore quota or storage errors
  }
}

function getApiHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
  };
  if (env.github.token) {
    headers.Authorization = `Bearer ${env.github.token}`;
  }
  return headers;
}

function assertConfigured(): void {
  if (!env.isConfigured) {
    throw new Error(
      "GitHub username is not configured. Copy .env.example to .env and set VITE_GITHUB_USERNAME.",
    );
  }
}

async function fetchJson<T>(url: string, cacheKey: string): Promise<T> {
  const cached = getCached<T>(cacheKey);
  if (cached !== null) return cached;

  return deduplicate(cacheKey, async () => {
    const response = await fetch(url, { headers: getApiHeaders() });
    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        throw new Error(
          "GitHub API rate limit reached. Try again later or configure VITE_GITHUB_TOKEN in .env.",
        );
      }
      if (response.status === 404) {
        throw new Error(`GitHub resource not found (${url}).`);
      }
      throw new Error(`GitHub API request failed (${response.status}).`);
    }

    const data = (await response.json()) as T;
    setCached(cacheKey, data);
    return data;
  });
}

export async function fetchGithubProfile(): Promise<GithubUserProfile> {
  assertConfigured();
  const username = encodeURIComponent(env.github.username);
  return fetchJson<GithubUserProfile>(
    `${GITHUB_API_BASE}/users/${username}`,
    `profile_${username}`,
  );
}

/**
 * Fetches a Markdown/README file from the portfolio content repository.
 * Uses raw.githubusercontent.com for public repos to avoid REST API rate limits.
 */
export async function fetchContentMarkdown(filePath: string): Promise<string> {
  assertConfigured();
  const { username, contentRepo, contentBranch } = env.github;
  const cleanPath = filePath.replace(/^\/+/, "");
  const cacheKey = `content_${username}_${contentRepo}_${contentBranch}_${cleanPath}`;

  const cached = getCached<string>(cacheKey);
  if (cached !== null) return cached;

  return deduplicate(cacheKey, async () => {
    const rawUrl = `${GITHUB_RAW_BASE}/${encodeURIComponent(username)}/${encodeURIComponent(contentRepo)}/${encodeURIComponent(contentBranch)}/${cleanPath}`;
    const response = await fetch(rawUrl);

    if (!response.ok) {
      throw new Error(
        `Could not load "${cleanPath}" from ${username}/${contentRepo} (${response.status}).`,
      );
    }

    const text = await response.text();
    setCached(cacheKey, text);
    return text;
  });
}

export async function fetchPublicProjects(): Promise<ProjectItem[]> {
  assertConfigured();
  const username = encodeURIComponent(env.github.username);
  const repos = await fetchJson<GithubRepo[]>(
    `${GITHUB_API_BASE}/users/${username}/repos?sort=updated&per_page=100`,
    `repos_${username}`,
  );

  const { projectTopic, excludedRepos, contentRepo } = env.github;
  const excludedSet = new Set([
    ...excludedRepos,
    contentRepo.toLowerCase(),
  ]);

  return repos
    .filter((repo) => {
      if (repo.fork || repo.archived) return false;
      if (excludedSet.has(repo.name.toLowerCase())) return false;
      if (projectTopic) {
        return repo.topics?.some((t) => t.toLowerCase() === projectTopic);
      }
      return true;
    })
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      description: repo.description ?? "No description provided.",
      repoUrl: repo.html_url,
      liveUrl: repo.homepage?.trim() ? repo.homepage : null,
      language: repo.language,
      topics: repo.topics ?? [],
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      defaultBranch: repo.default_branch,
      updatedAt: repo.updated_at,
    }));
}

export async function fetchRepoReadme(
  repoName: string,
  defaultBranch = "main",
): Promise<string> {
  assertConfigured();
  const username = env.github.username;
  const cacheKey = `readme_${username}_${repoName}_${defaultBranch}`;
  const cached = getCached<string>(cacheKey);
  if (cached !== null) return cached;

  const rawUrl = `${GITHUB_RAW_BASE}/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/${encodeURIComponent(defaultBranch)}/README.md`;
  const rawRes = await fetch(rawUrl);
  if (rawRes.ok) {
    const text = await rawRes.text();
    setCached(cacheKey, text);
    return text;
  }

  // Fallback to GitHub API /readme endpoint (handles readme.md, README.rst, etc.)
  const apiUrl = `${GITHUB_API_BASE}/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/readme`;
  const apiRes = await fetch(apiUrl, {
    headers: {
      ...getApiHeaders(),
      Accept: "application/vnd.github.raw+json",
    },
  });

  if (!apiRes.ok) {
    throw new Error(`README not found for ${repoName}.`);
  }

  const text = await apiRes.text();
  setCached(cacheKey, text);
  return text;
}

export interface ContentPdfInfo {
  name: string;
  downloadUrl: string;
}

/**
 * Finds the first .pdf file in the root of the portfolio content repository.
 */
export async function fetchContentPdfInfo(): Promise<ContentPdfInfo | null> {
  assertConfigured();
  const { username, contentRepo, contentBranch } = env.github;
  const cacheKey = `pdf_info_${username}_${contentRepo}_${contentBranch}`;
  const cached = getCached<ContentPdfInfo | null>(cacheKey);
  if (cached !== null) return cached;

  const url = `${GITHUB_API_BASE}/repos/${encodeURIComponent(username)}/${encodeURIComponent(contentRepo)}/contents?ref=${encodeURIComponent(contentBranch)}`;
  const files = await fetchJson<Array<{ name: string; download_url: string | null; type: string }>>(
    url,
    `contents_${username}_${contentRepo}_${contentBranch}`,
  );

  const pdfFile = files.find(
    (f) => f.type === "file" && f.name.toLowerCase().endsWith(".pdf") && f.download_url,
  );

  const result = pdfFile && pdfFile.download_url
    ? { name: pdfFile.name, downloadUrl: pdfFile.download_url }
    : null;

  setCached(cacheKey, result);
  return result;
}

