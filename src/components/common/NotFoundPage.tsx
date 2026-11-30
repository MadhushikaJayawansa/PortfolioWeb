interface NotFoundPageProps {
  onBack: () => void;
}

export function NotFoundPage({ onBack }: NotFoundPageProps) {
  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
        404 — Not Found
      </p>
      <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight sm:text-5xl">
        Page Coming Soon
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        This page hasn&apos;t been connected yet. Check back soon or return to
        the portfolio.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="mt-6 cursor-pointer font-mono text-xs font-medium text-primary underline-offset-4 hover:underline"
      >
        ← Back to Portfolio
      </button>
    </div>
  );
}

