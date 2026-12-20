# KairOS Astrology Engine
**The Art of the Opportune Moment**

Foundation preview 0.1 — NOT production-ready. Experimental astrology, not a scientifically validated prediction system.

## Live demo
[Launch KairOS Astrology Engine](https://aggredicus.github.io/KairOS-Astrology-Engine/) — experimental preview hosted on GitHub Pages (when enabled).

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

## Preview 0.2
Birthplace latitude/longitude and historical UTC offset, whole-sign houses, Ascendant and Midheaven, plus a port of the Mahāyuga full natal studio in `natal.html` (pinned upstream commit c12f50aa18ddb51d3b1d1ee30020a67ab5fd497f). Export from the studio and import in KairOS. The original visual controls and ephemeris dataset are retained; session-only profiles and a restricted CSP replace persistent storage. No real client data in public testing. The natal studio includes sidereal features, nodes and PNG/PDF; KairOS event search is still tropical and ten-body only. Mixed-engine accuracy remains unverified. New deterministic pair/aspect/context-specific interpretation language replaces the repeated generic closing sentence. Traditional rule packs remain unfinished.

## Preview 0.4 development checkpoint
CHRONOS is a separate versioned module, now used by the main application's longitude and civil-time adapters. Now includes an expandable latitude/distance/velocity table. Natal supports explicit IANA birthplace time zones or manual offsets, with clock-gap rejection and fold disambiguation. Independent preliminary Moshier comparison passed at four epochs (see docs/CHRONOS.md); full astronomical verification remains pending. The ported natal studio is a separate artifact and not migrated. Development remains non-production.
