# Nebula Exposure Workspace

A planned dark-mode web workspace for inspecting synthetic time-resolved nebula observations across custom exposure windows. The initial preview will run locally in the browser with no external data APIs or keys.

**Status:** Initial simulated session preview is runnable. The paired viewport compares recent exposure with the retained integration. Timeline scrubbing, replay, and bad-time masking are implemented. Exposure telemetry includes paired histograms and shot-noise-only SNR estimates.

- [Project definition](project.md) — scope, architecture, and measurement conventions
- [Living plan](plan.md) — implementation order and acceptance criteria
- [Agent working agreement](AGENTS.md) — development and review guidelines
- [Mobile layout](mobile-layout.md) — responsive screen structure and touch controls

## Run locally

Use Node.js 22.12+ (or 24 LTS). Run `npm install` and `npm run dev`. Use `npm test`, `npm run typecheck`, and `npm run build` to verify changes.

Sessions start with 60 seconds of synthetic events and retain the most recent 300 seconds. Once full, the buffer drops the oldest second for each new second appended.

## Deploy to GitHub Pages

The production build is a static site in `dist/` with relative asset URLs. It works under a GitHub Pages repository subpath without an Arena sandbox or API keys. Do not commit `dist/`.

1. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Pages availability depends on repository visibility and the owner's GitHub plan.
2. The workflow file must exist on the default branch before GitHub accepts manual runs. Once it is there, open **Actions → Deploy Nebula Lab to GitHub Pages → Run workflow** and choose the branch to publish. Branch or environment protection rules may restrict deployment.
3. Open the `github-pages` environment URL from the successful run. For the standard project site, this is `https://tigersmith12.github.io/realtime-exposure-time-view-/`.

The workflow is manual: pushes and pull requests do not publish automatically. Deploying another branch replaces the same Pages site; it does not create a separate preview URL. Treat the published demo as public unless your Pages settings explicitly restrict access.

## Dynamic capture demo

Turn on **Dynamic capture**, pause the stream if you want a stable comparison, and select a **Stellar flare**, **Satellite streak**, or **First well clipping** marker on the timeline. The selected map jumps to the one-second bin containing the event; the cumulative map integrates retained history up to the end of that bin. **Turbulence jitter** applies a small deterministic pointing offset per second, preserving sharp structure within a slice while blurring the cumulative capture. Toggles re-simulate retained history, not just future arrivals.

**Well clipping** caps only the cumulative display at 120 photon-equivalent counts per pixel, an illustrative simulator setting, not a calibrated detector specification. Raw counts and telemetry remain intact. **Difference map** subtracts the displayed cumulative rate from the selected rate, after accounting for effective exposure time. Orange marks a higher selected rate; blue marks a higher cumulative rate. Differences can include shot noise as well as transients and clipping.
