import { SectionWrapper } from "@/components/common/SectionWrapper";
import { env } from "@/config/env";

export function BuyMeCoffeeSection() {
  const coffeeUrl = env.owner.buyMeACoffeeUrl;

  return (
    <SectionWrapper
      id="support"
      eyebrow="03 / Support"
      title="Buy Me a Coffee"
      doodles
    >
      <div className="flex flex-col justify-between gap-4 border-t border-border pt-6 sm:flex-row sm:items-center">
        <p className="max-w-xl text-sm text-muted-foreground">
          {coffeeUrl
            ? "Found an analytics notebook, SQL query, or article useful? You can support my work below."
            : "Support link will be connected here later via VITE_BUY_ME_A_COFFEE_URL in .env."}
        </p>

        {coffeeUrl ? (
          <a
            href={coffeeUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Buy Me a Coffee ↗
          </a>
        ) : (
          <span className="font-mono text-xs text-muted-foreground">
            [Setup Pending]
          </span>
        )}
      </div>
    </SectionWrapper>
  );
}
