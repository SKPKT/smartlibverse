# Cerita Bergambar BIM

Location: Portal Cerita → Virtual Library → existing Cerita hotspot → Cerita Bergambar.
Urbanist throughout; catalogue matches existing Sains dan Alam, 2/3/4 columns; picture-book layout uses 230px BIM left sidebar on laptop, 176px on tablet and horizontally scrollable BIM cards ABOVE the story on phones. All artwork uses object-fit: contain.

## Approved artwork included — original resolution retained
All 23 approved WebP files are committed: 17 BIM illustrations at 1200×960, plus the cover and five story scenes at approximately 592×430. The teacher chose to retain this resolution on 23 December 2026. No artwork was regenerated, upscaled or cropped. ASSET_SHA256SUMS.txt records the exact supplied bytes (paths are relative to the repository root).
Urbanist weights 400–800 and their OFL licence are bundled locally so this reader does not depend on Google Fonts connectivity.

The teacher approved setting Benih Ajaib Aiman to `status: "published"` on 23 December 2026. With `assetsReady: true`, it will appear in the public catalogue after this branch is merged and deployed. Future books must start as drafts until their own content and artwork are approved.
Local preview: run `npm run build`, then `node tools/serve-test.mjs`, and open http://127.0.0.1:4192/smartlibverse/library/flipbooks/cerita-bergambar/index.html . Add `?review=1` on localhost to review future draft books; their review links preserve that mode when returning to the catalogue.

## Validation
`npm test` validates the original 23 image hashes, story and publication gate. `npm run test:bim` exercises all five pages, all 19 sign placements, image decoding/containment, locally loaded Urbanist, modal focus, responsive layout, reveal-answer/skip/retry, book-specific progress, storage fallback and a synthetic second book at six viewport sizes. The existing `npm run test:browser` regression suite also follows the new Cerita catalogue and still reads the three legacy stories through Galeri Cerita.

## Extensible new books
To add Sara dan Kucing Oren or later books, copy books/benih-ajaib-aiman.json to books/<new-slug>.json and edit metadata, story pages, BIM words and quiz; upload approved matching assets; append ONE record to registry.json with initial draft status. Do not duplicate HTML, JS or CSS. Mixed BIM/non-BIM entries are supported. Toggle showCategoryFilters true later when required to display "Semua Cerita" and "Cerita BIM"; keep false in phase 1.
Each book stores reading progress separately under smartlibverse_bim_books_v1. This is NOT official NILAM/AiNS.

## Regression
Existing five Sains dan Alam books are NOT altered. Only Virtual Library Cerita hotspot destination changes in js/main.mjs. Main SMARTLIB login and Plaza gameplay remain untouched.
Release checks: test 360×800,390×844,768×1024,820×1180,1366×768,1440×900 and landscape; inspect screen-reader, zoom, modal image, page progress, quiz skip/retry/show answer, and return to Plaza.
No merge or production deployment without educator approval.
