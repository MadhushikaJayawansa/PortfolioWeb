import { useCallback } from "react";
import { useAsyncResource } from "@/hooks/useAsyncResource";
import {
  fetchContentMarkdown,
  fetchContentPdfInfo,
  fetchGithubProfile,
  fetchPublicProjects,
  fetchRepoReadme,
  type ContentPdfInfo,
} from "@/services/github";
import type {
  AsyncState,
  ContentSectionKey,
  GithubUserProfile,
  ProjectItem,
} from "@/types/portfolio";

const SECTION_FILE_MAP: Record<ContentSectionKey, string> = {
  about: "about.md",
  skills: "skills.md",
  experience: "experience.md",
  education: "education.md",
  certifications: "certifications.md",
  blogs: "blogs.md",
};

export function useGithubProfile(): AsyncState<GithubUserProfile> {
  const fetcher = useCallback(() => fetchGithubProfile(), []);
  return useAsyncResource(fetcher);
}

export function useContentSection(
  section: ContentSectionKey,
): AsyncState<string> {
  const filePath = SECTION_FILE_MAP[section];
  const fetcher = useCallback(() => fetchContentMarkdown(filePath), [filePath]);
  return useAsyncResource(fetcher);
}

export function useGithubProjects(): AsyncState<ProjectItem[]> {
  const fetcher = useCallback(() => fetchPublicProjects(), []);
  return useAsyncResource(fetcher);
}

export function useProjectReadme(
  repoName: string | null,
  defaultBranch = "main",
): AsyncState<string> {
  const fetcher = useCallback(() => {
    if (!repoName) return Promise.resolve("");
    return fetchRepoReadme(repoName, defaultBranch);
  }, [repoName, defaultBranch]);

  return useAsyncResource(fetcher, Boolean(repoName));
}

export function useContentPdf(): AsyncState<ContentPdfInfo | null> {
  const fetcher = useCallback(() => fetchContentPdfInfo(), []);
  return useAsyncResource(fetcher);
}

