export interface EnvConfig {
  github: {
    username: string;
    contentRepo: string;
    contentBranch: string;
    projectTopic: string;
    excludedRepos: string[];
    token: string | undefined;
  };
  owner: {
    name: string;
    role: string;
    email: string;
    contactFormEndpoint: string;
    linkedinUrl: string;
    kaggleUrl: string;
    tableauUrl: string;
    resumeUrl: string;
    buyMeACoffeeUrl: string;
  };
  isConfigured: boolean;
}

function parseCsv(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function normalizeRepoName(value: string | undefined): string {
  const raw = (value ?? "portfolio-content").trim();
  if (!raw) return "portfolio-content";
  const withoutGit = raw.replace(/\.git$/i, "").replace(/\/+$/, "");
  const parts = withoutGit.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? "portfolio-content";
}

const githubUsername = (import.meta.env.VITE_GITHUB_USERNAME ?? "").trim();

export const env: EnvConfig = {
  github: {
    username: githubUsername,
    contentRepo: normalizeRepoName(import.meta.env.VITE_GITHUB_CONTENT_REPO),
    contentBranch: (import.meta.env.VITE_GITHUB_CONTENT_BRANCH ?? "main").trim(),
    projectTopic: (import.meta.env.VITE_GITHUB_PROJECT_TOPIC ?? "").trim().toLowerCase(),
    excludedRepos: parseCsv(import.meta.env.VITE_GITHUB_EXCLUDED_REPOS),
    token: import.meta.env.VITE_GITHUB_TOKEN?.trim() || undefined,
  },
  owner: {
    name: (import.meta.env.VITE_OWNER_NAME ?? "Madhu").trim(),
    role: (import.meta.env.VITE_OWNER_ROLE ?? "Data Analyst").trim(),
    email: (import.meta.env.VITE_CONTACT_EMAIL ?? "").trim(),
    contactFormEndpoint: (import.meta.env.VITE_CONTACT_FORM_ENDPOINT ?? "").trim(),
    linkedinUrl: (import.meta.env.VITE_LINKEDIN_URL ?? "").trim(),
    kaggleUrl: (import.meta.env.VITE_KAGGLE_URL ?? "").trim(),
    tableauUrl: (import.meta.env.VITE_TABLEAU_PUBLIC_URL ?? "").trim(),
    resumeUrl: (import.meta.env.VITE_RESUME_URL ?? "").trim(),
    buyMeACoffeeUrl: (import.meta.env.VITE_BUY_ME_A_COFFEE_URL ?? "").trim(),
  },
  isConfigured:
    Boolean(githubUsername) && githubUsername !== "your-github-username",
};

