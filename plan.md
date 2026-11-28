# Nebula Exposure Workspace — Living Plan

- **Updated:** 2026-11-28
- **Status:** Initial simulated session implemented; advanced analysis pending.
- **Next checkpoint:** Manually verify live/pause and session resets in preview, then build the paired viewport.

## Initial milestone — Establish the preview and session engine

- [x] Scaffold React, strict TypeScript, Vite, and a deterministic test runner. Done when the build and type check pass and the app loads through Arena's preview proxy without credentials.
- [x] Build the synthetic detector stream and session bar. Done when equal seeds and inputs reproduce the same events, the initial session has usable history, and live/pause updates or freezes the elapsed clock and incoming rate as expected. Target and detector changes reset the session without mixing data; test the documented history bound.

## Next — Add the scientific workspace in focused steps

1. [ ] **Paired viewport.** Show selected and full integration from the same event store. Verify zoom/pan and pixel picking agree on coordinates; inspection shows counts, timestamps, and rate. Palette and stretch changes leave raw data untouched.
2. [ ] **Exposure and replay controls.** Scrub the end time, replay the timeline, and select durations from 10 ms–300 s or cumulative. Add/remove bad-time intervals, visibly annotate them, and verify overlapping masks are not deducted twice. Scrubbing must not snap back to live until the user returns to live follow.
3. [ ] **Telemetry and SNR.** Plot time-binned arrival rates and a detector-appropriate histogram. Show active event count, effective EXPTIME, start/end, shot and read noise, and comparable SNR estimates. Verify counts reconcile with the map and histogram under identical filters; label any unmasked light-curve trace used to reveal spikes.
4. [ ] **Preview and interaction review.** Check keyboard operation for selectors, sliders, and view controls; verify readable units, empty/fully masked windows, pause/resume, and performance during sustained streaming. Run tests, type check, build, and manually verify the Arena preview before proposing a PR to `main`.

## Test priorities

Use fixed seeds and controlled clocks. Cover exact slice boundaries, clipped and overlapping masks, 10 ms windows, cumulative integration, zero usable exposure, event/count reconciliation, and SNR against a small hand-calculated fixture. Verify that switching targets or detectors drops the previous session's masks and selection.

## Later

Consider FITS/CSV/JSON import or proxied archive access as separate follow-ups. Neither is needed for the initial preview.

## Completed

- 2026-11-28 — Adapted the template into planning docs and documented the assigned-branch workflow. No application code yet.
- 2026-11-28 — Defined the [mobile layout](mobile-layout.md). Apply it during viewport and timeline implementation; verify its acceptance criteria during preview review.
- 2026-11-28 — Implemented the seeded session, responsive shell, accumulation map, light curve, and integration metadata. Tests cover deterministic events and history bounds; typecheck and production build pass. Manual interaction and mobile layout checks remain pending.
- 2026-11-28 — Added a manual GitHub Pages workflow and verified that the static build uses relative asset URLs. Pages setup and the first hosted deployment are pending.
