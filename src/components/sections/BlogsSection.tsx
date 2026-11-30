import { useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { MarkdownViewer } from "@/components/common/MarkdownViewer";
import { SectionWrapper } from "@/components/common/SectionWrapper";
import { ErrorBanner, SectionSkeleton } from "@/components/common/StateFeedback";
import { Button } from "@/components/ui/button";
import { useContentSection } from "@/hooks/usePortfolioData";
import { parseBlogsMarkdown } from "@/lib/markdown";
import type { BlogItem } from "@/types/portfolio";

export function BlogsSection() {
  const { data, loading, error, refetch } = useContentSection("blogs");
  const blogs = data ? parseBlogsMarkdown(data) : [];
  const [selectedBlog, setSelectedBlog] = useState<BlogItem | null>(null);

  return (
    <SectionWrapper id="blogs" eyebrow="02 / Writing" title="Blogs">
      {loading && <SectionSkeleton />}
      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {data && blogs.length > 0 && (
        <div className="divide-y divide-border border-t border-border">
          {blogs.map((post, idx) => (
            <motion.article
              key={`${post.title}-${idx}`}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="group relative grid gap-3 py-4 transition-all duration-200 hover:pl-3 sm:grid-cols-12 sm:items-baseline"
            >
              <span className="absolute top-4 bottom-4 left-0 w-0.5 scale-y-0 bg-chart-2 transition-transform duration-200 group-hover:scale-y-100" />
              <div className="font-mono text-xs text-muted-foreground sm:col-span-3">
                <p>{post.date || "—"}</p>
                <p className="mt-0.5 text-primary">{post.category}</p>
              </div>

              <div className="space-y-1.5 sm:col-span-7">
                <h3 className="text-base font-semibold leading-snug">
                  {post.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {post.summary}
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-medium sm:col-span-2 sm:justify-end">
                {post.url ? (
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    Read ↗
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedBlog(post)}
                    className="cursor-pointer text-primary underline-offset-4 hover:underline"
                  >
                    Read →
                  </button>
                )}
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {data && blogs.length === 0 && <MarkdownViewer content={data} />}

      {selectedBlog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedBlog.title}
        >
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-border bg-background shadow-xl">
            <div className="flex items-start justify-between border-b border-border px-6 py-4">
              <div>
                <p className="font-mono text-xs text-primary">
                  {selectedBlog.category}
                  {selectedBlog.date ? ` · ${selectedBlog.date}` : ""}
                </p>
                <h3 className="mt-1 text-base font-semibold">
                  {selectedBlog.title}
                </h3>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedBlog(null)}
                aria-label="Close article"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="overflow-y-auto p-6">
              <MarkdownViewer
                content={selectedBlog.content || selectedBlog.summary}
              />
            </div>
          </div>
        </div>
      )}
    </SectionWrapper>
  );
}
