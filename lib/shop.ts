import { FINISHES, formatPrice, type Finish, type Product } from "./products";

/**
 * Shop details and contact links.
 *
 * There is no backend anywhere on this site. Every "get in touch" moment ends
 * in one of three plain anchors built here: WhatsApp, email or phone. Change
 * the shop's details in one place — this object — and the whole site follows.
 */

export const SHOP = {
  name: "Cubie",

  /**
   * WhatsApp wants digits only: country code first, no "+", no spaces or
   * dashes, and no leading zero on the local part.
   *   Sri Lanka  077 123 4567  ->  94771234567
   *   UK         07700 900123  ->  447700900123
   *
   * Can be overridden with NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local.
   */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "94784373392",

  /** For tel: links. */
  phoneE164: "+94784373392",
  /** Shown as readable, selectable text — tel: often does nothing on a laptop. */
  phoneDisplay: "+94 78 437 3392",

  email: "cubiecreations3d@gmail.com",
  instagramHandle: "cubiecreations3d",
  instagramUrl: "https://www.instagram.com/cubiecreations3d/",
  /** Optional. Leave empty to hide it everywhere; fill in to show it in the footer. */
  address: "",
  /** Optional, as above. */
  hours: "",

  /**
   * Used to build absolute product links inside enquiry messages. A constant
   * rather than `window.location`, so the generated href is identical on the
   * server and the client and hydration stays quiet.
   */
  siteUrl: "https://cubie.lk",
  /** Google Analytics 4 measurement ID (analytics.google.com → Admin → Data streams). */
  gaId: "G-E2FW6KCKR4",
} as const;

/* -------------------------------------------------------------------------- */
/* Messages                                                                    */
/* -------------------------------------------------------------------------- */

export interface EnquiryContext {
  product?: Product;
  /** Price for the chosen finish, in LKR, if one is set. */
  price?: number;
  materialName?: string;
  finish?: Finish;
}

/**
 * WhatsApp renders *asterisks* as bold; a plain email body does not, so the
 * same message is built in two flavours from one place.
 */
type Flavour = "whatsapp" | "plain";

export function enquiryMessage(ctx: EnquiryContext = {}, flavour: Flavour = "whatsapp"): string {
  const bold = flavour === "whatsapp" ? (s: string) => `*${s}*` : (s: string) => s;
  const { product } = ctx;

  if (!product) {
    return `Hi ${SHOP.name}! I'd like to know more about your 3D printing.`;
  }

  const url = `${SHOP.siteUrl}/shop/${product.id}`;

  if (product.availability === "sold-out") {
    return [`Hi ${SHOP.name}! Is the ${bold(product.name)} back in stock?`, url].join("\n");
  }

  // `price` is the price for the chosen finish; without one, none is quoted.
  const what =
    ctx.finish === "hand-painted" ? `a hand-painted ${bold(product.name)}` : `the ${bold(product.name)}`;
  const lines = [
    ctx.price != null
      ? `Hi ${SHOP.name}! I'm interested in ${what} (${formatPrice(ctx.price)}).`
      : `Hi ${SHOP.name}! I'm interested in ${what}.`,
  ];
  if (ctx.materialName) lines.push(`Material: ${ctx.materialName}`);
  if (ctx.finish) lines.push(`Finish: ${FINISHES[ctx.finish].name}`);
  lines.push(url);

  return lines.join("\n");
}

/** Subject line for the email fallback. */
export function enquirySubject(ctx: EnquiryContext = {}): string {
  return ctx.product
    ? `${ctx.product.name} — enquiry`
    : `Enquiry from the ${SHOP.name} website`;
}

/* -------------------------------------------------------------------------- */
/* Links                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * `wa.me` is an ordinary web URL, so this never errors: on a phone it opens
 * the WhatsApp app, on a computer it opens WhatsApp Web or the desktop app.
 * A visitor who isn't signed in lands on WhatsApp's own login page — which is
 * exactly why nothing on this site offers WhatsApp as the *only* way through.
 */
export function whatsappHref(message: string): string {
  return `https://wa.me/${SHOP.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** encodeURIComponent turns "\n" into %0A, which mail clients expand again. */
export function mailtoHref(subject: string, body: string): string {
  return `mailto:${SHOP.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const telHref = `tel:${SHOP.phoneE164}`;

/** Everything a contact UI needs for one enquiry, built in one call. */
export function enquiryLinks(ctx: EnquiryContext = {}) {
  return {
    whatsapp: whatsappHref(enquiryMessage(ctx, "whatsapp")),
    mailto: mailtoHref(enquirySubject(ctx), enquiryMessage(ctx, "plain")),
    tel: telHref,
  };
}
