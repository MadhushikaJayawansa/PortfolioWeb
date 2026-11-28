import { MarkdownViewer } from "@/components/common/MarkdownViewer";
import { SectionWrapper } from "@/components/common/SectionWrapper";
import { ErrorBanner, SectionSkeleton } from "@/components/common/StateFeedback";
import { useContentSection } from "@/hooks/usePortfolioData";
import { parseCertificationsMarkdown } from "@/lib/markdown";

export function CertificationsSection() {
  const { data, loading, error, refetch } = useContentSection("certifications");
  const items = data ? parseCertificationsMarkdown(data) : [];

  return (
    <SectionWrapper
      id="certifications"
      eyebrow="05 / Credentials"
      title="Certifications"
      subtitle="Synced from certifications.md in the portfolio repository."
    >
      {loading && <SectionSkeleton />}
      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {data && items.length > 0 && (
        <div className="divide-y divide-border border-t border-border">
          {items.map((cert, idx) => (
            <div
              key={`${cert.title}-${idx}`}
              className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="text-sm font-semibold">{cert.title}</h3>
                <p className="font-mono text-xs text-muted-foreground">
                  {[cert.issuer, cert.date].filter(Boolean).join(" · ")}
                </p>
              </div>
              {cert.credentialUrl && (
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  Verify ↗
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {data && items.length === 0 && <MarkdownViewer content={data} />}
    </SectionWrapper>
  );
}
