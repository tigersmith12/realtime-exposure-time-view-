# Mobile layout schema

On phones, prioritize the active observation and its exposure controls. Keep comparison and telemetry available without squeezing desktop panels into narrow columns.

```text
┌────────────────────────────────┐
│ Target ▾             Live/Pause│
│ Detector ▾      Rate · Elapsed │
├────────────────────────────────┤
│ Exposure map | Full integration│
│                                │
│           Canvas view          │
│                                │
│ Zoom − / + · Reset · Inspect   │
│ Palette / stretch · Pixel info │
├────────────────────────────────┤
│ Timeline · masks · Live follow │
│ Play/Pause · Window · Edit mask│
│ Effective EXPTIME · SNR compare│
├────────────────────────────────┤
│ Light curve                    │
│ Histogram ▸   Metadata ▸       │
└────────────────────────────────┘
```

## Layout rules

| Available width (starting points) | Layout |
| --- | --- |
| Under 640 CSS px | Single column. Tabs switch between exposure and full integration without resetting zoom, selection, or display settings. Keep both SNR values visible together. |
| 640–1023 CSS px | Stack telemetry below the timeline. Use paired maps only if each has enough room for its controls and readable labels; otherwise retain tabs. |
| 1024 CSS px and up | Show paired maps and use a side column for telemetry when space allows. Keep the timeline below the maps. |

Breakpoints are guidelines; check actual content fit. Avoid fixed viewport heights and allow the page to scroll in portrait and landscape.

## Touch and accessibility

- Default to tap-to-inspect. Make panning an explicit mode so ordinary vertical swipes can scroll the page. Provide zoom and reset buttons so gestures are optional.
- Give controls at least 44 × 44 CSS px touch targets. Pair the exposure slider with a precise duration field and a cumulative option; don't require a drag to set 10 ms.
- Let users enter and adjust mask start/end times without dragging. Mark masked spans with a pattern or label as well as color.
- Keep raw count and rate visible in the pixel readout; allow timestamps to expand on demand. Keep units visible and use text labels for live, paused, and replay states.
- Preserve keyboard operation and visible focus across breakpoints. Don't announce each live telemetry tick to screen readers.

## Acceptance checks

- At 320, 390, and 768 CSS px, verify no page-level horizontal scrolling, clipped controls, or overlapping labels. Check phone landscape too.
- With touch alone, switch maps, inspect a pixel, zoom/reset, select 10 ms and cumulative exposure, scrub, add/remove a mask, and return to live follow.
- Resize or rotate while replaying: selected time, masks, detector, and pixel selection persist. Both views still report results computed from the same session.

## Current verification

Headless Chromium passed responsive-width and touch-emulation smoke checks, including switching maps, selecting a pixel, zooming, scrubbing, replay, and adding/removing masks. Physical iOS Safari and Android Chrome checks are still pending; in particular, verify page scrolling versus canvas panning and selection persistence on rotation.
