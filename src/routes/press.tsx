import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/editorial/page-hero";

export const Route = createFileRoute("/press")({
  head: () => ({
    meta: [
      { title: "Press — Swoosh" },
      {
        name: "description",
        content:
          "Swoosh press releases, media resources, and brand assets. Contact our media team for interviews and inquiries.",
      },
      { property: "og:title", content: "Press — Swoosh" },
      { property: "og:description", content: "Press releases, media resources, and brand assets from Swoosh." },
      { property: "og:url", content: "/press" },
    ],
    links: [{ rel: "canonical", href: "/press" }],
  }),
  component: PressPage,
});

const releases = [
  {
    date: "May 2025",
    title: "Swoosh launches skateboarding and kids collections",
    excerpt: "Expanding the lineup with durable, playful gear for the next generation.",
  },
  {
    date: "Feb 2025",
    title: "Swoosh reaches 60% recycled materials across product range",
    excerpt: "A major milestone toward our 2030 sustainability commitments.",
  },
  {
    date: "Oct 2024",
    title: "Swoosh opens flagship experience store in New York",
    excerpt: "A new home for community events, custom fittings, and product drops.",
  },
];

function PressPage() {
  return (
    <article className="bg-background">
      <PageHero
        eyebrow="Press / Newsroom"
        title={
          <>
            Signals
            <br />
            From The Studio.
          </>
        }
        description="The latest announcements, milestones, and media resources from Swoosh — plus a direct line to our press team."
        status="LATEST · MAY 2025"
      />

      <section className="container-editorial section-y">
        <Reveal>
          <p className="mono-label">/ 001 — Releases</p>
        </Reveal>
        <div className="mt-12 divide-y divide-border border-y border-border">
          {releases.map((r, i) => (
            <Reveal key={r.title} delay={i * 0.05} y={16}>
              <article className="group grid gap-6 py-10 md:grid-cols-[160px_1fr_auto] md:items-start">
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-accent">
                  {r.date}
                </p>
                <div>
                  <h2 className="font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-tight">
                    {r.title}
                  </h2>
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {r.excerpt}
                  </p>
                </div>
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground transition-colors group-hover:text-accent">
                  Read
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-card/30">
        <div className="container-editorial section-y grid gap-10 md:grid-cols-[1fr_2fr]">
          <Reveal>
            <p className="mono-label">/ 002 — Media inquiries</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div>
              <h2 className="font-display text-chrome text-[clamp(2rem,5vw,4rem)] leading-[1.02]">
                For interviews, brand assets, and media requests — reach the press team directly.
              </h2>
              <a
                href="mailto:press@swoosh.example"
                className="group mt-10 inline-flex items-center gap-3 rounded-full border border-border px-6 py-3 font-mono text-[11px] uppercase tracking-[0.24em] transition-colors hover:border-accent hover:text-accent"
              >
                press@swoosh.example
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </article>
  );
}
