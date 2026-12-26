import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { IntentLink } from "@/components/ui/IntentLink";
import { ArrowRight } from "@/components/ui/Button";
import { ServiceIcon, type ServiceIconName } from "@/components/ui/ServiceIcon";
import { whatsappHref } from "@/lib/shop";
import { blurProps } from "@/lib/photo-blur";

/**
 * Everything Cubie prints, at a glance. Figures are one service of several:
 * the shop covers them, the rest start with a WhatsApp chat.
 */

type Service = {
  icon: ServiceIconName;
  title: string;
  body: string;
  examples: string[];
  cta: string;
  /** Internal route, or a prefilled WhatsApp message. */
  href?: string;
  message?: string;
};

const SERVICES: Service[] = [
  {
    icon: "car",
    title: "Vehicle parts",
    body: "Replacement and custom pieces for cars, bikes and three-wheelers, made to fit.",
    examples: ["Clips", "Brackets", "Covers", "Knobs", "Trim"],
    cta: "Ask about a part",
    message: "Hi Cubie! I'd like to ask about printing a vehicle part.",
  },
  {
    icon: "cap",
    title: "University projects",
    body: "Printed parts for assignments, prototypes and final-year projects, from your file or your sketch.",
    examples: ["Enclosures", "Mounts", "Prototypes", "Scale models"],
    cta: "Ask about a project",
    message: "Hi Cubie! I'd like to ask about printing parts for a university project.",
  },
  {
    icon: "home",
    title: "Custom prints",
    body: "Anything else you need made: replacement parts, practical fixes, personalised gifts and one-offs.",
    examples: ["Replacement parts", "Organisers", "Name plates", "Gifts"],
    cta: "See custom printing",
    href: "/custom-print",
  },
  {
    icon: "brush",
    title: "Hand-painting",
    body: "Any figure, printed and then primed and painted by hand, in the classic colours or to your brief.",
    examples: ["Shop figures", "Your character", "Your colours"],
    cta: "See the finishes",
    href: "/#finishes",
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="scroll-mt-20 py-16 sm:py-20 lg:py-28">
      <Container>
        <SectionHeading
          eyebrow="What we print"
          title="Figures, parts and projects, printed to order"
          intro="Collectible figures are just the start. Send us a photo, measurements or a 3D file, and we'll print what you need."
        />

        <div data-reveal="stagger" className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-5">
          {/* Figures: the shop, so it gets a photo and the biggest tile. */}
          <IntentLink
            href="/shop"
            className="group relative min-h-[380px] overflow-hidden rounded-3xl bg-graphite ring-1 ring-white/[0.06] md:col-span-2 md:min-h-[340px] lg:col-span-1 lg:row-span-2"
          >
            <Image
              src="/photos/winged-swordsman-1.webp"
              {...blurProps("/photos/winged-swordsman-1.webp")}
              alt="A hand-painted Asta figure printed by Cubie"
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 90vw, 100vw"
              className="object-cover object-[center_35%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-void via-void/50 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-bone backdrop-blur-sm">
                <ServiceIcon name="figure" />
              </span>
              <h3 className="font-display mt-4 text-2xl font-medium tracking-tight">
                Figures &amp; collectibles
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-bone-dim">
                Characters from anime, games and more, as clean 3D prints or painted by hand.
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent-hot">
                Browse the shop
                <ArrowRight />
              </span>
            </div>
          </IntentLink>

          {SERVICES.map((service) => {
            const external = !service.href;
            const href = service.href ?? whatsappHref(service.message ?? "");
            const inner = (
              <>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/12 text-accent">
                  <ServiceIcon name={service.icon} />
                </span>
                <h3 className="font-display mt-4 text-xl sm:mt-5 font-medium tracking-tight">{service.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-bone-faint">{service.body}</p>
                <ul className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
                  {service.examples.map((ex) => (
                    <li
                      key={ex}
                      className="rounded-full bg-white/[0.05] px-2.5 py-1 text-xs text-bone-dim ring-1 ring-white/[0.06]"
                    >
                      {ex}
                    </li>
                  ))}
                </ul>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm sm:pt-6 font-medium text-accent-hot">
                  {service.cta}
                  <ArrowRight />
                </span>
              </>
            );
            const className =
              "group flex flex-col rounded-3xl bg-graphite p-6 ring-1 ring-white/[0.06] transition-colors duration-300 hover:bg-white/[0.06] sm:p-7";
            return external ? (
              <a key={service.title} href={href} target="_blank" rel="noreferrer noopener" className={className}>
                {inner}
              </a>
            ) : (
              <IntentLink key={service.title} href={href} className={className}>
                {inner}
              </IntentLink>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
