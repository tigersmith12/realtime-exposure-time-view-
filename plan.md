# Nebula Exposure Workspace — Living Plan

- **Updated:** 2026-11-28
- **Status:** Initial simulated session implemented; advanced analysis pending.
- **Next checkpoint:** Review on a physical phone and prepare the next release when approved.

## Initial milestone — Establish the preview and session engine

- [x] Scaffold React, strict TypeScript, Vite, and a deterministic test runner. Done when the build and type check pass and the app loads through Arena's preview proxy without credentials.
- [x] Build the synthetic detector stream and session bar. Done when equal seeds and inputs reproduce the same events, the initial session has usable history, and live/pause updates or freezes the elapsed clock and incoming rate as expected. Target and detector changes reset the session without mixing data; test the documented history bound.

## Next — Add the scientific workspace in focused steps

1. [x] **Paired viewport.** Show selected and full integration from the same event store. Verify zoom/pan and pixel picking agree on coordinates; inspection shows counts, timestamps, and rate. Palette and stretch changes leave raw data untouched.
2. [x] **Exposure and replay controls.** Scrub the end time, replay the timeline, and select durations from 10 ms–300 s or cumulative. Add/remove bad-time intervals, visibly annotate them, and verify overlapping masks are not deducted twice. Scrubbing must not snap back to live until the user returns to live follow.
3. [x] **Telemetry and SNR.** Plot time-binned arrival rates and a detector-appropriate histogram. Show active event count, effective EXPTIME, start/end, shot and read noise, and comparable SNR estimates. Verify counts reconcile with the map and histogram under identical filters; label any unmasked light-curve trace used to reveal spikes.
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
- 2026-11-28 — Added paired recent and retained-integration maps with a shared intensity scale, linked zoom/pan, and pixel counts, rates, and timestamps. On phones, map switches preserve the shared view. Unit tests cover coordinate mapping and inspection accounting; manual touch verification is pending.
- 2026-11-28 — Added timeline scrubbing, replay, fractional exposure windows, cumulative-to-playhead mode, and editable-by-replacement bad-time masks. Deterministic tests cover boundary and overlap behavior; manual mobile verification remains pending. Dynamic phenomena, saturation, residuals, and event markers are deferred at the owner's request.
- 2026-11-28 — Added mask-aware exposure metrics, energy/wavelength histograms, and detector-wide shot-noise SNR. The simulator does not model frame read noise; telemetry says so explicitly. The recent light curve is labeled unmasked. Nine tests and the production build pass.
- 2026-11-28 — Headless Chromium smoke checks passed at 320, 390, 740 (landscape), 768, and 1280 CSS px with no horizontal overflow. Verified emulated tap-to-inspect, map switching with retained selection, keyboard scrubbing, replay, live follow, and adding/removing a full-history mask. Advanced the browser clock through 310 simulated streaming seconds and verified the 300 s history cap with no page errors. This was not a real-time performance benchmark or physical-device test.
- 2026-11-28 — Foundation merged via PR #2. Implemented optional Dynamic capture with deterministic flares, streaks and jitter, a cumulative display ceiling, signed rate residuals, and one-second event jumps. Twelve tests and the production build pass. Chromium smoke checks verified event jumps, mobile residual visibility, and clipping-marker toggling. Physical-device verification of the new controls remains pending.
