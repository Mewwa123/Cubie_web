import BLUR from "./photo-blur.json";

/**
 * Props for next/image that show a tiny blurred copy of a photo instantly,
 * while the real one loads. The previews come from `npm run photos`; photos
 * without one simply load without it.
 */
export function blurProps(src: string | undefined) {
  const data = src ? (BLUR as Record<string, string>)[src] : undefined;
  return data ? ({ placeholder: "blur", blurDataURL: data } as const) : {};
}
