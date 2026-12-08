# CMS maintenance

## Menus and prices

The site reads menus and prices from the `Menus` and `PriceList` collections, edited by the owner on the "Menus & Prices" dashboard page (separate app project: `../menus-and-prices`). `MenuPrices` and `MenuContents` are no longer read; they are kept as a record. The notes and scripts below that mention them (`migrate-cms`, `simplify-cms`, `verify-cms`) predate this change.

Page wording and photos are still edited in [WebsiteCopy](https://manage.wix.com/dashboard/ad663de3-c86e-4019-a673-c9ffda494cd8/wix-cms/data/WebsiteCopy) and [WebsiteImages](https://manage.wix.com/dashboard/ad663de3-c86e-4019-a673-c9ffda494cd8/wix-cms/data/WebsiteImages).

## General

CMS is the source of truth. Preserve existing record keys and client edits during code changes. Connection keys and VAT settings are hidden using Wix's documented CMS field plugin (`type: CMS`, `cmsOptions.internal: true`). Each collection's display field is `title`.

- `node scripts/build-pages.mjs` generates the static pages and CMS bindings. `node v2/build.mjs` builds the separate alternate design. Keep the site's approved presentation and release target unchanged during content work.
- `scripts/cms-content.js` is copied into the site by the build and uses the shipped Wix CMS data layer.
- `node scripts/migrate-cms.mjs` is additive and preserves live edits. Do not use migration input to replace live content.
- `cms/price-policy.json` blocks standalone buffet-main/dessert prices and permits only existing price names. Adding or changing commercial prices requires the client's supplied/approved figures. Do not infer amounts from other items or from a menu's total.
- Menu records contain the whole card's headings, lists and notes. The original first section's key and item ID are retained; merged content is backed up in `before-simplification.json` and `simplification-safety-copy.json`.
- `scripts/simplify-cms.mjs` is the one-off audited simplification. It is intentionally guarded against reruns and concurrent CMS edits.
- Public content is readable by visitors; writes require admin/CMS-authorized access. Credentials stay in process memory and are never deployed or written to files.
- Browser metadata changes do not replace static social/SEO previews; rebuild/release when those need updating.
- Verification: install `linkedom` in `/private/tmp/reach-cms-check`, then run `node scripts/verify-cms.mjs`. This checks visitor reads, all page bindings, price/VAT updates, safe whole-menu editing, and unavailable-data handling. It also checks that the 18 rejected prices remain absent.
- Release code changes with the documented Wix CLI `release` command. CMS content edits do not require a release.
