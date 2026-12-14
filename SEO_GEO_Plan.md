# SEO + GEO plan: The Reach Catering Co.

## Context
Goal: be the first caterer people (and Google, ChatGPT, Perplexity, Gemini) turn to for corporate catering, corporate events and weddings in West and Central London. No one can guarantee a ranking or an AI recommendation; the plan removes what blocks us, then builds evidence others can cite.

The site has a good base (copy and prices are in the HTML, alt text, canonicals), but checks on 8 Dec 2026 found:
- Live sitemap lists **only the homepage** (the repo's 19-URL one is not served).
- Live `robots.txt` and `llms.txt` are Wix defaults; `llms.txt` has no business facts.
- No share images; 4 content pages have no description; structured data on home only.
- No dedicated pages for office catering, conferences, corporate events, weddings or Christmas.
- No social links, no link tying us to The Reach Riverside, custom 404 not served.

## Phase 1: Fix what blocks discovery (first, about 1 day)
Main file: `scripts/build-pages.mjs` (`page()` template, sitemap writer). Never edit `deploy/*.html` by hand.
1. Sitemap: find how Wix headless builds it (likely `deploy/_wix/pages.json`, which lists only `/`). Confirm the format with the `wix-docs` skill before changing it, then generate that file from `PAGES`. Same check for custom `robots.txt`, `llms.txt`, 404 and real 301 redirects (`.agents/skills/wix-manage/references/seo/`, `sites/upload-static-site.md`).
2. Meta descriptions for `faq`, `allergens`, `resources`, `choosing-a-caterer`; fix lower-case "vat" on canapés.
3. `og:image`, `og:description`, Twitter card in `page()`, using photos from `scripts/photo-map.mjs`.
4. Real `lastmod`, link `/` instead of `index.html`, noindex the 404.
5. Christmas banner (`XMAS`, `XMAS_ORDER`): final order date is 17 December. Swap to post-deadline copy then.

## Phase 2: Make the business machine-readable
- JSON-LD from `page()`: extend `CateringBusiness` (image, logo, email, enquiry hours, priceRange, sameAs, link to The Reach Riverside); add `Service` per offer, `BreadcrumbList`, `Menu` on food pages, `FAQPage` from the existing FAQ array. Expect clearer understanding, not star ratings or FAQ drop-downs in Google.
- No review markup (self-published testimonials earn no stars, and their source needs confirming).
- `llms.txt` with who, where, services, guest numbers, starting prices, notice periods, contact, generated from the same constants. A cheap extra; its effect is unproven.

## Phase 3: Pages that match what people search and ask
| Page | Searches it answers |
|---|---|
| Office catering (replaces the redirect stub) | office lunch catering Hammersmith, working lunch delivery West London |
| Conference catering (replaces the stub) | conference / training day catering London |
| Corporate events | product launch, networking, summer and Christmas party catering |
| Weddings | wedding caterer West London, Mediterranean sharing feast wedding |
| Areas we serve (one strong page) | Fulham, Chiswick, Kensington, Chelsea, Shepherd's Bush |

Each page: a direct answer in the first two sentences (what, where, from what price, how many guests, how much notice), real photos, a short Q&A, the enquiry form, and links to menus. Reuse `START`, `GUESTS`, `NOTICE`, `DELIVERY`, `FORMATS` and `proposal()`. Add contextual internal links. No near-duplicate page per neighbourhood, and no invented clients or events. Check `scripts/prepare-cms.py` handles the new pages.

## Phase 4: Off-site (the biggest lever for local and AI recommendations)
Zaira / owner actions; I draft the text.
1. Google Business Profile (category Caterer, service areas, photos, weekly post). Check Google's rules first on running it beside the restaurant's profile.
2. Bing Places and Bing Webmaster Tools (feeds several AI assistants), Apple Business Connect.
3. Reviews: ask after every event with a direct link; reply to all. Target 20 genuine reviews in 6 months.
4. Same name, address and phone everywhere. Fix the leaflet's two email addresses.
5. Directories and supplier lists: catering marketplaces, wedding directories, West London venue lists, Hammersmith & Fulham business networks and local press.
6. Link both ways with thereachriverside.com; set up LinkedIn and Instagram.

## Phase 5: Monthly content and measurement
- A journal built as static pages by the build script; one piece a month: event stories and buying guides ("What does office catering cost in London?"). Draft ideas are in section 9 of `The_Reach_Catering_Co_Website_Copy_Draft_1.md`.
- Baseline now: Search Console (DNS verification records exist; find who has access), submit sitemap, enquiry-source question or tracking.
- Monthly: Search Console queries, enquiries, reviews, and the same 15 questions put to ChatGPT, Perplexity, Gemini and Google ("best corporate caterer in Hammersmith") with who gets named.

## Needed from you or the owner
- Google Business Profile and Search Console access.
- Real event and wedding photos, nameable clients, venues worked with.
- Source of the three testimonials.
- Anything verifiable to publish: hygiene rating, insurance, founder and chef names (currently withheld on purpose).

## Order
Week 1: Phases 1 and 2, baseline, Business Profile. Weeks 2-4: Phase 3 pages. Ongoing: Phases 4 and 5. Review at 90 days.

## Verification
- `node scripts/build-pages.mjs`, then `scripts/verify-cms.mjs`; check pages locally with `scripts/serve-site.mjs`.
- Release with the Wix CLI (after your go-ahead), then on the **live** domain: fetch `sitemap.xml`, `llms.txt`, `robots.txt` and each new page; validate JSON-LD in Google Rich Results Test and Schema.org validator; run Lighthouse SEO; request indexing in Search Console.

## Status (8 December 2026)
Plan approved, then paused before implementation at Zaira's request. No site files have been changed and nothing has been released.

## Notes for whoever picks this up
- **Sitemap:** Wix builds it from `deploy/_wix/pages.json`, which lists only `/`. Add the other pages there in the same shape and check the live `sitemap.xml` after release.
- **llms.txt and robots.txt:** edited in the Wix dashboard (SEO & GEO > Tools and settings), not by uploading files. So generate the `llms.txt` text and paste it in. This replaces the Phase 1/2 idea of shipping it as a file.
- **Prices:** the owner edits them in the dashboard. Keep prices out of structured data (this drops the priced `Menu` markup from Phase 2). Live prices matched the code on 8 December.
- **New pages:** the CMS script skips text it has no record for, so new copy is safe. `scripts/prepare-cms.py` stops the build on a price it cannot match to an approved name, so use the existing price tables and names.
- **Existing titles and descriptions:** the CMS holds its own copies, which overwrite the built ones in the browser. Update both when changing them.
- **Christmas copy** is date-sensitive and applies even if the rest stays paused: the 17 December final order date.
