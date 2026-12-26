import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** How a piece is made, in four steps — the last one only if it's hand-painted. */

const STEPS = [
  {
    title: "Design",
    body: "Each piece starts as a 3D model, from our library, your file or your measurements, prepared so it prints cleanly and holds up in use.",
  },
  {
    title: "Print",
    body: "It's printed layer by layer in the material that suits it best, then carefully taken off the printer.",
  },
  {
    title: "Finish",
    body: "Supports are removed and edges smoothed by hand, so the piece looks and feels finished.",
  },
  {
    title: "Paint",
    body: "For hand-painted figures, it's primed and painted by hand, layer after layer of paint and detail.",
  },
];

export function ProcessTimeline() {
  return (
    <section id="process" className="scroll-mt-20 py-16 sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="How we make it"
          title="From model to finished piece"
          intro="Every order, figure or part, goes through the same careful steps. Hand-painted figures get one more."
        />

        {/* Steps rise in one by one, each line drawing across as it lands. */}
        <ol
          data-reveal="stagger"
          className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-8"
        >
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <div className="flex items-center gap-4">
                <span className="font-display text-sm text-accent tabular-nums">0{i + 1}</span>
                <span
                  aria-hidden
                  data-rule
                  className="h-px flex-1 bg-linear-to-r from-accent/50 via-white/15 to-transparent"
                />
              </div>
              <h3 className="font-display mt-5 text-xl font-medium">{step.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-bone-faint">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
