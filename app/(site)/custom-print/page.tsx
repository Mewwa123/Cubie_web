import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink, ArrowRight } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/EnquiryActions";
import { ServiceIcon, type ServiceIconName } from "@/components/ui/ServiceIcon";
import { CustomPrintVisual } from "@/components/sections/CustomPrintVisual";
import { ContactBand } from "@/components/sections/ContactBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SHOP, mailtoHref, whatsappHref } from "@/lib/shop";

export const metadata: Metadata = pageMetadata({
  title: "Custom 3D printing in Sri Lanka",
  description:
    "Custom 3D printing in Sri Lanka: vehicle parts, university project accessories, replacement parts and personalised gifts, printed to order. Send a photo, measurements or a 3D file on WhatsApp.",
  path: "/custom-print/",
});

const MESSAGE = "Hi Cubie! I'd like to ask about a custom print.";

const USES: Array<{ icon: ServiceIconName; title: string; body: string; examples: string[] }> = [
  {
    icon: "car",
    title: "Vehicle parts",
    body: "Replacement and custom pieces for cars, bikes and three-wheelers that are hard to find or no longer made.",
    examples: ["Clips", "Brackets", "Covers", "Knobs", "Trim pieces"],
  },
  {
    icon: "cap",
    title: "University projects",
    body: "Printed parts for assignments, prototypes and final-year projects, from your CAD file or your sketch.",
    examples: ["Enclosures", "Mounts", "Prototypes", "Scale models"],
  },
  {
    icon: "home",
    title: "Around the home",
    body: "Practical fixes and everyday parts, printed to fit what you already have.",
    examples: ["Replacement parts", "Hooks", "Holders", "Organisers"],
  },
  {
    icon: "gift",
    title: "Gifts and one-offs",
    body: "Personalised pieces made just once, for yourself or someone else.",
    examples: ["Name plates", "Keychains", "Desk pieces", "Figures"],
  },
];

const SEND = [
  {
    title: "A 3D file",
    body: "If you have a model, send it over. It's the quickest way to an exact print.",
  },
  {
    title: "Photos",
    body: "Clear photos from a few angles, ideally next to a ruler or something for scale.",
  },
  {
    title: "Measurements",
    body: "The sizes that matter, such as lengths, hole spacing and thickness, for parts that need to fit.",
  },
  {
    title: "The part itself",
    body: "For a broken or worn part, the original is often the best reference. Ask us how to get it to us.",
  },
];

const STEPS = [
  {
    title: "Tell us what you need",
    body: "Message us on WhatsApp with a file, photos or measurements, and what the part is for.",
  },
  {
    title: "We check it and quote",
    body: "We'll tell you whether it can be printed, suggest a suitable material and give you a price and time before you commit.",
  },
  {
    title: "We print and finish it",
    body: "Your part is printed to order, supports are removed and it's checked before it goes out.",
  },
  {
    title: "Collect or get it delivered",
    body: "We'll arrange collection or delivery with you when we confirm the order.",
  },
];

const FAQS = [
  {
    q: "I don't have a 3D file. Can you still help?",
    a: "Often, yes. Photos with measurements, a sketch, or the original part is usually enough for us to model simple pieces. Send what you have and we'll tell you what's possible.",
  },
  {
    q: "How much does a custom print cost?",
    a: "It depends on the size of the part, the material and how long it takes to print. Send us the details and we'll give you a price before anything is printed.",
  },
  {
    q: "How long does it take?",
    a: "Small, simple parts are quicker than large or detailed ones. We'll give you a time along with the price.",
  },
  {
    q: "Will the part be strong enough?",
    a: "Tell us how the part will be used, such as whether it takes weight, heat or sunlight, and we'll suggest a material that suits it, or let you know if 3D printing isn't the right fit.",
  },
];

