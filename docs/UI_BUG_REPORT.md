# UI Bug Report

## Summary
- User-visible symptom: Slot screen image asset is missing, preventing pixel-accurate slot rendering.
- Severity (A/B/C/D/E): B
 - User-visible symptom: On-device hitbox alignment not yet verified across target aspect ratios.
 - Severity (A/B/C/D/E): C

## Repro Steps
1. Launch the app.
2. Navigate to Slot.
3. Observe missing slot image (xen_slot.png) or blank/404.

## Signals
- `app/src/main/assets/www/imgs/xen_slot.png` is not present in repo.
- Slot screen attempts to load `./imgs/xen_slot.png`.

## Root Cause
- Slot image asset is missing from the WebView assets folder.

## Fix
- Add `app/src/main/assets/www/imgs/xen_slot.png` (1115x2440) to match reference screen.

## Risk / Regression Notes
- Slot remains non-compliant with pixel-perfect requirement until image is present.

## Verification
- Manual check: Slot image loads and hitboxes align with controls under `?debugLayout=1`.
- Manual check: Enable debug overlay and confirm all hitboxes outline visible controls across 16:9, 18:9, 19.5:9.
