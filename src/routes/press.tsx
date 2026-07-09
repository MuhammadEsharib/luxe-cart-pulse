import { createFileRoute } from "@tanstack/react-router";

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
      {
        property: "og:description",
        content: "Press releases, media resources, and brand assets from Swoosh.",
      },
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
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-5xl">Press</h1>
      <p className="mt-6 text-lg text-muted-foreground">
        The latest news, announcements, and media resources from Swoosh.
      </p>

      <h2 className="mt-14 font-display text-3xl">Press releases</h2>
      <div className="mt-6 space-y-4">
        {releases.map((r) => (
          <article key={r.title} className="rounded-lg border border-border p-6">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{r.date}</p>
            <h3 className="mt-1 text-lg font-semibold">{r.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{r.excerpt}</p>
          </article>
        ))}
      </div>

      <div className="mt-14 rounded-lg border border-dashed border-border p-6">
        <h2 className="font-display text-2xl">Media inquiries</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          For interviews, brand assets, or media requests, reach our press team at{" "}
          <a href="mailto:press@swoosh.example" className="underline">
            press@swoosh.example
          </a>
          . High-resolution logos and product imagery are available on request.
        </p>
      </div>
    </div>
  );
}
