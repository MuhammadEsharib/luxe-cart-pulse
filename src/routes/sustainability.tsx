import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/editorial/page-hero";

export const Route = createFileRoute("/sustainability")({
  head: () => ({
    meta: [
      { title: "Sustainability — Swoosh" },
      {
        name: "description",
        content:
          "Our commitment to recycled materials, lower emissions, and circular design. See how Swoosh is building a lighter footprint.",
      },
      { property: "og:title", content: "Sustainability — Swoosh" },
      { property: "og:description", content: "How Swoosh is building a lighter footprint on the planet." },
      { property: "og:url", content: "/sustainability" },
    ],
    links: [{ rel: "canonical", href: "/sustainability" }],
  }),
  component: SustainabilityPage,
});

const commitments = [
  { title: "Recycled materials", text: "Over 60% of our products use recycled polyester, rubber, and foam." },
  { title: "Circular design", text: "Products designed to be repaired, resold, and recycled at end of life." },
  { title: "Lower emissions", text: "On track to cut carbon emissions across our supply chain in half by 2030." },
  { title: "Responsible packaging", text: "100% recyclable packaging with no single-use plastics." },
];

const goals = [
  { metric: "50%", label: "carbon reduction by 2030" },
  { metric: "100%", label: "renewable energy in owned facilities" },
  { metric: "Zero", label: "waste to landfill from our factories" },
];

function SustainabilityPage() {
  return (
    <article className="bg-background">
      <PageHero
        eyebrow="Sustainability / 2030"
        title={
          <>
            A Lighter
            <br />
            Footprint.
          </>
        }
        description="Moving forward means leaving less behind. We're rethinking how our products are made, used, and recycled — so every step counts for the planet too."
        status="TARGET · 2030"
      />

      <section className="border-b border-border">
        <div className="container-editorial section-y">
          <Reveal>
            <p className="mono-label">/ 001 — 2030 Targets</p>
          </Reveal>
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg bg-border sm:grid-cols-3">
            {goals.map((g, i) => (
              <Reveal key={g.label} delay={i * 0.08} y={20}>
                <div className="h-full bg-background p-10">
                  <p className="font-display text-chrome text-[clamp(3rem,8vw,6rem)] leading-none">
                    {g.metric}
                  </p>
                  <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {g.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-editorial section-y grid gap-16 md:grid-cols-[1fr_2fr]">
        <Reveal>
          <div>
            <p className="mono-label">/ 002 — Commitments</p>
            <h2 className="font-display mt-6 text-[clamp(2rem,5vw,4rem)] leading-none">
              How We
              <br />
              Get There.
            </h2>
          </div>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2">
          {commitments.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.05} y={20}>
              <div className="editorial-card h-full p-8">
                <p className="mono-label">/ 0{i + 1}</p>
                <h3 className="font-display mt-4 text-2xl">{c.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </article>
  );
}
