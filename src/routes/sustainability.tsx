import { createFileRoute } from "@tanstack/react-router";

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
      {
        property: "og:description",
        content: "How Swoosh is building a lighter footprint on the planet.",
      },
      { property: "og:url", content: "/sustainability" },
    ],
    links: [{ rel: "canonical", href: "/sustainability" }],
  }),
  component: SustainabilityPage,
});

const commitments = [
  {
    title: "Recycled materials",
    text: "Over 60% of our products use recycled polyester, rubber, and foam.",
  },
  {
    title: "Circular design",
    text: "Products designed to be repaired, resold, and recycled at end of life.",
  },
  {
    title: "Lower emissions",
    text: "On track to cut carbon emissions across our supply chain in half by 2030.",
  },
  {
    title: "Responsible packaging",
    text: "100% recyclable packaging with no single-use plastics.",
  },
];

const goals = [
  { metric: "50%", label: "carbon reduction by 2030" },
  { metric: "100%", label: "renewable energy in owned facilities" },
  { metric: "Zero", label: "waste to landfill from our factories" },
];

function SustainabilityPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-5xl">Sustainability</h1>
      <p className="mt-6 text-lg text-muted-foreground">
        Moving forward means leaving a lighter footprint. We're rethinking how our
        products are made, used, and recycled — so every step counts for the planet too.
      </p>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {goals.map((g) => (
          <div key={g.label} className="rounded-lg border border-border p-6 text-center">
            <p className="font-display text-4xl">{g.metric}</p>
            <p className="mt-2 text-sm text-muted-foreground">{g.label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-14 font-display text-3xl">Our commitments</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {commitments.map((c) => (
          <div key={c.title} className="rounded-lg border border-border p-6">
            <h3 className="font-semibold">{c.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{c.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
