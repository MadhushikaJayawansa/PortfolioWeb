import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { MarkdownViewer } from "@/components/common/MarkdownViewer";
import { SectionWrapper } from "@/components/common/SectionWrapper";
import { ErrorBanner, SectionSkeleton } from "@/components/common/StateFeedback";
import { Button } from "@/components/ui/button";
import { useGithubProjects, useProjectReadme } from "@/hooks/usePortfolioData";
import type { ProjectItem } from "@/types/portfolio";

export function ProjectsSection() {
  const { data: projects, loading, error, refetch } = useGithubProjects();
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const readmeState = useProjectReadme(
    selectedProject?.name ?? null,
    selectedProject?.defaultBranch ?? "main",
  );

  const languageStats = useMemo(() => {
    if (!projects?.length) return [];
    const counts = new Map<string, number>();
    for (const p of projects) {
      const lang = p.language ?? "Other";
      counts.set(lang, (counts.get(lang) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([language, count]) => ({
        language,
        pct: Math.round((count / projects.length) * 100),
      }))
      .sort((a, b) => b.pct - a.pct);
  }, [projects]);

  const filterTabs = useMemo(() => {
    const langs = languageStats.map((s) => s.language);
    return ["All", ...langs];
  }, [languageStats]);

  const filteredProjects = useMemo(() => {
    if (!projects) return [];
    if (activeFilter === "All") return projects;
    return projects.filter((p) => (p.language ?? "Other") === activeFilter);
  }, [projects, activeFilter]);

  return (
    <SectionWrapper
      id="projects"
      eyebrow="01 / Case Studies"
      title="Projects"
      subtitle="Public GitHub repositories and their README documentation."
      doodles
    >
      {loading && <SectionSkeleton />}
      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {projects && projects.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No matching public repositories found.
        </p>
      )}

      {projects && projects.length > 0 && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
              {filterTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`cursor-pointer transition-colors ${
                    activeFilter === tab
                      ? "font-semibold text-primary underline underline-offset-4"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {languageStats.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
                <span>{filteredProjects.length} shown</span>
                {languageStats.map((stat) => (
                  <span key={stat.language}>
                    {stat.language}{" "}
                    <span className="text-foreground">{stat.pct}%</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="divide-y divide-border border-t border-border">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="grid gap-4 py-6 sm:grid-cols-12 sm:items-baseline"
              >
                <div className="sm:col-span-4">
                  <h3 className="text-base font-semibold break-words">
                    {project.name}
                  </h3>
                  <div className="mt-1 flex flex-wrap gap-x-3 font-mono text-[11px] text-muted-foreground">
                    {project.language && (
                      <span className="text-primary">{project.language}</span>
                    )}
                    {project.stars > 0 && <span>★ {project.stars}</span>}
                  </div>
                </div>

                <div className="space-y-2 sm:col-span-5">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>
                  {project.topics.length > 0 && (
                    <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-muted-foreground">
                      {project.topics.map((topic) => (
                        <span key={topic}>#{topic}</span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 text-xs font-medium sm:col-span-3 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="cursor-pointer text-primary underline-offset-4 hover:underline"
                  >
                    Read README
                  </button>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Code ↗
                  </a>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      Live ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProject.name} README`}
        >
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-background shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h3 className="text-base font-semibold">
                  {selectedProject.name}
                </h3>
                <p className="font-mono text-xs text-muted-foreground">
                  README.md
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedProject(null)}
                aria-label="Close README"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="overflow-y-auto p-6">
              {readmeState.loading && <SectionSkeleton />}
              {readmeState.error && (
                <ErrorBanner
                  message={readmeState.error}
                  onRetry={readmeState.refetch}
                />
              )}
              {readmeState.data && <MarkdownViewer content={readmeState.data} />}
            </div>
          </div>
        </div>
      )}
    </SectionWrapper>
  );
}
