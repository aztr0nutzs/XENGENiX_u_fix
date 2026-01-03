# Layout Bug Report

## Summary
- User-visible symptom: None currently tracked (pending device verification).
- Viewport(s): 360x640, 412x915, 480x800, 640x360, 915x412, 1280x720

## Repro Steps
1. Launch app into each screen.
2. Validate no critical control is clipped or off-screen.

## Findings
- Overlaps/clipping/off-screen controls: Pending verification (debug HUD warns when detected).
- Tap targets < 44px: Pending verification (debug HUD warns when detected).
- Overlay blockers: Pending verification (debug HUD + outlines).

## Root Cause
- Not identified (verification pending).

## Fix
- None yet (verification pending).

## Verification
- Viewports validated: Pending.
- Debug mode notes: Use ?debugLayout=1 to confirm no off-screen/overlap regressions.
