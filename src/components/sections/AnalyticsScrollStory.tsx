import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { MarkdownViewer } from "@/components/common/MarkdownViewer";
import { env } from "@/config/env";
import { useContentSection, useGithubProfile } from "@/hooks/usePortfolioData";
import {
  parseCertificationsMarkdown,
  parseEducationMarkdown,
  parseSkillsMarkdown,
} from "@/lib/markdown";

// Left-side stock-market style up-and-down path
const STOCK_PATH =
  "M 25 250 L 65 200 L 95 230 L 135 120 L 175 165 L 215 70 L 255 150 L 295 215 L 335 90 L 375 130 L 415 35";

interface StopNode {
  id: string;
  label: string;
  x: number;
  y: number;
  progressStart: number;
}

const STOPS: StopNode[] = [
  { id: "about", label: "About", x: 135, y: 120, progressStart: 0.08 },
  { id: "skills", label: "Skills", x: 215, y: 70, progressStart: 0.32 },
  { id: "education", label: "Education", x: 295, y: 215, progressStart: 0.56 },
  {
    id: "certifications",
    label: "Certifications",
    x: 415,
    y: 35,
    progressStart: 0.8,
  },
];

export function AnalyticsScrollStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  const { data: profile } = useGithubProfile();
  const { data: aboutMd } = useContentSection("about");
  const { data: skillsMd } = useContentSection("skills");
  const { data: educationMd } = useContentSection("education");
  const { data: certsMd } = useContentSection("certifications");

  const skillCategories = skillsMd ? parseSkillsMarkdown(skillsMd) : [];
  const educationItems = educationMd ? parseEducationMarkdown(educationMd) : [];
  const certItems = certsMd ? parseCertificationsMarkdown(certsMd) : [];

  const [started, setStarted] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [dotPos, setDotPos] = useState({ x: 25, y: 250 });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const pathLength = useTransform(scrollYProgress, [0.04, 0.94], [0, 1]);

  const updateFromScroll = (progress: number) => {
    setStarted(progress > 0.03);

    const pathEl = pathRef.current;
    if (pathEl) {
      const total = pathEl.getTotalLength();
      const normalized = Math.min(Math.max((progress - 0.04) / 0.9, 0), 1);
      const pt = pathEl.getPointAtLength(total * normalized);
      setDotPos({ x: pt.x, y: pt.y });
    }

    let found = 0;
    for (let i = STOPS.length - 1; i >= 0; i--) {
      if (progress >= STOPS[i].progressStart) {
        found = i;
        break;
      }
    }
    setActiveIdx(found);
  };

  useEffect(() => {
    updateFromScroll(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useMotionValueEvent(scrollYProgress, "change", updateFromScroll);

  const scrollToStop = (progressStart: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const containerTop = window.scrollY + rect.top;
    const scrollableHeight = el.offsetHeight - window.innerHeight;
    const targetY =
      containerTop + Math.min(progressStart + 0.04, 0.96) * scrollableHeight;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const displayName = profile?.name || env.owner.name;

  return (
    <section
      id="analytics-story"
      ref={containerRef}
      className="relative h-[380vh]"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        {/* State 0: Blank screen with single floating dot in center */}
        <AnimatePresence>
          {!started && (
            <motion.div
              key="center-dot"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{
                opacity: 0,
                scale: 0.4,
                x: -260,
                y: 110,
                transition: { type: "spring", stiffness: 220, damping: 18 },
              }}
              transition={{ duration: 0.3 }}
              className="relative z-10 flex flex-col items-center"
            >
              <motion.div
                animate={{ y: [0, -14, 0] }}
                transition={{
                  duration: 2.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative flex items-center justify-center"
              >
                <span className="absolute h-12 w-12 animate-ping rounded-full bg-primary/20" />
                <span className="h-5 w-5 rounded-full bg-primary shadow-md" />
              </motion.div>
              <span className="mt-7 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                Scroll
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* State 1+: Left-aligned open chart + Right-side active info */}
        <motion.div
          animate={{
            opacity: started ? 1 : 0,
            y: started ? 0 : 18,
          }}
          transition={{ type: "spring", stiffness: 180, damping: 22 }}
          className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 px-6 lg:grid-cols-12 lg:items-center"
          style={{ pointerEvents: started ? "auto" : "none" }}
        >
          {/* Left: Open Stock-Market Line Chart (NO box background, NO step counters) */}
          <div className="lg:col-span-5">
            <svg
              viewBox="0 0 440 280"
              className="w-full overflow-visible"
              role="img"
              aria-label="Scroll-animated stock market line chart"
            >
              <path
                ref={pathRef}
                d={STOCK_PATH}
                fill="none"
                stroke="transparent"
              />

              {/* Faint dashed baseline */}
              <path
                d={STOCK_PATH}
                fill="none"
                stroke="var(--border)"
                strokeWidth="1.5"
                strokeDasharray="3 5"
              />

              {/* Growing line */}
              <motion.path
                d={STOCK_PATH}
                fill="none"
                stroke="var(--chart-1)"
                strokeWidth="2.75"
                strokeLinejoin="round"
                strokeLinecap="round"
                style={{ pathLength }}
              />

              {/* 4 Clickable Stopping points */}
              {STOPS.map((stop, idx) => {
                const reached = activeIdx >= idx;
                const active = activeIdx === idx;
                return (
                  <g
                    key={stop.id}
                    onClick={() => scrollToStop(stop.progressStart)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Jump to ${stop.label}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        scrollToStop(stop.progressStart);
                      }
                    }}
                  >
                    <circle cx={stop.x} cy={stop.y} r="18" fill="transparent" />
                    {active && (
                      <circle
                        cx={stop.x}
                        cy={stop.y}
                        r="14"
                        fill="var(--chart-2)"
                        opacity="0.16"
                      />
                    )}
                    <circle
                      cx={stop.x}
                      cy={stop.y}
                      r={active ? 6.5 : 4.5}
                      fill={reached ? "var(--chart-2)" : "var(--background)"}
                      stroke={reached ? "var(--chart-2)" : "var(--border)"}
                      strokeWidth="2"
                    />
                    <text
                      x={stop.x}
                      y={stop.y > 140 ? stop.y + 22 : stop.y - 14}
                      textAnchor="middle"
                      className={
                        active
                          ? "fill-primary font-mono text-[10px] font-semibold"
                          : "fill-muted-foreground font-mono text-[10px] hover:fill-foreground"
                      }
                    >
                      {stop.label}
                    </text>
                  </g>
                );
              })}

              {/* Traveling animated dot with jump-in spring */}
              <motion.g
                initial={{ scale: 0 }}
                animate={{
                  scale: started ? 1 : 0,
                  x: dotPos.x,
                  y: dotPos.y,
                }}
                transition={{
                  scale: { type: "spring", stiffness: 320, damping: 16 },
                  x: { duration: 0.05 },
                  y: { duration: 0.05 },
                }}
              >
                <motion.circle
                  r="11"
                  fill="var(--chart-1)"
                  opacity="0.22"
                  animate={{ scale: [1, 1.4, 1] }}
                  transition={{
                    duration: 1.7,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
                <circle r="5.5" fill="var(--chart-1)" />
              </motion.g>
            </svg>
          </div>

          {/* Right: Active Stopping Point Details */}
          <div className="min-h-[280px] lg:col-span-7">
            <AnimatePresence mode="wait">
              {/* 01 · About */}
              {activeIdx === 0 && (
                <motion.div
                  key="stop-about"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col gap-6 sm:flex-row sm:items-start"
                >
                  {profile?.avatar_url && (
                    <img
                      src={profile.avatar_url}
                      alt={displayName}
                      className="h-36 w-36 shrink-0 rounded-full object-cover ring-2 ring-border sm:h-44 sm:w-44"
                    />
                  )}
                  <div className="space-y-3">
                    <div>
                      <p className="font-mono text-xs uppercase tracking-wider text-primary">
                        About
                      </p>
                      <h1 className="mt-1 font-serif text-4xl font-normal tracking-tight sm:text-5xl">
                        {displayName}
                      </h1>
                      <p className="font-mono text-xs text-muted-foreground">
                        {env.owner.role}
                      </p>
                    </div>
                    {aboutMd ? (
                      <MarkdownViewer
                        content={aboutMd}
                        className="text-muted-foreground"
                      />
                    ) : (
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {profile?.bio ||
                          `${env.owner.role} turning complex datasets into clear business decisions.`}
                      </p>
                    )}
                    {env.owner.resumeUrl && (
                      <div className="pt-1">
                        <a
                          href={env.owner.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline"
                        >
                          View Resume ↗
                        </a>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* 02 · Skills */}
              {activeIdx === 1 && (
                <motion.div
                  key="stop-skills"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-5"
                >
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-primary">
                      Skills &amp; Toolkit
                    </p>
                    <h2 className="mt-1 font-serif text-3xl font-normal tracking-tight">
                      Technical Capabilities
                    </h2>
                  </div>

                  {skillCategories.length > 0 ? (
                    <div className="divide-y divide-border">
                      {skillCategories.map((group) => (
                        <div key={group.category} className="py-3">
                          <h3 className="text-sm font-semibold">
                            {group.category}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {group.items.join(" · ")}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    skillsMd && <MarkdownViewer content={skillsMd} />
                  )}
                </motion.div>
              )}

              {/* 03 · Education */}
              {activeIdx === 2 && (
                <motion.div
                  key="stop-education"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-5"
                >
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-primary">
                      Education
                    </p>
                    <h2 className="mt-1 font-serif text-3xl font-normal tracking-tight">
                      Academic Background
                    </h2>
                  </div>

                  {educationItems.length > 0 ? (
                    <div className="divide-y divide-border">
                      {educationItems.map((edu, idx) => (
                        <div key={idx} className="space-y-1.5 py-3">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h3 className="text-base font-semibold">
                              {edu.degree}
                            </h3>
                            {edu.period && (
                              <span className="font-mono text-xs text-muted-foreground">
                                {edu.period}
                              </span>
                            )}
                          </div>
                          {edu.institution && (
                            <p className="text-sm text-primary">
                              {edu.institution}
                            </p>
                          )}
                          {edu.details.length > 0 && (
                            <ul className="space-y-1 pt-1 text-xs text-muted-foreground">
                              {edu.details.map((d, i) => (
                                <li key={i}>— {d}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : educationMd ? (
                    <MarkdownViewer content={educationMd} />
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Add <code>education.md</code> to your GitHub content
                      repository to display education details here.
                    </p>
                  )}
                </motion.div>
              )}

              {/* 04 · Certifications */}
              {activeIdx === 3 && (
                <motion.div
                  key="stop-certs"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-5"
                >
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-primary">
                      Certifications
                    </p>
                    <h2 className="mt-1 font-serif text-3xl font-normal tracking-tight">
                      Verified Credentials
                    </h2>
                  </div>

                  {certItems.length > 0 ? (
                    <div className="divide-y divide-border">
                      {certItems.map((cert, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-4 py-3"
                        >
                          <div>
                            <h3 className="text-sm font-semibold">
                              {cert.title}
                            </h3>
                            <p className="font-mono text-xs text-muted-foreground">
                              {[cert.issuer, cert.date]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="shrink-0 text-xs font-medium text-primary underline-offset-4 hover:underline"
                            >
                              Verify ↗
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : certsMd ? (
                    <MarkdownViewer content={certsMd} />
                  ) : null}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
