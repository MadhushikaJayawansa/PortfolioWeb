import { useEffect, useState } from "react";
import { NotFoundPage } from "@/components/common/NotFoundPage";
import { ThreeBackground } from "@/components/common/ThreeBackground";
import { Navbar } from "@/components/layout/Navbar";
import { AnalyticsScrollStory } from "@/components/sections/AnalyticsScrollStory";
import { BlogsSection } from "@/components/sections/BlogsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { CvSection } from "@/components/sections/CvSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { env } from "@/config/env";

function is404Path(pathname: string): boolean {
  return pathname !== "/" && pathname !== "/index.html";
}

export function App() {
  const [notFound, setNotFound] = useState(() =>
    is404Path(window.location.pathname),
  );

  useEffect(() => {
    const onPopState = () => setNotFound(is404Path(window.location.pathname));
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const go404 = () => {
    window.history.pushState({}, "", "/404");
    setNotFound(true);
  };

  const goHome = () => {
    window.history.pushState({}, "", "/");
    setNotFound(false);
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <ThreeBackground />

      {notFound ? (
        <NotFoundPage onBack={goHome} />
      ) : (
        <>
          <Navbar onNavigate404={go404} />

          {!env.isConfigured && (
            <div className="fixed right-4 bottom-4 z-50 rounded-md border border-border bg-background px-3 py-2 font-mono text-[11px] text-muted-foreground shadow-sm">
              Set VITE_GITHUB_USERNAME in .env
            </div>
          )}

          <div className="relative z-10">
            <AnalyticsScrollStory />

            <main className="mx-auto max-w-5xl">
              <ProjectsSection />
              <BlogsSection />
              <CvSection />
              <ContactSection />
            </main>

            <footer className="mx-auto max-w-5xl border-t border-border px-6 py-8 font-mono text-[11px] text-muted-foreground">
              © {new Date().getFullYear()} {env.owner.name}
            </footer>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
