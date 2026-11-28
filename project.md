# Nebula Exposure Workspace — Project Definition

## Purpose

A dark-mode scientific web workspace for exploring how exposure duration and bad-time intervals affect time-resolved nebula observations. The first release uses clearly labeled synthetic data for interactive exploration, not calibrated astronomical measurements.

## Scope

- Session bar: Orion (M42), Crab (M1), and Carina targets; X-ray photon events, narrowband optical, and infrared detector modes; simulated live/pause controls, elapsed observation time, and photon arrival rate.
- Linked Canvas views: selected exposure and full integration, with zoom, pan, pixel inspection, linear grayscale, false color, and explicit display stretch controls. Display changes must not change measured values.
- Exposure controls: timeline scrubbing and replay, 10 ms–300 s windows plus cumulative integration, editable bad-time intervals, and short-window versus full-integration SNR.
- Telemetry: photon-rate light curve, detector-appropriate energy/wavelength or pixel-count histogram, and compact readout of EXPTIME, bounds, active events, and shot/read-noise contributions.
- Deferred: FITS/CSV/JSON import, archive access, backends, persistence, and calibrated science products.

## Architecture and runtime

- React and strict TypeScript, served by Vite; Canvas 2D for accumulation maps and Canvas or SVG for lightweight plots. No external API keys or runtime services.
- A pure, seeded simulator generates timestamped detector events with target morphology, background, and transient spikes. A bounded in-memory session provides initial history and appends events while live. Document the session limit and behavior on reaching it before shipping.
- The analysis layer owns time selection, interval masks, accumulation, histograms, and noise estimates. Views consume those results rather than computing independent versions of the same measurement.
- Proposed paths: `src/observation/` for simulation and analysis, `src/components/` for workspace controls and plots, and tests alongside the modules they cover.
- Planned commands after scaffolding: `npm install`, `npm run dev`, `npm test`, `npm run typecheck`, `npm run build`. Preview server must bind to `0.0.0.0` and accept Arena's proxied host.

## Measurement conventions

- Use observation-relative seconds and half-open intervals `[start, end)`. EXPTIME is the selected duration minus the union of masked intervals within it. Show requested bounds separately from effective time.
- Show raw per-pixel counts and contributing arrival timestamps, with rate per effective second rather than calibrated physical flux. Zero usable exposure has no defined rate or SNR; show an unavailable state.
- Use a documented, detector-aware SNR estimate: signal over the square root of shot-noise variance plus applicable read-noise variance. Compare the same spatial region and mask policy in both windows; distinguish photon-event counts from modeled electrons and do not apply frame read noise to individual photon events.

## Review

Work stays on the Arena-assigned branch. The eventual PR targets `main`; the owner reviews and approves before merge. See [the living plan](plan.md) for progress and acceptance criteria.

## Responsive layout

See [mobile layout](mobile-layout.md) for the proposed screen structure, touch interactions, and responsive acceptance criteria.

The current event-only simulator does not model frame readout or background subtraction. Its detector-wide comparison reports shot-noise-limited SNR (`N / √N` for positive counts) and marks read noise as not modeled for every mode. A frame detector model would be needed before reporting read-noise contributions.

## Dynamic capture mode

The optional lab mode adds a resolved binary, a dense filament, and deterministic flare, streak, and pointing-jitter effects to the same retained event stream used by exposure analysis. It applies a teaching-scale cumulative-only display ceiling, without changing underlying measurements. Residuals are signed rate differences, not statistical significance maps. The clipping marker represents the first unmasked arrival that exceeds the ceiling within retained cumulative history.
