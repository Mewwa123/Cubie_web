"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { IntentLink as Link } from "@/components/ui/IntentLink";
import { Container } from "@/components/layout/Container";
import { MaterialSwatches, FinishPicker } from "@/components/ui/Swatches";
import { AvailabilityPill } from "@/components/ui/AvailabilityPill";
import { EnquiryActions, WhatsAppButton } from "@/components/ui/EnquiryActions";
import { ProductCard } from "@/components/ui/ProductCard";
import { ProductCanvas } from "@/components/three/dynamic";
import { DEFAULT_COLORWAY, MATERIALS_BY_ID, type MaterialId } from "@/lib/materials";
import {
  FINISHES,
  getRelated,
  photographedFinishes,
  photosFor,
  priceFor,
  priceLabel,
  type Finish,
  type Product,
} from "@/lib/products";
import { enquiryLinks } from "@/lib/shop";
import { blurProps } from "@/lib/photo-blur";

/**
 * Product page: photos first, then the finish choice and the enquiry.
 *
 * Picking a finish swaps to that finish's photos. If a finish hasn't been
 * photographed yet, the other finish's photos stay up with a small note saying
 * what they show — so a piece can be listed from a single good photo.
 *
 * If the product has a 3D model, a "View in 3D" tab adds the live viewer.
 */
/** Round previous/next buttons over the product photo. */
const ARROW =
  "absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-void/55 text-bone backdrop-blur-sm transition hover:bg-void/80 active:scale-95 focus-visible:outline-2 focus-visible:outline-accent";

