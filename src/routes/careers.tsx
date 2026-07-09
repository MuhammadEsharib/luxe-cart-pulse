import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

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
      {
        property: "og:description",
        content: "Explore open roles and life at Swoosh.",
      },
      { property: "og:url", content: "/careers" },
    ],
    links: [{ rel: "canonical", href: "/careers" }],
  }),
  component: CareersPage,
});

const benefits = [
  "Competitive salary & equity",
  "Full health, dental & vision",
  "Generous product discount",
  "Flexible hybrid work",
  "Annual wellness stipend",
  "Paid volunteer days",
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
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-5xl">Careers</h1>
      <p className="mt-6 text-lg text-muted-foreground">
        We're a team of makers, athletes, and dreamers building the future of movement.
        If you care about craft, community, and doing right by the planet, you'll feel at
        home here.
      </p>

      <h2 className="mt-14 font-display text-3xl">Why Swoosh</h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {benefits.map((b) => (
          <li
            key={b}
            className="rounded-lg border border-border px-4 py-3 text-sm text-muted-foreground"
          >
            {b}
          </li>
        ))}
      </ul>

      <h2 className="mt-14 font-display text-3xl">Open roles</h2>
      <div className="mt-6 divide-y divide-border rounded-lg border border-border">
        {roles.map((r) => (
          <div key={r.title} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <p className="font-medium">{r.title}</p>
              <p className="text-sm text-muted-foreground">
                {r.team} · {r.location}
              </p>
            </div>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() =>
                toast.success("Application started", {
                  description: `Thanks for your interest in the ${r.title} role.`,
                })
              }
            >
              Apply
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
