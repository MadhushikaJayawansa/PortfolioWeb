import { motion } from "framer-motion";

/**
 * Floating animated doodle decorations for section backgrounds.
 */

export function FloatingDoodles({ className = "" }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {/* Floating sparkline */}
      <motion.svg
        viewBox="0 0 100 40"
        className="absolute top-8 right-12 h-10 w-24 opacity-[0.08]"
        animate={{ y: [0, -8, 0], rotate: [0, 2, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <path
          d="M5 32 Q 20 10, 35 22 T 65 14 T 95 8"
          stroke="var(--chart-1)"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
      </motion.svg>

      {/* Floating bar trio */}
      <motion.svg
        viewBox="0 0 50 40"
        className="absolute bottom-10 left-8 h-9 w-12 opacity-[0.07]"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      >
        <rect x="4" y="18" width="10" height="20" rx="2" fill="var(--chart-1)" />
        <rect x="20" y="8" width="10" height="30" rx="2" fill="var(--chart-2)" />
        <rect x="36" y="14" width="10" height="24" rx="2" fill="var(--chart-1)" />
      </motion.svg>

      {/* Floating donut */}
      <motion.svg
        viewBox="0 0 40 40"
        className="absolute right-20 bottom-16 h-10 w-10 opacity-[0.06]"
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="20" cy="20" r="14" fill="none" stroke="var(--border)" strokeWidth="4" />
        <circle
          cx="20" cy="20" r="14" fill="none"
          stroke="var(--chart-2)" strokeWidth="4"
          strokeDasharray="66" strokeDashoffset="22"
          strokeLinecap="round"
        />
      </motion.svg>

      {/* Floating scatter dots */}
      <motion.svg
        viewBox="0 0 60 40"
        className="absolute top-1/3 left-1/4 h-8 w-14 opacity-[0.06]"
        animate={{ x: [0, 6, 0], y: [0, -4, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      >
        <circle cx="10" cy="28" r="3" fill="var(--chart-1)" />
        <circle cx="22" cy="18" r="3" fill="var(--chart-2)" />
        <circle cx="36" cy="22" r="3" fill="var(--chart-1)" />
        <circle cx="50" cy="10" r="3" fill="var(--chart-2)" />
      </motion.svg>
    </div>
  );
}