export default function CustomPrintPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Custom Print", path: "/custom-print/" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: "Custom 3D printing",
            serviceType: "3D printing",
            areaServed: { "@type": "Country", name: "Sri Lanka" },
            provider: { "@type": "Organization", name: SHOP.name, url: SHOP.siteUrl },
            description:
              "Custom 3D printed parts to order: vehicle parts, university project accessories, replacement parts and personalised gifts.",
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQS.map((faq) => ({
              "@type": "Question",
              name: faq.q,
              acceptedAnswer: { "@type": "Answer", text: faq.a },
            })),
          },
        ]}
      />

      {/* ------------------------------- Intro ------------------------------- */}
      <section className="relative overflow-hidden pt-28 pb-16 sm:pb-20 lg:pt-36 lg:pb-24">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-accent/15 blur-3xl"
        />
        <Container className="relative grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div className="max-w-3xl">
            <SectionHeading
              as="h1"
              eyebrow="Custom Print"
              title="Need something printed? Send it over."
              intro="We 3D print custom parts to order, from vehicle parts and university project accessories to replacement parts and gifts. Send a photo, measurements or a 3D file, and we'll tell you what's possible and what it would cost."
            />
            <div data-reveal className="mt-9 flex flex-col gap-3 sm:flex-row">
              <WhatsAppButton href={whatsappHref(MESSAGE)} size="lg">
                Send us your idea
              </WhatsAppButton>
              <ButtonLink href="#how-it-works" size="lg" variant="secondary">
                How it works
                <ArrowRight />
              </ButtonLink>
            </div>
            <p data-reveal className="mt-5 text-sm text-bone-faint">
              Prefer email?{" "}
              <a
                href={mailtoHref("Custom print enquiry", MESSAGE)}
                className="text-bone-dim underline decoration-white/20 underline-offset-4 transition-colors hover:text-bone"
              >
                {SHOP.email}
              </a>
            </p>
          </div>

          <div data-reveal className="px-6 sm:px-10 lg:px-4">
            <CustomPrintVisual />
          </div>
        </Container>
      </section>

      {/* ---------------------------- What we print -------------------------- */}
      <section className="bg-charcoal py-16 sm:py-20 lg:py-28">
        <Container>
          <SectionHeading
            eyebrow="What we print"
            title="Practical parts, projects and one-offs"
            intro="If it can be modelled and fits on the printer, there's a good chance we can make it."
          />
          <ul data-reveal="stagger" className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-5">
            {USES.map((use) => (
              <li
                key={use.title}
                className="flex flex-col rounded-3xl bg-graphite p-6 ring-1 ring-white/[0.06] sm:p-7"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/12 text-accent">
                  <ServiceIcon name={use.icon} />
                </span>
                <h3 className="font-display mt-5 text-xl font-medium tracking-tight">{use.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-bone-faint">{use.body}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {use.examples.map((ex) => (
                    <li
                      key={ex}
                      className="rounded-full bg-white/[0.05] px-2.5 py-1 text-xs text-bone-dim ring-1 ring-white/[0.06]"
                    >
                      {ex}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* --------------------------- What to send ---------------------------- */}
      <section className="py-16 sm:py-20 lg:py-28">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <SectionHeading
            eyebrow="Getting started"
            title="What to send us"
            intro="Any one of these is enough to start the conversation. The more detail you share, the faster we can quote."
          />
          <div data-reveal="stagger" className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {SEND.map((item, i) => (
              <div key={item.title}>
                <div className="flex items-center gap-4">
                  <span className="font-display text-sm text-accent tabular-nums">0{i + 1}</span>
                  <span
                    aria-hidden
                    data-rule
                    className="h-px flex-1 bg-linear-to-r from-accent/50 via-white/15 to-transparent"
                  />
                </div>
                <h3 className="font-display mt-3 text-lg font-medium">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-bone-faint">{item.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------------------------- How it works --------------------------- */}
      <section id="how-it-works" className="scroll-mt-20 bg-charcoal py-16 sm:py-20 lg:py-28">
        <Container>
          <SectionHeading eyebrow="How it works" title="From your idea to a finished part" />
          <ol data-reveal="stagger" className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-5">
            {STEPS.map((step, i) => (
              <li key={step.title} className="rounded-3xl bg-graphite p-6 ring-1 ring-white/[0.06] sm:p-7">
                <span className="font-display flex h-9 w-9 items-center justify-center rounded-full bg-accent/12 text-sm text-accent tabular-nums">
                  {i + 1}
                </span>
                <h3 className="font-display mt-5 text-lg font-medium">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-bone-faint">{step.body}</p>
              </li>
            ))}
          </ol>
          <div data-reveal className="mt-10">
            <WhatsAppButton href={whatsappHref(MESSAGE)}>Start on WhatsApp</WhatsAppButton>
          </div>
        </Container>
      </section>

      {/* -------------------------------- FAQ -------------------------------- */}
      <section className="py-16 sm:py-20 lg:py-28">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <SectionHeading
            eyebrow="Questions"
            title="Good to know"
            intro="Anything else? Ask us on WhatsApp."
          />
          <div
            data-reveal="stagger"
            className="divide-y divide-white/[0.07] border-y border-white/[0.07]"
          >
            {FAQS.map((faq) => (
              <details key={faq.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left [&::-webkit-details-marker]:hidden">
                  <span className="font-display font-medium sm:text-lg">{faq.q}</span>
                  <span
                    aria-hidden
                    className="relative h-4 w-4 shrink-0 text-bone-dim transition-transform duration-300 group-open:rotate-45"
                  >
                    <span className="absolute top-1/2 left-0 h-[1.5px] w-full -translate-y-1/2 rounded bg-current" />
                    <span className="absolute top-0 left-1/2 h-full w-[1.5px] -translate-x-1/2 rounded bg-current" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-6 leading-relaxed text-bone-faint">{faq.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <ContactBand
        title="Have a part in mind?"
        body="Send us a photo, measurements or a 3D file on WhatsApp, and we'll tell you what's possible."
      />
    </>
  );
}
