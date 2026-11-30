import { motion } from "framer-motion";
import { env } from "@/config/env";

export function LoadingScreen() {
  return (
    <motion.div
      key="loading-screen"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background px-6"
      aria-label="Loading portfolio"
    >
      <div className="flex flex-col items-center gap-5">
        <svg
          viewBox="0 0 120 36"
          className="h-9 w-28 overflow-visible"
          aria-hidden="true"
        >
          <motion.path
            d="M4 26 L26 18 L44 24 L66 8 L88 18 L114 6"
            fill="none"
            stroke="var(--chart-1)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0.3 }}
            animate={{ pathLength: [0, 1, 1], opacity: [0.4, 1, 0.4] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </svg>

        <div className="text-center">
          <p className="font-serif text-2xl tracking-tight text-foreground">
            {env.owner.name}
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Loading Insights...
          </p>
        </div>
      </div>
    </motion.div>
  );
}

