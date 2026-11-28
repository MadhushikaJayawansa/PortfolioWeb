import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SectionWrapperProps {
  id: string;
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
  doodles?: boolean;
}

export function SectionWrapper({
  id,
  title,
  subtitle,
  eyebrow,
  children,
  className,
}: SectionWrapperProps) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={cn("relative px-6 py-16", className)}
    >
      <div className="relative z-10">
        <div className="mb-8 space-y-1.5">
          {eyebrow && (
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              {eyebrow}
            </p>
          )}
          <h2 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {children}
      </div>
    </motion.section>
  );
}
