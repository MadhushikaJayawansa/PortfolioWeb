import { ThreeBackground } from "@/components/common/ThreeBackground";
import { Navbar } from "@/components/layout/Navbar";
import { AnalyticsScrollStory } from "@/components/sections/AnalyticsScrollStory";
import { BlogsSection } from "@/components/sections/BlogsSection";
import { BuyMeCoffeeSection } from "@/components/sections/BuyMeCoffeeSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { env } from "@/config/env";

export function App() {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <ThreeBackground />
      <Navbar />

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
          <BuyMeCoffeeSection />
          <ContactSection />
        </main>

        <footer className="mx-auto max-w-5xl border-t border-border px-6 py-8 font-mono text-[11px] text-muted-foreground">
          © {new Date().getFullYear()} {env.owner.name}
        </footer>
      </div>
    </div>
  );
}

export default App;
