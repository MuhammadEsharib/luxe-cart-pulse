import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/editorial/page-hero";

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

function ContactPage() {
  const [submitting, setSubmitting] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      (e.target as HTMLFormElement).reset();
      toast.success("Message sent", {
        description: "Thanks for reaching out — we'll get back to you soon.",
      });
    }, 500);
  }

  const fieldClass =
    "w-full border-b border-border bg-transparent py-3 text-base text-foreground placeholder:text-muted-foreground transition-colors focus:border-accent focus:outline-none";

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
                <div className="rounded-full border border-border p-3">
                  <m.icon className="h-4 w-4" aria-hidden="true" />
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
            onSubmit={handleSubmit}
            className="editorial-card space-y-6 p-8 sm:p-10"
            aria-label="Contact form"
          >
            <p className="mono-label">/ 002 — Send a note</p>
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="mono-label">First name</span>
                <input required className={fieldClass} placeholder="Jane" />
              </label>
              <label className="block">
                <span className="mono-label">Last name</span>
                <input required className={fieldClass} placeholder="Doe" />
              </label>
            </div>
            <label className="block">
              <span className="mono-label">Email</span>
              <input required type="email" className={fieldClass} placeholder="jane@swoosh.example" />
            </label>
            <label className="block">
              <span className="mono-label">Subject</span>
              <input required className={fieldClass} placeholder="Partnership inquiry" />
            </label>
            <label className="block">
              <span className="mono-label">Message</span>
              <textarea required rows={5} className={`${fieldClass} resize-none`} placeholder="How can we help?" />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="group inline-flex items-center gap-3 rounded-full bg-foreground px-7 py-3.5 font-mono text-[11px] uppercase tracking-[0.24em] text-background transition-all hover:bg-accent hover:text-accent-foreground disabled:opacity-60"
            >
              {submitting ? "Sending…" : "Send message"}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </form>
        </Reveal>
      </section>
    </article>
  );
}
