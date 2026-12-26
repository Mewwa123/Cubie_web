# Cubie

A catalogue site for a 3D printing shop. Visitors browse the shop's prints as real 3D models they
can drag around, then message the shop on WhatsApp to ask about anything. There's no backend, no
cart and no payment gateway: every enquiry turns into a conversation.

```bash
npm install
npm run dev      # http://localhost:3000
```

Requires Node 20.9 or newer (Next.js 16).

## Contact details

Every contact link on the site comes from one file, [`lib/shop.ts`](lib/shop.ts):

```ts
export const SHOP = {
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "94767991148",
  phoneE164: "+94767991148",
  phoneDisplay: "+94 76 799 1148",
  email: "cubiecreations3d@gmail.com",
  address: "", // optional — shown in the footer once filled in
  hours: "",   // optional
  siteUrl: "https://mewwa123.github.io/Cubie_web",
};
```

**`whatsappNumber`** takes digits only: country code first,
then the local number without its leading zero, with no `+`, spaces or dashes. For example,
`077 123 4567` in Sri Lanka becomes `94771234567`.

You can edit it directly in that file, or set it in `.env.local`:

```
NEXT_PUBLIC_WHATSAPP_NUMBER=94771234567
```

Also update the phone and email, and optionally the address and opening hours (left empty, they stay hidden), plus `siteUrl`. `siteUrl` is used to put the product
link into enquiry messages.

---

## Site structure

| Route | What's on it |
| --- | --- |
| `/` | Hero with the 3D Cubie printing itself layer by layer → featured products → materials the shop prints in → how the prints are made (3D timeline) → workshop → "Questions?" WhatsApp band |
| `/shop` | Full catalogue with category filters and sorting. Every card is a live 3D model with an availability label. |
| `/shop/[productId]` | Large 3D viewer, price, specs, availability, a **Finish** choice (3D printed or hand-painted), and material options that change the model live. Main action: **Ask about this on WhatsApp**. |
| `/about` | The shop's story, a 3D printer mid-job, the machines, the team, and visiting details |

## How enquiries work

The site uses plain links. There's no SDK, no script and no server.

- **WhatsApp** goes to `https://wa.me/<number>?text=<message>`. On a phone this opens the WhatsApp
  app. On a computer it opens WhatsApp Web or the desktop app, with the message already typed.
- **Email** is a `mailto:` link with the subject and body pre-filled.
- **Phone** is a `tel:` link. The number is also shown as plain text, because on most laptops a
  `tel:` link does nothing.

On a product page, the message includes whatever the visitor has selected:

```
Hi Cubie! I'm interested in the *Strata Vase* ($44).
Material: Glossy PETG
Finish: 3D printed
https://cubie.print/shop/strata-vase
```

For sold-out items, the message asks instead: *"Is the Icosa Desk Die back in stock?"*

### Visitors without WhatsApp

A `wa.me` link always loads, but a desktop visitor who isn't signed in to WhatsApp Web lands on a
QR-code login screen. Someone with no WhatsApp account has no way to continue from there. So the
WhatsApp button never appears alone where it matters. Directly under it is a short line:

> No WhatsApp? **Email us** or call **+94 76 799 1148**

The email link carries the same product, material and finish details.
[`components/ui/EnquiryActions.tsx`](components/ui/EnquiryActions.tsx) builds this block, and
every "get in touch" button on the site uses it.

The message wording lives in `enquiryMessage()` in `lib/shop.ts`. Edit it there and the whole site
picks up the change.

---

## Editing the catalogue

### Admin page (no code needed)