export function ProductDetail({ product }: { product: Product }) {
  const [finish, setFinish] = useState<Finish>(photographedFinishes(product)[0] ?? "printed");
  const [material, setMaterial] = useState<MaterialId | undefined>(product.model?.defaultMaterial);
  const [view, setView] = useState<"photos" | "3d">("photos");
  const [photoIndex, setPhotoIndex] = useState(0);

  const { photos, shownAs } = photosFor(product, finish);
  const current = photos[Math.min(photoIndex, photos.length - 1)];
  const trackRef = useRef<HTMLDivElement>(null);

  // The photos sit in a swipeable strip; the index follows whichever is in view.
  const onTrackScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== photoIndex) setPhotoIndex(i);
  };
  const goToPhoto = (i: number) => {
    const el = trackRef.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    setPhotoIndex(i);
  };
  // Arrows loop: past the last photo comes the first again, and back.
  const stepPhoto = (dir: 1 | -1) => goToPhoto((photoIndex + dir + photos.length) % photos.length);
  const handPainted = finish === "hand-painted";
  const soldOut = product.availability === "sold-out";
  const related = getRelated(product.id, 4);
  // Height first (when known), then any extra facts.
  const details = [
    ...(product.height ? [{ label: "Height", value: product.height }] : []),
    ...(product.details ?? []),
  ];

  const chooseFinish = (next: Finish) => {
    setFinish(next);
    setPhotoIndex(0);
  };

  // Rebuilt every render, so the links always match the current choices.
  const enquiry = {
    product,
    finish,
    price: priceFor(product, finish),
    materialName: material ? MATERIALS_BY_ID[material].name : undefined,
  };

  return (
    // Extra bottom padding on phones clears the sticky enquiry bar.
    <div className="pt-20 pb-28 sm:pb-0 lg:pt-24">
      <Container>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm text-bone-faint transition-colors hover:text-bone"
        >
          <span aria-hidden>←</span> Shop
        </Link>

        {/* Side by side from tablet width up, so the photo is never a full-width tower. */}
        <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          {/* ------------------------------ Gallery ----------------------------- */}
          <div className="md:sticky md:top-24 md:self-start">
            {product.model && (
              <div className="mb-3 inline-flex rounded-full bg-white/[0.06] p-1" role="tablist">
                {(["photos", "3d"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="tab"
                    aria-selected={view === v}
                    onClick={() => setView(v)}
                    className={`h-8 rounded-full px-4 text-sm font-medium transition-colors ${
                      view === v ? "bg-bone text-void" : "text-bone-dim hover:text-bone"
                    }`}
                  >
                    {v === "photos" ? "Photos" : "View in 3D"}
                  </button>
                ))}
              </div>
            )}

            {/* The 3D view zooms on the wheel, so it opts out of smooth scrolling. */}
            <div
              data-lenis-prevent={view === "3d" && product.model ? "" : undefined}
              className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-graphite"
            >
              {view === "3d" && product.model ? (
                <ProductCanvas
                  className="absolute inset-0"
                  model={product.model}
                  material={material ?? product.model.defaultMaterial}
                  color={DEFAULT_COLORWAY.hex}
                />
              ) : current ? (
                // Swipe between photos on a phone; thumbnails drive it on larger screens.
                // Keyed by finish so switching finish starts again at the first photo.
                <div
                  key={shownAs}
                  ref={trackRef}
                  onScroll={onTrackScroll}
                  className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] motion-safe:animate-[fade-in_0.4s_ease-out_both] [&::-webkit-scrollbar]:hidden"
                >
                  {photos.map((src, i) => (
                    <div key={src} className="relative h-full w-full shrink-0 snap-center snap-always">
                      <Image
                        src={src}
                        {...blurProps(src)}
                        alt={`${product.name} — ${FINISHES[shownAs].name.toLowerCase()}, photo ${i + 1} of ${photos.length}`}
                        fill
                        preload={i === 0}
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-bone-faint">
                  Photo coming soon
                </div>
              )}

              {view === "photos" && current && (
                <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-void/60 px-3 py-1 text-xs font-medium text-bone backdrop-blur-sm">
                  {FINISHES[shownAs].name}
                </span>
              )}

              {/* Phones: dots and a count instead of thumbnails, so the photo gets the room. */}
              {view === "photos" && photos.length > 1 && (
                <>
                  <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-void/60 px-2.5 py-1 text-xs font-medium text-bone tabular-nums backdrop-blur-sm lg:hidden">
                    {photoIndex + 1} / {photos.length}
                  </span>
                  <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1 lg:hidden">
                    {photos.map((src, i) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => goToPhoto(i)}
                        aria-label={`Show photo ${i + 1}`}
                        aria-current={i === photoIndex}
                        className="flex h-6 w-6 items-center justify-center"
                      >
                        <span
                          className={`block h-1.5 rounded-full transition-all duration-300 ${
                            i === photoIndex ? "w-5 bg-bone" : "w-1.5 bg-bone/45"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </>
              )}

              {view === "photos" && photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => stepPhoto(-1)}
                    aria-label="Previous photo"
                    className={`${ARROW} left-3`}
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M15 5l-7 7 7 7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepPhoto(1)}
                    aria-label="Next photo"
                    className={`${ARROW} right-3`}
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </>
              )}
            </div>

            {view === "photos" && photos.length > 1 && (
              <div className="mt-3 hidden gap-3 lg:flex">
                {photos.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => goToPhoto(i)}
                    aria-label={`Photo ${i + 1}`}
                    aria-current={i === photoIndex}
                    className={`relative h-20 w-16 overflow-hidden rounded-xl ring-2 transition ${
                      i === photoIndex ? "ring-accent" : "ring-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            {view === "photos" && shownAs !== finish && (
              <p className="mt-3 text-sm text-bone-faint">
                {finish === "hand-painted"
                  ? "Photo shows the plain 3D print — we can hand-paint it for you."
                  : "Photo shows the hand-painted version — also available as a plain 3D print."}
              </p>
            )}
          </div>

          {/* ------------------------------ Details ----------------------------- */}
          <div className="md:py-1 lg:py-2">
            <AvailabilityPill availability={product.availability} />

            {product.series && (
              <p className="mt-4 text-sm font-medium text-accent">{product.series}</p>
            )}
            <h1 className={`font-display ${product.series ? "mt-1.5" : "mt-4"} text-4xl leading-[1.05] font-semibold tracking-[-0.025em] text-balance sm:text-5xl`}>
              {product.name}
            </h1>
            <p className="mt-3 text-lg text-bone-dim">{product.tagline}</p>

            <p className="font-display mt-6 text-2xl">{priceLabel(product, finish)}</p>

            <p className="mt-6 leading-relaxed text-bone-dim text-pretty">{product.description}</p>

            <div className="mt-10 space-y-8">
              <div>
                <h2 className="mb-3 text-sm font-medium">Finish</h2>
                <FinishPicker value={finish} onChange={chooseFinish} />
              </div>

              {product.model && material && (
                <div>
                  <h2 className="mb-3 text-sm font-medium">Material</h2>
                  <MaterialSwatches
                    available={product.model.materials}
                    value={material}
                    onChange={setMaterial}
                  />
                </div>
              )}
            </div>

            <div className="mt-10">
              <EnquiryActions context={enquiry} />
              <p className="mt-4 text-sm leading-relaxed text-bone-faint">
                {soldOut
                  ? "Not available right now — message us and we'll let you know when it's back."
                  : handPainted && priceFor(product, finish) == null
                    ? "Hand-painting is quoted per piece. Tell us what you have in mind and we'll confirm the price and lead time."
                    : handPainted
                      ? "Painted by hand to order. Message us to confirm the lead time and delivery."
                    : "Made to order. Message us and we'll confirm the price, lead time and delivery."}
              </p>
            </div>

            {/* Kept with every figure: these are unofficial fan pieces. */}
            <p className="mt-8 text-xs leading-relaxed text-bone-faint">
              Fan-made figure, printed and painted by Cubie. Unofficial and not affiliated with or
              endorsed by the original creators{product.series ? ` of ${product.series}` : ""}.
            </p>

            {details.length > 0 && (
              <dl className="mt-10 divide-y divide-white/[0.06] border-t border-white/[0.06]">
                {details.map((d) => (
                  <div key={d.label} className="flex justify-between gap-6 py-3.5 text-sm">
                    <dt className="text-bone-faint">{d.label}</dt>
                    <dd className="text-right text-bone">{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="py-16 sm:py-20 lg:py-28">
            <h2
              data-reveal
              className="font-display text-2xl font-semibold tracking-[-0.02em] sm:text-3xl"
            >
              You might also like
            </h2>
            <div
              data-reveal="stagger"
              className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-4"
            >
              {related.map((item) => (
                <ProductCard key={item.id} product={item} sizes="(min-width: 768px) 22vw, 46vw" />
              ))}
            </div>
          </section>
        )}
      </Container>

      {/* Sticky enquiry bar on phones */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.06] bg-void/85 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-display truncate text-sm font-medium">{product.name}</p>
            <p className="text-xs text-bone-faint">
              {FINISHES[finish].name} · {priceLabel(product, finish)}
            </p>
          </div>
          <WhatsAppButton href={enquiryLinks(enquiry).whatsapp} size="md" className="shrink-0">
            {soldOut ? "Ask" : "Ask us"}
          </WhatsAppButton>
        </div>
      </div>
    </div>
  );
}
