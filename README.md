# Bayview Lodge Resort website

A redesign of [bayviewlodge.ca](https://www.bayviewlodge.ca/) for Bayview Lodge Resort on White Lake, Ontario.
It is a static multi-page site built with Astro. It runs on Cloudflare Workers, where a small Worker handles the booking inquiry form.

## Stack

| Piece | Choice | Why |
| --- | --- | --- |
| Framework | [Astro](https://astro.build) 7, static output | Multi-page HTML with no client framework. Responsive WebP images are generated at build time. |
| Hosting | Cloudflare Workers + static assets | Pages are served from Cloudflare's edge. Only `/api/*` runs code. |
| Forms | `worker/index.ts` + [Resend](https://resend.com) | Inquiries arrive as email, with the guest set as reply-to. |
| Fonts | Newsreader + Public Sans (self-hosted via Fontsource) | No third-party font requests. |
| Source | GitHub | Cloudflare Workers Builds deploys on every push to `main`. |

## Project layout

```
src/
  data/site.ts         All facts, rates, units, hours: edit prices here each season
  pages/               One file per page (index, cottages, chalets, camping, rates, ...)
  components/          Header, Footer, Photo, UnitGrid, InquiryForm, Lightbox, ...
  layouts/Base.astro   <head>, SEO and Open Graph tags, page shell
  styles/global.css    Design tokens and base styles
  assets/photos/       Resort photos (filled by `npm run fetch-images`)
worker/index.ts        Cloudflare Worker: /api/inquiry, everything else → static assets
public/_redirects      301s from the old Wix URLs, so bookmarks and search rankings carry over
public/_headers        Security headers and long-term caching for hashed assets
wrangler.jsonc         Worker + assets configuration
```

## Getting started

Requires Node 22 or newer. Ubuntu's packaged Node (18) is too old, so use [nvm](https://github.com/nvm-sh/nvm) instead:

```bash
nvm install            # reads .nvmrc (Node 24)
nvm use
npm install
npm run fetch-images   # only needed to re-download; the photos are committed
npm run dev            # http://localhost:4321
```

Until `fetch-images` has run, every photo slot shows a neutral placeholder and the site still builds.
To swap a photo, replace the file in `src/assets/photos/` and keep the same name, or point the page at a different key.

`npm run preview` builds the site and runs it on the real Workers runtime (`wrangler dev`), including the form endpoint.

## Deploying to Cloudflare

**Recommended: deploy from GitHub.**
1. Push this repo to GitHub.
2. In the Cloudflare dashboard, go to **Workers & Pages → Create → Import a repository** and pick this repo.
3. Set the build command to `npm run build` and the deploy command to `npx wrangler deploy`.
4. Every push to `main` now deploys. Pull requests get preview URLs.

**Manual deploy:** run `npx wrangler login` once, then `npm run deploy`.

The site first goes live at `bayviewlodge.<account>.workers.dev`, which is the URL to show the owner.
To switch the real domain over later, add `www.bayviewlodge.ca` under **Worker → Settings → Domains & Routes**.

## Inquiry form

Without configuration, the form validates input, and on submit opens the visitor's email app with the inquiry already filled in.
To deliver inquiries directly:

1. Create a Resend account and verify the sending domain (e.g. `bayviewlodge.ca`).
2. `npx wrangler secret put RESEND_API_KEY`
3. Adjust `INQUIRY_TO` / `INQUIRY_FROM` in `wrangler.jsonc` if needed.

The form also works without JavaScript: the Worker redirects to `/thank-you` or back to the form with a message.
A honeypot field filters basic spam.

## Updating content

Prices, dates, units, hours and contact details all live in `src/data/site.ts`.
Change `rateYear` and the rate tables each season, then push.

## Content to confirm with the owner

These facts conflicted on the old site or need a current answer:

- **Trailer types:** one page says "trailers with washrooms only, no tents or tent trailers". Another says "no tents, RVs and pop-ups only". The new site says "hard-sided RVs and trailers with their own washroom; no tents, tent trailers or pop-ups".
- **Store and coffee shop hours after September 7:** the old table had an empty "Sept 7 to 15" column, so only two periods are shown.
- **Chalets A and B** are marked "Not available in 2026". C and D are shown as bookable.
- **Chalet A beds:** the old site lists 1 queen, 1 double and 2 single beds for a 2-bedroom chalet that sleeps 4.
- **Distance from Ottawa:** the old site said both "40 miles" and "about 60 km". The new copy uses "about 60 km" and "forty minutes from Kanata".
- **Trailers for sale:** the old site had six individual listings. The new site has a short section that points to the front desk.
- **Coffee shop seating:** the old pages said 20 and 24 seats.
- **Photos:** most photos are from the old site and several are low resolution (461 px wide), including the Cottage 1 and Chalet A exteriors. New summer photos would lift the site the most, especially a ground-level hero shot of the waterfront. Unit photo descriptions live in `src/data/photos.ts`.