Products can be added and edited from **`/admin`** on the live site
(https://mewwa123.github.io/Cubie_web/admin/), using [Sveltia CMS](https://github.com/sveltia/sveltia-cms).
There's no backend: saving commits the change to this GitHub repo, and the deploy workflow
rebuilds the site, so it's live about **1–2 minutes** later.

**One-time sign-in setup**

1. On GitHub: profile picture → **Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token**.
2. Name it e.g. "Cubie admin", choose an expiry, and under **Repository access** pick
   **Only select repositories → Mewwa123/Cubie_web**.
3. Under **Permissions → Repository permissions**, set **Contents** to **Read and write**.
4. Generate it, copy the token, open `/admin`, choose **Sign In Using Access Token** and paste it.
   The browser remembers it. Treat the token like a password; if it leaks, delete it on GitHub.

Anyone else who should edit products needs write access to the repo and their own token.

**Adding a product:** Products → **New product**, fill in the form, add photos (upright phone
photos are fine: they're converted to WebP and scaled down before upload), then **Save**.
The smaller copies and blur previews are made automatically during the build.

If a save leaves a product broken (for example no name, or a URL name with spaces), the build
stops and the live site keeps the previous version. The error shows in the repo's **Actions** tab.

**Updating Sveltia:** the admin page loads one locked, checked version of Sveltia CMS
(`public/admin/index.html`). To move to a newer one, change the version in the script URL and
replace the `integrity` fingerprint with the new file's, e.g.
`curl -sL https://unpkg.com/@sveltia/cms@X.Y.Z/dist/sveltia-cms.js | openssl dgst -sha384 -binary | openssl base64 -A`
(prefix the result with `sha384-`). A wrong fingerprint stops the admin page from loading, by design.

### The product files

Each product is one JSON file in [`content/products/`](content/products), and can also be
edited by hand:

```json
{
  "id": "roronoa-zoro",
  "name": "Roronoa Zoro",
  "series": "One Piece",
  "tagline": "Three swords, mid-swing",
  "description": "…",
  "category": "anime",
  "availability": "made-to-order",
  "height": "about 18 cm",
  "pricePrinted": 4500,
  "pricePainted": 9500,
  "handPaintedPhotos": ["/photos/green-haired-swordsman-1.webp"],
  "printedPhotos": [],
  "featured": true,
  "order": 30
}
```

- `id` is the page URL (`/shop/roronoa-zoro/`); `order` sets the position in the shop (lower first).
- Prices are optional, in LKR; without one the site says "Price on request".
- `category`: `anime`, `gaming`, `fantasy` or `accessory`. Optional: `image` (shop card
  photo), `details` (`[{ "label": "Base", "value": "Rock diorama" }]`).
- [`scripts/build-products.mjs`](scripts/build-products.mjs) (`npm run products`) checks the
  files and writes `lib/products.data.json`, which the site reads. It runs before every
  `npm run dev` and build, so don't edit that file directly. Types and helpers stay in
  [`lib/products.ts`](lib/products.ts).
- A product only needs one photo. If someone picks a finish you haven't photographed, the page
  shows the other photo with a note saying what it shows.
- Figures are named after their characters. Because they are unofficial fan pieces, the footer
  and every product page carry a short "fan-made, not affiliated" note — keep it.

| `availability` | Label shown | Enquiry button |
| --- | --- | --- |
| `"in-stock"` | In stock | Ask about this on WhatsApp |
| `"made-to-order"` | Made to order | Ask about this on WhatsApp |
| `"sold-out"` | Sold out | Ask when it's back |

### Optional: a live 3D view

A product can also have a `model` (a `.glb` file in `public/models/`, e.g. converted from the
STL you print from). When it does, the product page adds a **View in 3D** tab. See
[`public/models/README.md`](public/models/README.md).

### Photos

The workshop and team photos are placeholder tiles for now. Put images in `public/photos/` and
pass `src="/photos/your-file.jpg"` to [`PhotoTile`](components/ui/PhotoTile.tsx).

---

## Stack

- **Next.js 16** (App Router, Turbopack) + **TypeScript**. Every page is prerendered at build time.
- **Tailwind CSS v4.** There's no `tailwind.config.ts`; the brand colours and fonts are set in the
  `@theme` block at the top of [`app/globals.css`](app/globals.css).
- **@react-three/fiber** + **@react-three/drei** for the 3D scenes
- **Framer Motion** for UI animation
- npm only

## How the 3D stays fast

Live 3D runs in only three places: the home hero, the product page viewer and
the printer scene on About. Everywhere else uses images.

- **Product grids show images, not 3D.** Each product's grid image is a render
  of its 3D model (see below), so the shop page loads no 3D code at all.
- **Product pages show the image first.** The product image is in the page's
  HTML, so the page looks finished immediately; the live model fades in over
  it once it has loaded.
- **Quality is fully automatic.** Each device starts at a level guessed from
  its hardware, then every 3D scene watches its own frame rate and steps
  quality up or down while it runs. A device that can't keep up even at the
  lowest level gets still images instead. There are no settings to touch. To
  see what a device settled on, inspect the page: `<html data-quality="…">`.
- **Links prefetch on intent.** Pages start loading when a visitor hovers,
  touches or tabs to a link, not merely because the link is on screen, so
  browsing the shop never downloads the 3D engine in the background.
- Scenes load only when scrolled near, pause when off screen, and are only
  ever imported through `components/three/dynamic.tsx`.

## Product images

Grid images live in `public/products/` and are rendered from the 3D models:

```bash
npm run dev            # in one terminal
npm run thumbnails     # in another (or: npm run thumbnails -- strata-vase)
```

Each product's `image` field in `lib/products.ts` points at its file. A real
photo works just as well: drop it in `public/products/` and point `image` at it.
The script uses your installed Chrome; set `CHROME_PATH` if it isn't found.

## Project layout

```
app/
├─ layout.tsx               # fonts, navbar, footer
├─ page.tsx                 # home
├─ shop/page.tsx
├─ shop/[productId]/page.tsx
└─ about/page.tsx
components/
├─ three/                   # 3D scenes: hero, product viewer, workshop
├─ ui/                      # buttons, EnquiryActions, swatches, cards, availability pill
├─ layout/                  # navbar, footer, container, logo
└─ sections/                # page sections
lib/
├─ shop.ts                  # ← shop details and contact links
├─ products.ts              # catalogue types and helpers
├─ products.data.json       # generated from content/products/ — don't edit
├─ materials.ts             # filaments (and the 3D models' default colour)
└─ quality.tsx              # 3D quality levels
public/models/              # drop .glb files here
public/admin/               # the /admin page (Sveltia CMS) and its config.yml
content/products/           # ← the catalogue, one JSON file per product
```

## Scripts

```bash
npm run dev      # development server (prepares products and photos first)
npm run build    # static build into out/ (same preparation first)
npm run lint     # eslint
npm run content  # products + photos only: build-products, then photo-variants
```

## Hosting (GitHub Pages)

The site is fully static (`output: "export"` in `next.config.ts`), so `npm run build`
writes plain HTML/CSS/JS to `out/` that any static host can serve.

It deploys to GitHub Pages automatically: every push to `main` runs
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the site and
publishes it to `https://<user>.github.io/<repo>/`.

- **One-time setup:** repo **Settings → Pages → Source: GitHub Actions**.
- **Sub-path:** Pages serves a project site under `/<repo>`, so the workflow sets
  `NEXT_PUBLIC_BASE_PATH`. Images go through [`lib/image-loader.ts`](lib/image-loader.ts),
  which adds it; any asset loaded by plain URL (like `LOGO_TEXTURE` in `lib/brand.ts`) must
  add it too.
- **Custom domain:** if you point a domain at it, the site is served from `/`, so remove
  the `NEXT_PUBLIC_BASE_PATH` line from the workflow.
