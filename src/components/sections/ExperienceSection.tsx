import { MarkdownViewer } from "@/components/common/MarkdownViewer";
import { SectionWrapper } from "@/components/common/SectionWrapper";
import { ErrorBanner, SectionSkeleton } from "@/components/common/StateFeedback";
import { useContentSection } from "@/hooks/usePortfolioData";
import { parseExperienceMarkdown } from "@/lib/markdown";

export function ExperienceSection() {
  const { data, loading, error, refetch } = useContentSection("experience");
  const items = data ? parseExperienceMarkdown(data) : [];

  return (
    <SectionWrapper
      id="experience"
      eyebrow="02 / Timeline"
      title="Experience"
      subtitle="Synced from experience.md in the portfolio repository."
    >
      {loading && <SectionSkeleton />}
      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {data && items.length > 0 && (
        <div className="divide-y divide-border border-t border-border">
          {items.map((item, idx) => (
            <div
              key={`${item.role}-${idx}`}
              className="grid gap-3 py-6 sm:grid-cols-12"
            >
              <div className="sm:col-span-4">
                <p className="font-mono text-xs text-muted-foreground">
                  {item.period || "—"}
                </p>
                {item.company && (
                  <p className="mt-0.5 text-sm font-medium text-primary">
                    {item.company}
                  </p>
                )}
              </div>
              <div className="space-y-2.5 sm:col-span-8">
                <h3 className="text-base font-semibold">{item.role}</h3>
                {item.highlights.length > 0 && (
                  <ul className="space-y-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.highlights.map((point, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-primary">—</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {data && items.length === 0 && <MarkdownViewer content={data} />}
    </SectionWrapper>
  );
}
