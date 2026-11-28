import { MarkdownViewer } from "@/components/common/MarkdownViewer";
import { SectionWrapper } from "@/components/common/SectionWrapper";
import { ErrorBanner, SectionSkeleton } from "@/components/common/StateFeedback";
import { useContentSection } from "@/hooks/usePortfolioData";
import { parseSkillsMarkdown } from "@/lib/markdown";

export function SkillsSection() {
  const { data, loading, error, refetch } = useContentSection("skills");
  const categories = data ? parseSkillsMarkdown(data) : [];

  return (
    <SectionWrapper
      id="skills"
      eyebrow="01 / Toolkit"
      title="Skills & Methods"
      subtitle="Synced from skills.md in the portfolio repository."
    >
      {loading && <SectionSkeleton />}
      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {data && categories.length > 0 && (
        <div className="divide-y divide-border border-t border-border">
          {categories.map((group) => (
            <div
              key={group.category}
              className="grid gap-4 py-6 sm:grid-cols-12 sm:items-center"
            >
              <div className="sm:col-span-4">
                <h3 className="text-sm font-semibold">{group.category}</h3>
                <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {group.items.length} skills
                </p>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 sm:col-span-8">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="text-sm text-muted-foreground before:mr-1.5 before:text-primary/60 before:content-['·']"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {data && categories.length === 0 && <MarkdownViewer content={data} />}
    </SectionWrapper>
  );
}
