
- Home is a single-page state machine (boot → cockpit → orbit map → travel → planet) in src/features/exploration/ExplorationController.tsx; why: brief requires one continuous world with no page reloads.
- Layout follows the user's structure: app/ (route files), features/ (discovery, orbit, exploration), components/ (space, cockpit, navigation, planets shell, ui), features/planets/<id>/ (one folder per planet); app/ is routes only, lab project page at app/lab/[slug], data/ (one file per topic), hooks/, lib/; why: user-specified architecture.
- Routes /, /cockpit, /orbit, /map, /planets/:id each have an app/ page file that renders the one journey, which syncs its stage to the URL (push) and travels on Back/Forward; why: shareable/indexable planet links without breaking the continuous journey.
- End-to-end tests live in e2e/ (Playwright, `bun run test:e2e`, dev server on :8080); vitest stays in src/; why: keyboard/touch/controller flows need a real browser.
- No on-screen touch pad; why: user removed it — phones navigate by swipe and tap.
