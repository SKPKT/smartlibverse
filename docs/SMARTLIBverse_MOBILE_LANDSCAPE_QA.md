# Mobile landscape gameplay — QA and review

Test date: 30 November 2026 (Asia/Kuala_Lumpur). Baseline: `28b7772dfb908c7aa14d4bbe8c9ef8a48511de92`, after PR #14. Branch: `feature/mobile-landscape-fullscreen`. Only the independent `SKPKT/smartlibverse` worktree is changed.

## Problem and resulting behavior

At 844×390 the baseline foyer controls started at y=537 and the learning-world joystick at y=965. The player had to scroll away from the world. A shared opt-in presentation controller now reuses the existing controls as overlays in phone landscape, with a portrait entry button and an ordinary scrolling portrait fallback. Desktop and tablet keep their normal layout.

`Main Skrin Penuh` requests native fullscreen, then attempts a landscape orientation lock. Neither API is assumed to succeed. Portrait mode displays the live instruction **Sila putar telefon secara melintang.** The exit button leaves native fullscreen or the CSS fallback; after native fullscreen is closed in landscape, the responsive controls remain visible until the phone is returned to portrait. No orientation is forcibly claimed on unsupported browsers.

The fixed gameplay surface uses `100dvh`, the visual viewport height, and safe-area insets. Map, missions, fullscreen and Menu are at the top; joystick and Interaksi/Lari remain at the bottom. Menu retains avatar selection, inventory, collection, profile, achievements/certificate, minimap and assisted navigation where applicable. Controls are original DOM nodes, not clones, so handlers and IDs remain intact.

Canvas buffer proportions follow the CSS viewport. The learning-world camera uses a uniform cover scale and a central comfort band for the player; it follows vertically rather than stretching the authored art. Input mapping uses the current canvas rectangle and camera transform. Authored collision geometry and pathfinding are unchanged. Held input and pointer capture are cleared on resize, blur, visibility changes and modal/menu transitions.

## Validation

All tests run in fresh Chromium contexts with synthetic demo progress. No pupil browser or school service is used.

| Check | Result and evidence |
|---|---|
| `npm test` | PASS: 42/42, including phone detection, asynchronous API outcomes, inverse coordinate mapping, existing physics/rewards, protected art and KOMPOS baseline hashes |
| `npm run build` | PASS: static build, secret scan, all 20 HD-2D manifest assets, ROKET, KOMPOS and the existing 29-page shared collection verified |
| Existing game acceptance | PASS: 1366×768, 820×980, 390×844, plus KOMPOS at 360px; original stories, quizzes, no duplicate rewards, locked/unlocked Secret Zone, avatar persistence and certificate |
| Existing shared-reader acceptance | PASS: 145 page views and 150 activity situations at 360, 390, 430, 768 and 1280px; fit/zoom/swipe, navigation, optional activities and saved progress; zero required asset or runtime errors |
| New landscape acceptance | PASS: 21 result groups, both foyer and learning worlds; zero page errors or local asset HTTP errors |
| Full browser chain | Final result recorded in the pull request's Actions check and downloadable browser artifact |

Reproduce with Node.js 22+ and Chromium installed:

```sh
npm ci
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The new suite is `tools/mobile-landscape-acceptance.mjs`, now included in `test:browser` and the existing PR workflow. It can also run alone after building. It serves the actual `dist` output under `/smartlibverse/` rather than testing domain-root URLs.

### New automated browser checks

- Phone portrait 390×844: visible fullscreen entry, functional portrait fallback, requested portrait fullscreen/fallback, exit and restored original controls.
- Landscape 844×390, 568×320, 740×280, 667×375 and 932×430: no horizontal/vertical page scroll; joystick, Interaksi, Lari and toolbar fit the viewport and have targets at least 44×44 CSS pixels.
- Simulated safe-area margins (left 34, right 28, top 12, bottom 20px): controls stay inside the reserved bounds.
- Actual Chromium touch events move the avatar; release, cancellation and resize while a finger is held stop movement without a stuck pointer. Keyboard and the foyer D-pad remain available.
- Static rotations preserve exact authored player coordinates. Canvas scale stays uniform, and a real tap reaches the intended free-floor point after resizing through the unchanged collision/pathfinding engine.
- All six educational zones open their original interaction content; running toggles correctly. LIBRA's original hotspot remains accessible. Map, missions, profile/avatar, assisted navigation and certificate work through the reused controls.
- Seeded XP/rewards, avatar, read/quiz/nature history and unknown v1 extension fields survive movement, menus, rotation, fullscreen exit and reload. Both existing storage keys are preserved; no migration is introduced.
- Unsupported, rejected and successful fullscreen/orientation APIs are tested separately with explicit mocks on both game pages. Browser-initiated fullscreen exit is also exercised. A separate **native headless Chromium** attempt returned `granted` for both APIs; that does not establish support on a physical phone.
- Desktop 1366×768, touch tablet 820×980 and 1024×768 retain the normal presentation rather than entering phone mode.

Machine evidence: `test-results/mobile-landscape/results.json`, `test-results/acceptance.json` and the existing reader reports. CI uploads `test-results/` using the existing browser acceptance artifact step.

## Screenshots

These are browser-rendered screenshots from synthetic demo state. Portrait images include the normal fallback page; landscape images show the fixed viewport without scrolling.

| Foyer portrait 390px | Foyer landscape 844×390 |
|---|---|
| ![Portrait entry and fallback](qa-mobile-landscape/foyer-portrait-390.jpg) | ![Landscape foyer controls](qa-mobile-landscape/foyer-landscape-844.jpg) |

| Learning world portrait 390px | Learning world landscape 844×390 |
|---|---|
| ![Portrait learning world](qa-mobile-landscape/world-portrait-390.jpg) | ![Landscape learning world controls](qa-mobile-landscape/world-landscape-844.jpg) |

## Scope and limits

Approved backgrounds, avatars, reception layers, content, state/reward rules, collision geometry and all book sources remain byte-for-byte unchanged against the baseline. No SMARTLIB login, Gateway, authentication, backend, Apps Script, Sheets, database or separate repository was modified. A Gateway change is not needed.

Physical Android/iPhone/iPad testing and Safari/Edge hardware testing were unavailable. Touch input, rotations, short viewports and safe areas here are browser automation, not physical-device certification. Fullscreen/orientation remain browser- and permission-dependent; the fallback intentionally supports manual rotation. API behavior follows the [Fullscreen API](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen) and [Screen Orientation API](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock).

This branch is for review. Do not merge or publish until the PR checks pass and the implementation is reviewed. Production remains unchanged by opening this PR. Rollback after an approved merge would be a normal Git revert; no progress schema or asset rollback is needed.
