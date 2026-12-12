/**
 * Brand asset paths shared between the 3D hero and the page around it.
 *
 * Kept in this tiny module (rather than exported from LogoHero.tsx) so that
 * importing a path never pulls three.js into the page's main bundle.
 */

/** The logo mark texture the hero intro is built from. */
export const LOGO_TEXTURE = "/brand/cubie-mark-1024.webp";
