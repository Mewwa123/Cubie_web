import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** How a piece is made, in four steps — the last one only if it's hand-painted. */

const STEPS = [
  {
    title: "Design",
    body: "Each piece starts as a 3D model, prepared and tested so it prints cleanly and holds up in use.",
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
    body: "For hand-painted pieces, it's primed and painted by hand — layer after layer of paint and detail.",
  },
];

export function ProcessTimeline() {
  return (
    <section id="process" className="scroll-mt-20 py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="How we make it"
          title="From model to finished piece"
          intro="Every order goes through the same careful steps. Hand-painted pieces get one more."
        />

        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-8">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <div className="flex items-center gap-4">
                <span className="font-display text-sm text-accent tabular-nums">0{i + 1}</span>
                <span aria-hidden className="h-px flex-1 bg-linear-to-r from-white/15 to-transparent" />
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
