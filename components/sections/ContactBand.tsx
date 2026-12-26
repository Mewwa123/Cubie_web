import { Container } from "@/components/layout/Container";
import { EnquiryActions } from "@/components/ui/EnquiryActions";

/**
 * Closing call to action. With no cart, the place every page should end is a
 * conversation.
 */
export function ContactBand({
  title = "Seen something you like?",
  body = "Ask about a figure, a vehicle part, a university project or a hand-painted finish. Message us and we'll reply quickly.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section id="contact" className="scroll-mt-20 py-16 sm:py-20 lg:py-28">
      <Container>
        <div
          data-reveal
          className="relative overflow-hidden rounded-3xl bg-graphite px-6 py-16 text-center sm:px-12 lg:py-20"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(37,211,102,0.12),transparent_60%)]"
          />
          <div className="relative mx-auto flex max-w-xl flex-col items-center">
            <h2 className="font-display text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance sm:text-4xl">
              {title}
            </h2>
            <p className="mt-4 text-bone-dim text-pretty">{body}</p>
            <EnquiryActions className="mt-8" align="center" label="Chat on WhatsApp" />
          </div>
        </div>
      </Container>
    </section>
  );
}
