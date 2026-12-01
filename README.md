# KairOS Astrology Engine
**The Art of the Opportune Moment**

Foundation preview 0.1 — NOT production-ready. Experimental astrology, not a scientifically validated prediction system.

## Run locally
Open the committed `index.html` after the build. No CDN, backend, registration or network requests. Rebuild with Node 22: `node scripts/build.cjs`. Run `node tests/core.cjs`.

## Implemented in this checkpoint
- Tropical geocentric longitudes for Sun, Moon and eight planets via Astronomy Engine v2.1.19.
- H1–H12 complex moments, primitive aspect detection, circular plots, natal/current overlay and pair matrices.
- Sampled exact aspect crossings, applying-only candidate windows with exclusive culmination endpoint, Next/Best ranking and optional natal personalization.
- Fixed experimental intention signatures, deterministic per-event interpretation and supporting/competing evidence.
- UTC input, local time display, in-memory natal profiles, JSON and ICS export.

## Limitations / release blockers
Search uses fixed 3-hour samples. It refines sign-changing crossings but cannot guarantee detection of stationary/tangential contacts, short reversals, interrupted applying intervals, or windows whose culmination is beyond the horizon. Window ranking uses constant active rule weights, not continuous Gaussian optimization. Search may miss otherwise valid short segments. Conjunctions and unsupported minor aspects have zero electional weight. No traditional Western or Jyotisha rulepack, houses, sidereal modes, nodes, location, validated time-zone input, geometry completion, audio, calendar view, report, or persistence yet. No independent ephemeris regression, real-device/browser, security or performance validation. Do not deploy as production.

## Development
Keep main untouched until quality gates pass. Existing repository license retained. Vendor is MIT licensed; see THIRD_PARTY_NOTICES.md. No other project may be modified. Review docs/CONTINUATION.md for next steps.
