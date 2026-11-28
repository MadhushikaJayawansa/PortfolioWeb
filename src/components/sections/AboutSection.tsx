import { MarkdownViewer } from "@/components/common/MarkdownViewer";
import { SectionWrapper } from "@/components/common/SectionWrapper";
import { ErrorBanner, SectionSkeleton } from "@/components/common/StateFeedback";
import { Card, CardContent } from "@/components/ui/card";
import { useContentSection } from "@/hooks/usePortfolioData";

export function AboutSection() {
  const { data, loading, error, refetch } = useContentSection("about");

  return (
    <SectionWrapper
      id="about"
      title="About"
      subtitle="Loaded dynamically from about.md in the portfolio content repository."
    >
      {loading && <SectionSkeleton />}
      {error && <ErrorBanner message={error} onRetry={refetch} />}
      {data && (
        <Card>
          <CardContent className="pt-6">
            <MarkdownViewer content={data} />
          </CardContent>
        </Card>
      )}
    </SectionWrapper>
  );
}

