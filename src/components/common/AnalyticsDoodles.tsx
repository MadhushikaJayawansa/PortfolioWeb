import { motion } from "framer-motion";

/**
 * Small hand-drawn / doodle-style SVG analytics charts & accents.
 */

export function DoodleSparkline({ className = "h-8 w-20" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M4 28 Q 16 14, 26 20 T 48 12 T 68 18 T 84 6"
        stroke="var(--chart-1)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
      <circle cx="84" cy="6" r="2.8" fill="var(--chart-2)" />
    </svg>
  );
}

export function DoodleMiniBars({
  values = [45, 78, 60, 92, 70],
  className = "h-9 w-16",
}: {
  values?: number[];
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <line
        x1="2"
        y1="33"
        x2="62"
        y2="33"
        stroke="var(--border)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {values.map((val, i) => {
        const h = Math.max(6, Math.round((val / 100) * 26));
        const x = 6 + i * 11;
        return (
          <motion.rect
            key={i}
            x={x}
            y={32 - h}
            width="7"
            height={h}
            rx="2"
            fill={i % 2 === 0 ? "var(--chart-1)" : "var(--chart-2)"}
            opacity={0.85}
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            style={{ transformOrigin: `${x + 3.5}px 32px` }}
            transition={{ duration: 0.45, delay: i * 0.06 }}
          />
        );
      })}
    </svg>
  );
}

export function DoodleMiniDonut({
  percent = 75,
  className = "h-9 w-9",
}: {
  percent?: number;
  className?: string;
}) {
  const r = 13;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;

  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke="var(--border)"
        strokeWidth="4"
      />
      <motion.circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        stroke="var(--chart-2)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        whileInView={{ strokeDashoffset: offset }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        transform="rotate(-90 18 18)"
      />
    </svg>
  );
}

export function DoodleScatter({ className = "h-9 w-16" }: { className?: string }) {
  const points = [
    { x: 10, y: 26 },
    { x: 20, y: 21 },
    { x: 28, y: 24 },
    { x: 38, y: 14 },
    { x: 48, y: 12 },
    { x: 56, y: 7 },
  ];
  return (
    <svg
      viewBox="0 0 64 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <line
        x1="6"
        y1="30"
        x2="60"
        y2="6"
        stroke="var(--border)"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
      {points.map((pt, i) => (
        <motion.circle
          key={i}
          cx={pt.x}
          cy={pt.y}
          r="2.6"
          fill={i % 2 === 0 ? "var(--chart-1)" : "var(--chart-2)"}
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, delay: i * 0.06 }}
        />
      ))}
    </svg>
  );
}

