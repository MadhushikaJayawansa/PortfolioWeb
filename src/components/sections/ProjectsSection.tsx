import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { MarkdownViewer } from "@/components/common/MarkdownViewer";
import { SectionWrapper } from "@/components/common/SectionWrapper";
import { ErrorBanner, SectionSkeleton } from "@/components/common/StateFeedback";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { useGithubProjects, useProjectReadme } from "@/hooks/usePortfolioData";
import type { ProjectItem } from "@/types/portfolio";

export function ProjectsSection() {
  const { data: projects, loading, error, refetch } = useGithubProjects();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const readmeState = useProjectReadme(
    selectedProject?.name ?? null,
    selectedProject?.defaultBranch ?? "main",
  );

  return (
    <SectionWrapper id="projects" eyebrow="01 / Case Studies" title="Projects">
      {loading && <SectionSkeleton />}
      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {projects && projects.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No matching public repositories found.
        </p>
      )}

      {projects && projects.length > 0 && (
        <div className="divide-y divide-border border-t border-border">
          {projects.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="group relative grid gap-3 py-4 transition-all duration-200 hover:pl-3 sm:grid-cols-12 sm:items-baseline"
            >
              <span className="absolute top-4 bottom-4 left-0 w-0.5 scale-y-0 bg-primary transition-transform duration-200 group-hover:scale-y-100" />
              <div className="sm:col-span-4">
                <h3 className="text-base font-semibold break-words transition-colors group-hover:text-primary">
                  {project.name}
                </h3>
                <div className="mt-1 flex flex-wrap gap-x-3 font-mono text-[11px] text-muted-foreground">
                  {project.language && (
                    <span className="text-primary">{project.language}</span>
                  )}
                  {project.stars > 0 && <span>★ {project.stars}</span>}
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-5">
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
            </motion.div>
          ))}
        </div>
      )}

      {env.owner.tableauUrl && (
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-sm">
          <span className="text-muted-foreground">
            Interactive BI Dashboards &amp; Visuals
          </span>
          <a
            href={env.owner.tableauUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            View Tableau Public ↗
          </a>
        </div>
      )}

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedProject.name} README`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-background shadow-xl"
            >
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
                {readmeState.data && (
                  <MarkdownViewer
                    content={readmeState.data}
                    baseRawUrl={`https://raw.githubusercontent.com/${env.github.username}/${selectedProject.name}/${selectedProject.defaultBranch}/`}
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionWrapper>
  );
}
