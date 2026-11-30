import { useEffect, useState } from "react";
import { motion, useScroll } from "framer-motion";
import { env } from "@/config/env";

const NAV_LINKS = [
  { label: "Journey", href: "#analytics-story" },
  { label: "Projects", href: "#projects" },
  { label: "Blogs", href: "#blogs" },
  { label: "CV", href: "#cv" },
  { label: "Contact", href: "#contact" },
];

interface NavbarProps {
  onNavigate404: () => void;
}

export function Navbar({ onNavigate404 }: NavbarProps) {
  const [dark, setDark] = useState(true);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [dark]);

  return (
    <nav className="fixed top-0 right-0 left-0 z-40 bg-background/75 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
        <a
          href="#"
          className="font-mono text-xs font-semibold tracking-wider uppercase"
        >
          {env.owner.name}
        </a>

        <div className="flex items-center gap-6">
          <div className="hidden gap-5 text-xs text-muted-foreground sm:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
            {env.owner.buyMeACoffeeUrl ? (
              <a
                href={env.owner.buyMeACoffeeUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-foreground"
              >
                Buy Me a Coffee ↗
              </a>
            ) : (
              <a
                href="/404"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate404();
                }}
                className="transition-colors hover:text-foreground"
              >
                Buy Me a Coffee
              </a>
            )}
            {env.owner.resumeUrl && (
              <a
                href={env.owner.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="text-primary transition-colors hover:underline"
              >
                Resume ↗
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDark((prev) => !prev)}
            className="cursor-pointer font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          >
            {dark ? "LIGHT" : "DARK"}
          </button>
        </div>
      </div>

      {/* Hairline scroll-progress indicator */}
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="h-[1.5px] w-full origin-left bg-gradient-to-r from-primary via-chart-2 to-primary"
      />
    </nav>
  );
}
