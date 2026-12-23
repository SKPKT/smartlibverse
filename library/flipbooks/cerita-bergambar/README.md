# Cerita Bergambar BIM — GitHub Draft PR

Location: Portal Cerita → Virtual Library → existing Cerita hotspot → Cerita Bergambar.
Urbanist throughout; catalogue matches existing Sains dan Alam, 2/3/4 columns; picture-book layout uses 230px BIM left sidebar on laptop, 176px on tablet and horizontally scrollable BIM cards ABOVE the story on phones. All artwork uses object-fit: contain.

## Approved artwork handoff still required
**IMPORTANT**: This commit contains the approved story text, JSON, reader, quiz and responsive CSS, but the 23 approved WebP binary files are NOT in this GitHub branch yet. Do not publish a broken book.
Copy 17 approved 1200×960 BIM WebP assets from the earlier ZIP web/assets/bim into assets/bim/ here; copy book cover and five illustrated pages from ZIP web/assets/benih-ajaib-aiman into assets/benih-ajaib-aiman/ here.
Never redraw hand signs or crop hands/arrows/dotted motion. Verify against SHA256SUMS in SMARTLIBverse_BIM_Benih_Ajaib_Aiman_Responsive_A_v1_1.zip.

Only after all image files are committed, browser-tested and explicitly accepted by the teacher: change registry.json book status from draft to published and assetsReady from false to true. The reader permits a local-only preview at http://localhost/.../index.html?review=1.
Draft and incomplete books remain hidden from pupils.

## Extensible new books
To add Sara dan Kucing Oren or later books, copy books/benih-ajaib-aiman.json to books/<new-slug>.json and edit metadata, story pages, BIM words and quiz; upload approved matching assets; append ONE record to registry.json with initial draft status. Do not duplicate HTML, JS or CSS. Mixed BIM/non-BIM entries are supported. Toggle showCategoryFilters true later when required to display "Semua Cerita" and "Cerita BIM"; keep false in phase 1.
Each book stores reading progress separately under smartlibverse_bim_books_v1. This is NOT official NILAM/AiNS.

## Regression
Existing five Sains dan Alam books are NOT altered. Only Virtual Library Cerita hotspot destination changes in js/main.mjs. Main SMARTLIB login and Plaza gameplay remain untouched.
Before approving this Draft PR: test 360×800,390×844,768×1024,820×1180,1366×768,1440×900 and landscape; inspect screen-reader, zoom, modal image, page progress, quiz skip/retry/show answer, and return to Plaza.
No merge or production deployment without educator approval.
