import { useEffect, useState } from "react";
import { Download, ExternalLink, FileText } from "lucide-react";
import { SectionWrapper } from "@/components/common/SectionWrapper";
import { ErrorBanner, SectionSkeleton } from "@/components/common/StateFeedback";
import { Button } from "@/components/ui/button";
import { useContentPdf } from "@/hooks/usePortfolioData";

export function CvSection() {
  const { data: pdfInfo, loading, error, refetch } = useContentPdf();
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    if (!pdfInfo?.downloadUrl) {
      setBlobUrl(null);
      return;
    }

    let active = true;
    let objectUrl: string | null = null;
    setPdfLoading(true);
    setPdfError(null);

    fetch(pdfInfo.downloadUrl)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load CV PDF.");
        return res.arrayBuffer();
      })
      .then((buffer) => {
        if (!active) return;
        const blob = new Blob([buffer], { type: "application/pdf" });
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setPdfError(
          err instanceof Error ? err.message : "Could not load CV PDF.",
        );
      })
      .finally(() => {
        if (active) setPdfLoading(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [pdfInfo?.downloadUrl]);

  return (
    <SectionWrapper id="cv" eyebrow="03 / Curriculum Vitae" title="CV">
      {(loading || pdfLoading) && <SectionSkeleton />}
      {error && <ErrorBanner message={error} onRetry={refetch} />}
      {pdfError && <ErrorBanner message={pdfError} onRetry={refetch} />}

      {!loading && !error && !pdfInfo && (
        <div className="border-t border-border pt-5 text-sm text-muted-foreground">
          No CV PDF found in <code>portfolio-content</code> yet. Upload a{" "}
          <code>.pdf</code> file (e.g. <code>cv.pdf</code>) to your content
          repository to preview and download it here.
        </div>
      )}

      {pdfInfo && blobUrl && (
        <div className="space-y-4 border-t border-border pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <FileText className="h-4 w-4 text-primary" />
              <span>{pdfInfo.name}</span>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button size="sm" asChild>
                <a href={blobUrl} download={pdfInfo.name}>
                  <Download className="h-3.5 w-3.5" />
                  Download CV
                </a>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href={blobUrl} target="_blank" rel="noreferrer">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Fullscreen
                </a>
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <iframe
              src={`${blobUrl}#view=FitH`}
              title={pdfInfo.name}
              className="h-[75vh] w-full"
            />
          </div>
        </div>
      )}
    </SectionWrapper>
  );
}

