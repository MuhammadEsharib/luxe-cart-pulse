import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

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
      {
        property: "og:description",
        content: "Reach the Swoosh team for support, partnerships, and press.",
      },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

const methods = [
  { icon: Mail, label: "Email", value: "support@swoosh.example", hint: "We reply within 24 hours" },
  { icon: Phone, label: "Phone", value: "+1 (800) 555-0199", hint: "Mon–Fri, 9am–6pm ET" },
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-5xl">Contact us</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        Questions about an order, a product, or a partnership? Send us a note and the
        right team will get back to you.
      </p>

      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <div className="space-y-6">
          {methods.map((m) => (
            <div key={m.label} className="flex items-start gap-4">
              <div className="rounded-full bg-secondary p-3">
                <m.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide">{m.label}</p>
                <p className="text-foreground">{m.value}</p>
                <p className="text-sm text-muted-foreground">{m.hint}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input required placeholder="First name" aria-label="First name" />
            <Input required placeholder="Last name" aria-label="Last name" />
          </div>
          <Input required type="email" placeholder="Email address" aria-label="Email address" />
          <Input required placeholder="Subject" aria-label="Subject" />
          <Textarea required placeholder="How can we help?" rows={5} aria-label="Message" />
          <Button type="submit" size="lg" className="w-full rounded-full" disabled={submitting}>
            {submitting ? "Sending…" : "Send message"}
          </Button>
        </form>
      </div>
    </div>
  );
}
