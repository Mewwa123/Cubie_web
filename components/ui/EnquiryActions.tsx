import { SHOP, enquiryLinks, type EnquiryContext } from "@/lib/shop";

/**
 * The one way to start a conversation with the shop.
 *
 * WhatsApp is the primary action everywhere, but it is never the *only* way
 * through. `wa.me` always loads — it's an ordinary web URL — yet a desktop
 * visitor who isn't signed into WhatsApp Web lands on a QR-code login page,
 * and someone without WhatsApp at all has nowhere to go. So a quiet email and
 * phone line sits underneath, carrying the same pre-filled details.
 *
 * Pass `showFallback={false}` where the fallback would be noise — the navbar,
 * the hero — because the footer carries the full contact block anyway.
 */

type Size = "sm" | "md" | "lg";

export function EnquiryActions({
  context,
  label,
  size = "lg",
  showFallback = true,
  align = "start",
  className = "",
}: {
  context?: EnquiryContext;
  label?: string;
  size?: Size;
  showFallback?: boolean;
  align?: "start" | "center";
  className?: string;
}) {
  const links = enquiryLinks(context);
  const soldOut = context?.product?.availability === "sold-out";
  const text = label ?? (soldOut ? "Ask when it's back" : "Ask about this on WhatsApp");

  return (
    <div
      className={`flex flex-col gap-3 ${
        align === "center" ? "items-center text-center" : "items-stretch sm:items-start"
      } ${className}`}
    >
      <WhatsAppButton href={links.whatsapp} size={size}>
        {text}
      </WhatsAppButton>

      {showFallback && (
        <p className="text-sm text-bone-faint">
          No WhatsApp?{" "}
          {/* No target="_blank": handing a brand-new tab straight to a mail
              client or dialler leaves an empty tab behind. */}
          <a href={links.mailto} className="inline-block py-1.5 whitespace-nowrap text-bone-dim underline decoration-steel underline-offset-4 transition-colors hover:text-bone hover:decoration-bone-dim">
            Email us
          </a>{" "}
          or call{" "}
          {/* Readable text as well as a link — tel: often does nothing on a
              laptop, and then the number has to be dialled by hand. */}
          <a href={links.tel} className="inline-block py-1.5 whitespace-nowrap text-bone-dim underline decoration-steel underline-offset-4 transition-colors hover:text-bone hover:decoration-bone-dim">
            {SHOP.phoneDisplay}
          </a>
        </p>
      )}
    </div>
  );
}

const SIZES: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[15px]",
};

/**
 * WhatsApp-green pill. Deliberately not the brand orange: people recognise
 * this colour and the glyph instantly, and that recognition is the point.
 */
export function WhatsAppButton({
  href,
  children,
  size = "md",
  variant = "solid",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  size?: Size;
  variant?: "solid" | "subtle";
  className?: string;
}) {
  const look =
    variant === "solid"
      ? "bg-whatsapp text-[#052e16] hover:bg-whatsapp-hot"
      : "bg-whatsapp/10 text-whatsapp hover:bg-whatsapp/20";

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-colors duration-200 ${look} ${SIZES[size]} ${className}`}
    >
      <WhatsAppGlyph />
      {children}
    </a>
  );
}

/** Inline SVG — no icon package, no network request. */
export function WhatsAppGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-[1.15em] w-[1.15em] shrink-0 ${className}`} fill="currentColor" aria-hidden>
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 5.82 2.42 8.17 8.17 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.24-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07s.89 2.4 1.01 2.56c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.17-.48-.29Z" />
    </svg>
  );
}
