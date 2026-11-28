import { motion } from "framer-motion";
import {
  Activity,
  ArrowDownRight,
  Database,
  Github,
  LineChart,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { env } from "@/config/env";
import { useGithubProfile, useGithubProjects } from "@/hooks/usePortfolioData";

export function HeroSection() {
  const { data: profile } = useGithubProfile();
  const { data: projects } = useGithubProjects();

  const displayName = profile?.name || env.owner.name;
  const bio =
    profile?.bio ||
    `${env.owner.role} turning raw, complex datasets into clear KPIs, automated dashboards, and measurable business decisions.`;

  const repoCount = projects?.length ?? profile?.public_repos ?? 0;

  return (
    <header className="bg-analytics-grid relative border-b border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 pt-16 pb-14 lg:flex-row lg:items-center lg:justify-between">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="space-y-4"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs">
            <span className="h-2 w-2 rounded-full bg-teal-600 dark:bg-teal-400" />
            <span>{env.owner.role}</span>
            <span className="text-border">|</span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-primary">
              Portfolio v1.0
            </span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            {displayName}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            {bio}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button asChild>
              <a href="#analytics-story">
                Explore Insights
                <ArrowDownRight className="h-4 w-4" />
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a href="#projects">View Case Studies</a>
            </Button>
            {profile?.html_url && (
              <Button variant="ghost" asChild>
                <a href={profile.html_url} target="_blank" rel="noreferrer">
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
              </Button>
            )}
            {env.owner.email && (
              <Button variant="ghost" asChild>
                <a href={`mailto:${env.owner.email}`}>
                  <Mail className="h-4 w-4" />
                  Contact
                </a>
              </Button>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
          className="flex flex-col gap-3 sm:flex-row lg:flex-col"
        >
          <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-xs">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="h-14 w-14 rounded-full border border-border object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-primary">
                <LineChart className="h-6 w-6" />
              </div>
            )}
            <div className="space-y-0.5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Live GitHub Sync
              </p>
              <p className="text-sm font-semibold">{displayName}</p>
              <p className="font-mono text-xs text-muted-foreground tabular-nums">
                {repoCount} Public Repositories
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Database className="h-3.5 w-3.5 text-primary" />
                <span>Core Stack</span>
              </div>
              <p className="mt-1 font-mono text-sm font-semibold">
                SQL · Python · BI
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Activity className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>Focus</span>
              </div>
              <p className="mt-1 font-mono text-sm font-semibold">
                KPI &amp; Insights
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </header>
  );
}
