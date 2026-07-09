import { createFileRoute } from "@tanstack/react-router";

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
      {
        property: "og:description",
        content: "The story and mission behind Swoosh.",
      },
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
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-5xl">Our story</h1>
      <p className="mt-6 text-lg text-muted-foreground">
        Swoosh began with a simple belief: great gear should help everyone move with
        purpose — not just the pros. What started as one designer obsessing over a
        single running shoe has grown into a global community of athletes, creators, and
        everyday movers.
      </p>
      <p className="mt-4 text-muted-foreground">
        We engineer for performance and design for real life. Every product is built to
        last, tested by the people who wear it, and made with a lighter footprint on the
        planet.
      </p>

      <h2 className="mt-14 font-display text-3xl">Our mission</h2>
      <p className="mt-4 text-muted-foreground">
        To move people forward — through better products, a healthier planet, and a
        community that lifts each other up.
      </p>

      <h2 className="mt-14 font-display text-3xl">Milestones</h2>
      <ul className="mt-6 space-y-6 border-l border-border pl-6">
        {milestones.map((m) => (
          <li key={m.year} className="relative">
            <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-accent" />
            <p className="font-semibold">{m.year}</p>
            <p className="text-muted-foreground">{m.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
