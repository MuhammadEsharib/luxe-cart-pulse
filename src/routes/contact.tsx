import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Mail, MapPin, Phone, ArrowUpRight, Loader2 } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/editorial/page-hero";
import { LiveRegion } from "@/components/a11y/live-region";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — Swoosh" },
      {
        name: "description",
        content:
          "Get in touch with the Swoosh team for order help, product questions, partnerships, and press.",
      },
      { property: "og:title", content: "Contact Us — Swoosh" },
      { property: "og:description", content: "Reach the Swoosh team for support, partnerships, and press." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

const methods = [
  { icon: Mail, label: "Email", value: "support@swoosh.example", hint: "Reply within 24 hours" },
  { icon: Phone, label: "Phone", value: "+1 (800) 555-0199", hint: "Mon–Fri · 9am–6pm ET" },
  { icon: MapPin, label: "HQ", value: "1 Athlete Way, Portland, OR", hint: "By appointment only" },
];

const contactSchema = z.object({
  firstName: z.string().trim().min(1, "Please enter your first name").max(60, "Keep first name under 60 characters"),
  lastName: z.string().trim().min(1, "Please enter your last name").max(60, "Keep last name under 60 characters"),
  email: z.string().trim().email("Enter a valid email").max(255),
  subject: z.string().trim().min(1, "Add a short subject").max(120, "Keep subject under 120 characters"),
  message: z.string().trim().min(10, "Message should be at least 10 characters").max(2000, "Keep message under 2000 characters"),
});
type ContactValues = z.infer<typeof contactSchema>;
type FieldErrors = Partial<Record<keyof ContactValues, string>>;

const fieldOrder: (keyof ContactValues)[] = ["firstName", "lastName", "email", "subject", "message"];

function ContactPage() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string>("");
  const formRef = useRef<HTMLFormElement>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const parsed = contactSchema.safeParse(data);

    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ContactValues;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      setStatus("Please fix the highlighted fields before sending.");
      const firstBad = fieldOrder.find((k) => next[k]);
      if (firstBad) {
        const el = form.elements.namedItem(firstBad) as HTMLElement | null;
        el?.focus();
      }
      return;
    }

    setErrors({});
    setSubmitting(true);
    setStatus("Sending your message…");
    setTimeout(() => {
      setSubmitting(false);
      form.reset();
      setStatus("Message sent. We'll reply within 24 hours.");
      toast.success("Message sent", {
        description: "Thanks for reaching out — we'll get back to you soon.",
      });
    }, 600);
  }

  const fieldClass =
    "w-full border-b border-border bg-transparent py-3 text-base text-foreground placeholder:text-muted-foreground transition-colors focus:border-accent focus:outline-none focus-visible:border-accent aria-[invalid=true]:border-destructive";

  function fieldProps(name: keyof ContactValues) {
    const err = errors[name];
    return {
      name,
      id: `contact-${name}`,
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? `contact-${name}-error` : undefined,
      className: fieldClass,
    } as const;
  }

  return (
    <article className="bg-background">
      <PageHero
        eyebrow="Contact / Say Hello"
        title={
          <>
            Start The
            <br />
            Conversation.
          </>
        }
        description="Questions about an order, a product, or a partnership? Send us a note and the right team will follow up."
        status="RESPONSE · 24H"
      />

      <section className="container-editorial section-y grid gap-16 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-10">
          <Reveal>
            <p className="mono-label">/ 001 — Direct lines</p>
          </Reveal>
          {methods.map((m, i) => (
            <Reveal key={m.label} delay={0.05 + i * 0.05} y={16}>
              <div className="flex items-start gap-5 border-t border-border pt-6">
                <div className="rounded-full border border-border p-3" aria-hidden="true">
                  <m.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="mono-label">{m.label}</p>
                  <p className="mt-2 font-display text-2xl">{m.value}</p>
                  <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    {m.hint}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15}>
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="editorial-card space-y-6 p-8 sm:p-10"
            aria-label="Contact form"
          >
            <p className="mono-label" id="contact-form-heading">/ 002 — Send a note</p>

            <div className="grid gap-6 sm:grid-cols-2">
              <label htmlFor="contact-firstName" className="block">
                <span className="mono-label">First name</span>
                <input required autoComplete="given-name" placeholder="Jane" {...fieldProps("firstName")} />
                {errors.firstName && (
                  <p id="contact-firstName-error" role="alert" className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">
                    {errors.firstName}
                  </p>
                )}
              </label>
              <label htmlFor="contact-lastName" className="block">
                <span className="mono-label">Last name</span>
                <input required autoComplete="family-name" placeholder="Doe" {...fieldProps("lastName")} />
                {errors.lastName && (
                  <p id="contact-lastName-error" role="alert" className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">
                    {errors.lastName}
                  </p>
                )}
              </label>
            </div>

            <label htmlFor="contact-email" className="block">
              <span className="mono-label">Email</span>
              <input required type="email" autoComplete="email" placeholder="jane@swoosh.example" {...fieldProps("email")} />
              {errors.email && (
                <p id="contact-email-error" role="alert" className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">
                  {errors.email}
                </p>
              )}
            </label>

            <label htmlFor="contact-subject" className="block">
              <span className="mono-label">Subject</span>
              <input required placeholder="Partnership inquiry" {...fieldProps("subject")} />
              {errors.subject && (
                <p id="contact-subject-error" role="alert" className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">
                  {errors.subject}
                </p>
              )}
            </label>

            <label htmlFor="contact-message" className="block">
              <span className="mono-label">Message</span>
              <textarea
                required
                rows={5}
                placeholder="How can we help?"
                {...fieldProps("message")}
                className={`${fieldClass} resize-none`}
              />
              {errors.message && (
                <p id="contact-message-error" role="alert" className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">
                  {errors.message}
                </p>
              )}
            </label>

            <button
              type="submit"
              disabled={submitting}
              aria-busy={submitting || undefined}
              className="group inline-flex items-center gap-3 rounded-full bg-foreground px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.24em] text-background transition-all hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                <>
                  Send message
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </>
              )}
            </button>

            <LiveRegion>{status}</LiveRegion>
          </form>
        </Reveal>
      </section>
    </article>
  );
}
