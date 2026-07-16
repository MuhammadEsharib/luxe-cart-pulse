import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/editorial/page-hero";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Careers — Swoosh" },
      {
        name: "description",
        content:
          "Join the Swoosh team. Explore open roles across design, engineering, retail, and marketing, and help move the world forward.",
      },
      { property: "og:title", content: "Careers — Swoosh" },
      { property: "og:description", content: "Explore open roles and life at Swoosh." },
      { property: "og:url", content: "/careers" },
    ],
    links: [{ rel: "canonical", href: "/careers" }],
  }),
  component: CareersPage,
});

const benefits = [
  { label: "Compensation", value: "Competitive salary + equity" },
  { label: "Health", value: "Full medical, dental, vision" },
  { label: "Product", value: "Generous team discount" },
  { label: "Location", value: "Flexible hybrid work" },
  { label: "Wellness", value: "Annual wellness stipend" },
  { label: "Impact", value: "Paid volunteer days" },
];

const roles = [
  { title: "Senior Product Designer", team: "Design", location: "Portland, OR" },
  { title: "Frontend Engineer", team: "Engineering", location: "Remote" },
  { title: "Supply Chain Analyst", team: "Operations", location: "Portland, OR" },
  { title: "Retail Store Lead", team: "Retail", location: "New York, NY" },
  { title: "Brand Marketing Manager", team: "Marketing", location: "Remote" },
];

function CareersPage() {
  return (
    <article className="bg-background">
      <PageHero
        eyebrow="Careers / We're Hiring"
        title={
          <>
            Build The
            <br />
            Next Move.
          </>
        }
        description="We're a small studio of makers, athletes, and dreamers building the future of movement. If you care about craft, community, and doing right by the planet — you'll feel at home here."
        status="OPEN ROLES · 05"
      />

      <section className="border-b border-border bg-card/30">
        <div className="container-editorial section-y grid gap-12 md:grid-cols-[1fr_2fr]">
          <Reveal>
            <div>
              <p className="mono-label">/ 001 — Benefits</p>
              <h2 className="font-display mt-6 text-[clamp(2rem,5vw,4rem)] leading-none">
                Why Swoosh
              </h2>
            </div>
          </Reveal>
          <div className="grid gap-px bg-border sm:grid-cols-2">
            {benefits.map((b, i) => (
              <Reveal key={b.label} delay={i * 0.04} y={16}>
                <div className="h-full bg-background p-6">
                  <p className="mono-label">/ {b.label}</p>
                  <p className="mt-3 font-display text-2xl">{b.value}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-editorial section-y">
        <Reveal>
          <div className="flex items-end justify-between">
            <div>
              <p className="mono-label">/ 002 — Open roles</p>
              <h2 className="font-display mt-6 text-[clamp(2rem,5vw,4rem)] leading-none">
                Positions
              </h2>
            </div>
            <p className="mono-label hidden sm:block">
              <span className="text-accent">●</span> {roles.length} OPEN
            </p>
          </div>
        </Reveal>

        <div className="mt-14 divide-y divide-border border-y border-border">
          {roles.map((r, i) => (
            <Reveal key={r.title} delay={i * 0.04} y={16}>
              <div className="group flex flex-wrap items-center justify-between gap-4 py-6">
                <div className="flex items-start gap-6">
                  <span className="mono-label pt-1">/ 0{i + 1}</span>
                  <div>
                    <p className="font-display text-2xl">{r.title}</p>
                    <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      {r.team} · {r.location}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    toast.success("Application started", {
                      description: `Thanks for your interest in the ${r.title} role.`,
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.24em] transition-colors hover:border-accent hover:text-accent"
                >
                  Apply
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </article>
  );
}
