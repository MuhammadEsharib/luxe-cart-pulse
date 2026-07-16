import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/editorial/page-hero";

export const Route = createFileRoute("/our-story")({
  head: () => ({
    meta: [
      { title: "Our Story — Swoosh" },
      {
        name: "description",
        content:
          "From a garage workshop to a global movement — the story behind Swoosh and our mission to move everyone forward.",
      },
      { property: "og:title", content: "Our Story — Swoosh" },
      { property: "og:description", content: "The story and mission behind Swoosh." },
      { property: "og:url", content: "/our-story" },
    ],
    links: [{ rel: "canonical", href: "/our-story" }],
  }),
  component: OurStoryPage,
});

const milestones = [
  { year: "2009", text: "Founded in a Portland garage with a single running shoe design." },
  { year: "2013", text: "Opened our first flagship store and launched the training line." },
  { year: "2017", text: "Reached one million athletes across 40 countries." },
  { year: "2021", text: "Committed to fully recycled packaging across every product." },
  { year: "2025", text: "Expanded into kids, skateboarding, and lifestyle collections." },
];

function OurStoryPage() {
  return (
    <article className="bg-background">
      <PageHero
        eyebrow="Origin / Est. 2009"
        title={
          <>
            A Studio
            <br />
            In Motion.
          </>
        }
        description="Swoosh began with a simple belief — that great gear should help everyone move with purpose. What started as one designer obsessing over a single silhouette has grown into a global studio of athletes, engineers, and makers."
        status="CHAPTER 01 / 03"
      />

      <section className="container-editorial section-y grid gap-16 md:grid-cols-[1fr_2fr]">
        <Reveal>
          <p className="mono-label">/ 001 — Mission</p>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="font-display text-chrome text-[clamp(2rem,5vw,4rem)] leading-[1.02]">
            To move people forward — through better products, a healthier planet, and a community that lifts each other up.
          </h2>
        </Reveal>
      </section>

      <section className="border-y border-border bg-card/30">
        <div className="container-editorial section-y grid gap-16 md:grid-cols-[1fr_2fr]">
          <Reveal>
            <div>
              <p className="mono-label">/ 002 — Milestones</p>
              <h2 className="font-display mt-6 text-[clamp(2rem,5vw,4rem)] leading-none">
                Sixteen Years,
                <br />
                One Line.
              </h2>
            </div>
          </Reveal>
          <ul className="space-y-10 border-l border-border pl-8">
            {milestones.map((m, i) => (
              <Reveal key={m.year} delay={i * 0.06} y={20}>
                <li className="relative">
                  <span className="absolute -left-[35px] top-2 h-2 w-2 rounded-full bg-accent shadow-[0_0_20px_var(--color-accent)]" />
                  <p className="font-mono text-xs uppercase tracking-[0.24em] text-accent">
                    {m.year}
                  </p>
                  <p className="mt-2 text-base leading-relaxed text-foreground/80">
                    {m.text}
                  </p>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}
