import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/editorial/page-hero";
import { LiveRegion } from "@/components/a11y/live-region";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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

const applySchema = z.object({
  fullName: z.string().trim().min(1, "Enter your full name").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  linkedin: z.string().trim().url("Enter a valid URL").max(300).or(z.literal("")).optional(),
  note: z.string().trim().min(10, "Tell us a bit more (min 10 chars)").max(1500, "Keep note under 1500 characters"),
});
type ApplyValues = z.infer<typeof applySchema>;
type ApplyErrors = Partial<Record<keyof ApplyValues, string>>;

function ApplyDialog({ role }: { role: { title: string; team: string; location: string } }) {
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<ApplyErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const parsed = applySchema.safeParse(data);

    if (!parsed.success) {
      const next: ApplyErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ApplyValues;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      setStatus("Please fix the highlighted fields.");
      const firstBad = (["fullName", "email", "linkedin", "note"] as const).find((k) => next[k]);
      if (firstBad) {
        (form.elements.namedItem(firstBad) as HTMLElement | null)?.focus();
      }
      return;
    }

    setErrors({});
    setSubmitting(true);
    setStatus("Submitting your application…");
    setTimeout(() => {
      setSubmitting(false);
      setStatus("Application received. We'll be in touch soon.");
      toast.success("Application received", {
        description: `Thanks for applying to the ${role.title} role.`,
      });
      form.reset();
      setOpen(false);
    }, 700);
  }

  const inputCls =
    "w-full border-b border-border bg-transparent py-2.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-accent focus:outline-none focus-visible:border-accent aria-[invalid=true]:border-destructive";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="group inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.24em] transition-colors hover:border-accent hover:text-accent"
        >
          Apply
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Apply · {role.title}</DialogTitle>
          <DialogDescription>
            {role.team} · {role.location}. Share your details and we'll get back to you.
          </DialogDescription>
        </DialogHeader>
        <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5" aria-label={`Application form for ${role.title}`}>
          <label htmlFor={`apply-name-${role.title}`} className="block">
            <span className="mono-label">Full name</span>
            <input
              id={`apply-name-${role.title}`}
              name="fullName"
              autoComplete="name"
              required
              placeholder="Alex Chen"
              className={inputCls}
              aria-invalid={errors.fullName ? true : undefined}
              aria-describedby={errors.fullName ? `apply-name-${role.title}-error` : undefined}
            />
            {errors.fullName && (
              <p id={`apply-name-${role.title}-error`} role="alert" className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">
                {errors.fullName}
              </p>
            )}
          </label>
          <label htmlFor={`apply-email-${role.title}`} className="block">
            <span className="mono-label">Email</span>
            <input
              id={`apply-email-${role.title}`}
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="alex@example.com"
              className={inputCls}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? `apply-email-${role.title}-error` : undefined}
            />
            {errors.email && (
              <p id={`apply-email-${role.title}-error`} role="alert" className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">
                {errors.email}
              </p>
            )}
          </label>
          <label htmlFor={`apply-linkedin-${role.title}`} className="block">
            <span className="mono-label">Portfolio / LinkedIn (optional)</span>
            <input
              id={`apply-linkedin-${role.title}`}
              name="linkedin"
              type="url"
              placeholder="https://…"
              className={inputCls}
              aria-invalid={errors.linkedin ? true : undefined}
              aria-describedby={errors.linkedin ? `apply-linkedin-${role.title}-error` : undefined}
            />
            {errors.linkedin && (
              <p id={`apply-linkedin-${role.title}-error`} role="alert" className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">
                {errors.linkedin}
              </p>
            )}
          </label>
          <label htmlFor={`apply-note-${role.title}`} className="block">
            <span className="mono-label">Why this role</span>
            <textarea
              id={`apply-note-${role.title}`}
              name="note"
              required
              rows={4}
              placeholder="A few lines about your experience…"
              className={`${inputCls} resize-none`}
              aria-invalid={errors.note ? true : undefined}
              aria-describedby={errors.note ? `apply-note-${role.title}-error` : undefined}
            />
            {errors.note && (
              <p id={`apply-note-${role.title}-error`} role="alert" className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">
                {errors.note}
              </p>
            )}
          </label>

          <DialogFooter>
            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting || undefined}
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 font-mono text-[11px] uppercase tracking-[0.24em] text-background transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting…
                </>
              ) : (
                <>Send application</>
              )}
            </button>
          </DialogFooter>
          <LiveRegion>{status}</LiveRegion>
        </form>
      </DialogContent>
    </Dialog>
  );
}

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
              <span className="text-accent" aria-hidden="true">●</span> {roles.length} OPEN
            </p>
          </div>
        </Reveal>

        <ul className="mt-14 divide-y divide-border border-y border-border">
          {roles.map((r, i) => (
            <li key={r.title}>
              <Reveal delay={i * 0.04} y={16}>
                <div className="flex flex-wrap items-center justify-between gap-4 py-6">
                  <div className="flex items-start gap-6">
                    <span className="mono-label pt-1" aria-hidden="true">/ 0{i + 1}</span>
                    <div>
                      <p className="font-display text-2xl">{r.title}</p>
                      <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                        {r.team} · {r.location}
                      </p>
                    </div>
                  </div>
                  <ApplyDialog role={r} />
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
