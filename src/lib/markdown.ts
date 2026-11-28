import type {
  BlogItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  SkillCategory,
} from "@/types/portfolio";

/**
 * Parses a skills.md file structured with `## Category` headings and bullet items.
 * Supports both single-item bullets (`- SQL`) and comma-separated bullets (`- SQL, Python`).
 */
export function parseSkillsMarkdown(markdown: string): SkillCategory[] {
  const categories: SkillCategory[] = [];
  let current: SkillCategory | null = null;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("# ")) continue;

    if (line.startsWith("## ")) {
      if (current && current.items.length > 0) {
        categories.push(current);
      }
      current = {
        category: line.replace(/^##\s+/, "").trim(),
        items: [],
      };
      continue;
    }

    if (current && /^[-*]\s+/.test(line)) {
      const content = line.replace(/^[-*]\s+/, "").trim();
      const parts = content
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      current.items.push(...parts);
    }
  }

  if (current && current.items.length > 0) {
    categories.push(current);
  }

  return categories;
}

/**
 * Parses an experience.md file structured as:
 * ## Role | Company | Period
 * - Highlight 1
 * - Highlight 2
 */
export function parseExperienceMarkdown(markdown: string): ExperienceItem[] {
  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("# ")) continue;

    if (line.startsWith("## ")) {
      if (current) {
        items.push(current);
      }
      const header = line.replace(/^##\s+/, "").trim();
      const [role = header, company = "", period = ""] = header
        .split("|")
        .map((part) => part.trim());
      current = { role, company, period, highlights: [] };
      continue;
    }

    if (current && /^[-*]\s+/.test(line)) {
      current.highlights.push(line.replace(/^[-*]\s+/, "").trim());
    }
  }

  if (current) {
    items.push(current);
  }

  return items;
}

/**
 * Parses a certifications.md file structured as bullet lines:
 * - Title | Issuer | Date | Optional URL
 */
export function parseCertificationsMarkdown(
  markdown: string,
): CertificationItem[] {
  const items: CertificationItem[] = [];

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!/^[-*]\s+/.test(line)) continue;

    const content = line.replace(/^[-*]\s+/, "").trim();
    const [title = "", issuer = "", date, credentialUrl] = content
      .split("|")
      .map((part) => part.trim());

    if (!title) continue;
    items.push({
      title,
      issuer,
      date: date || undefined,
      credentialUrl: credentialUrl || undefined,
    });
  }

  return items;
}

/**
 * Parses a blogs.md file structured as:
 * ## Title | Category | Date | ReadTime | Optional URL
 * Summary / body lines until the next `## ` heading.
 */
export function parseBlogsMarkdown(markdown: string): BlogItem[] {
  const items: BlogItem[] = [];
  let current: BlogItem | null = null;
  let bodyLines: string[] = [];

  const flush = () => {
    if (!current) return;
    const body = bodyLines.join("\n").trim();
    const firstParagraph = body.split(/\r?\n\r?\n/)[0]?.trim() ?? "";
    current.summary = firstParagraph.replace(/\r?\n/g, " ");
    current.content = body || undefined;
    items.push(current);
  };

  for (const rawLine of markdown.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!current && (!trimmed || trimmed.startsWith("# "))) continue;

    if (trimmed.startsWith("## ")) {
      flush();
      const header = trimmed.replace(/^##\s+/, "").trim();
      const [
        title = header,
        category = "Analytics",
        date = "",
        readTime = "",
        url = "",
      ] = header.split("|").map((part) => part.trim());

      current = {
        title,
        category,
        date,
        readTime: readTime || undefined,
        url: url || undefined,
        summary: "",
      };
      bodyLines = [];
      continue;
    }

    if (current) {
      bodyLines.push(rawLine);
    }
  }

  flush();
  return items;
}

/**
 * Parses an education.md file structured as:
 * ## Degree | Institution | Period
 * - Optional detail
 */
export function parseEducationMarkdown(markdown: string): EducationItem[] {
  const items: EducationItem[] = [];
  let current: EducationItem | null = null;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("# ")) continue;

    if (line.startsWith("## ")) {
      if (current) items.push(current);
      const header = line.replace(/^##\s+/, "").trim();
      const [degree = header, institution = "", period = ""] = header
        .split("|")
        .map((p) => p.trim());
      current = { degree, institution, period, details: [] };
      continue;
    }

    if (current && /^[-*]\s+/.test(line)) {
      current.details.push(line.replace(/^[-*]\s+/, "").trim());
    }
  }

  if (current) items.push(current);
  return items;
}

