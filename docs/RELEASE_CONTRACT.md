# KairOS v1.0.0 release contract
Adopt the user master directive (2026-12-01, sections 1–31). No production approval is implied. Every requirement must have evidence, not merely code or a green smoke test. The integration branch is develop/kairos-foundation; main is the stable environment. Baseline: 559646800b2c777da4c2d474d24b4320b43736a7; stable: 782892edbd09bd7e9d398bc2e4452866cb9c015b. Foundation CI 46731869372 and Pages 46731953880 succeeded. Main is not branch protected: maintainer approval and protection remain required before release.

| Phase | Acceptance criteria | Baseline |
|---|---|---|
| 0 governance | traceable requirements, threat model, reversible changes, gated CI | partial |
| 1 CHRONOS | versioned API, ten-body positions/velocity, nodes, local points, time zones incl. folds/gaps, frames, ayanamsas, independent errors by body/epoch/location | partial |
| 2 HARMONIA | primitive H1–12, extended filters, weighted moments, attribution identity, cross spectrum, rotation invariance | partial |
| 3 events & geometry | independently validated roots, tangencies, stations, orb intervals, applying perfection, polygon vertex uniqueness/activation | partial |
| 4 LOGOS | sourced versioned rules, bounded graph, deterministic evidence/narrative, provenance, conflict handling, editorial review | experimental |
| 5 KAIROS | NOW/NEXT/BEST, compound intentions, continuous optimization, constraints and no-match, distinct traditional packs | experimental |
| 6 UI | mobile accessible 5-view UI, four disclosure levels, local profiles, visualizations | partial |
| 7 modules | almanac, ICS, reports, mandala, audio, synastry, research, schemas | partial |
| 8 QA | independent astronomy/security/editorial, browsers/devices, offline, performance, license/SBOM | incomplete |
| 9 release | reproducible artifact, verified URLs, documentation, human approval, rollback | incomplete |

## Gate policy
Each increment adds regression tests and builds committed HTML byte-for-byte. Release requires all directive criteria, documented limitations, independent review, no unresolved high/critical security findings, and explicit approval. CI runs only on integration pushes or PRs; Pages publishes the last successfully tested preview. Do not equate numerical refinement with physical accuracy, nor symbolic scoring with probability. No other repository writes. 

## Rollback
Revert the offending integration commit via a new commit (no force-push), run checks, allow Pages to publish the newly tested revision. Stable remains unchanged. For production rollback use a reviewed revert of the release commit and confirm Pages version.txt. Never deploy an untested revision.
