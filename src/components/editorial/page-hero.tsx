import { Reveal } from "@/components/motion/reveal";
import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  status?: string;
}

/**
 * Shared editorial hero used across every content route.
 * Same rhythm, tokens, and motion cadence as the home page.
 */
export function PageHero({ eyebrow, title, description, status }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border grain">
      <div className="pointer-events-none absolute inset-x-0 -top-40 flex justify-center">
        <div className="radial-glow h-[720px] w-[900px] opacity-50" />
      </div>
      <div className="container-editorial relative pt-32 pb-20 sm:pt-40 sm:pb-28">
        <div className="flex items-start justify-between gap-6">
          <Reveal>
            <p className="mono-label">◆ {eyebrow}</p>
          </Reveal>
          {status && (
            <Reveal delay={0.05}>
              <p className="mono-label hidden sm:block">
                <span className="text-accent">●</span> {status}
              </p>
            </Reveal>
          )}
        </div>
        <Reveal delay={0.1}>
          <h1 className="font-display text-chrome mt-8 text-[clamp(3rem,10vw,8.5rem)] leading-[0.86]">
            {title}
          </h1>
        </Reveal>
        {description && (
          <Reveal delay={0.2}>
            <p className="mt-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              {description}
            </p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
