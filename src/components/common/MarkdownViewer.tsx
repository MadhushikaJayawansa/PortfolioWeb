import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface MarkdownViewerProps {
  content: string;
  baseRawUrl?: string;
  className?: string;
}

function resolveGithubAssetUrl(src: string | undefined, baseRawUrl?: string): string | undefined {
  if (!src) return src;
  const trimmed = src.trim();

  // Convert github.com/.../blob/... URLs to raw.githubusercontent.com
  const blobMatch = trimmed.match(
    /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/,
  );
  if (blobMatch) {
    return `https://raw.githubusercontent.com/${blobMatch[1]}/${blobMatch[2]}/${blobMatch[3]}`;
  }

  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }

  if (!baseRawUrl) return trimmed;
  const cleanBase = baseRawUrl.endsWith("/") ? baseRawUrl : `${baseRawUrl}/`;
  const cleanPath = trimmed.replace(/^\.?\//, "");
  return `${cleanBase}${cleanPath}`;
}

/**
 * Renders GitHub-flavored Markdown + safe HTML with resolved repo image URLs.
 */
export function MarkdownViewer({
  content,
  baseRawUrl,
  className,
}: MarkdownViewerProps) {
  return (
    <div
      className={cn(
        "space-y-3 text-sm leading-relaxed text-foreground [&_a]:text-primary [&_a]:underline [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:text-base [&_h3]:font-semibold [&_img]:my-3 [&_img]:max-w-full [&_img]:rounded-md [&_li]:ml-5 [&_li]:list-disc [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-1.5 [&_th]:border [&_th]:border-border [&_th]:bg-muted [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        components={{
          img: ({ src, alt, ...props }) => (
            <img
              src={resolveGithubAssetUrl(src, baseRawUrl)}
              alt={alt ?? ""}
              loading="lazy"
              {...props}
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
