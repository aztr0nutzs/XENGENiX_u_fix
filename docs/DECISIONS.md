# Decisions

## 2025-01-01: Image-Plate Rendering for UI Fidelity
- Context: React layout screens did not match the authoritative reference images.
- Decision: Render each screen as a fixed image plate with hitboxes mapped to reference pixel coordinates.
- Alternatives: Incremental CSS/layout tuning (rejected; insufficient fidelity).
- Consequences: Visuals are exact to PNGs; interactivity limited to mapped hitboxes.

## 2025-01-01: Cache Busting for WebView Assets
- Context: WebView could serve stale HTML/CSS/JS after rebuilds.
- Decision: Disable WebView cache and clear cache/history on app start.
- Alternatives: Versioned URL query params (rejected; still susceptible to stale cache).
- Consequences: Debug builds always load the latest assets.

## 2025-01-03: Image-Space Hitbox Routing
- Context: Percent-based hitboxes drifted across devices and were hard to verify.
- Decision: Use a single coordinate space based on image native dimensions and convert pointer coordinates to image space for hit-testing.
- Alternatives: Percentage-based hitboxes (rejected; inaccurate across aspect ratios).
- Consequences: Hitbox definitions map 1:1 to pixel coordinates in reference images.

## 2025-01-03: Unified Run State for All Modes
- Context: Mode-specific logic caused inconsistent meter updates and end-state handling.
- Decision: Centralize stability/contamination/alarm with shared `applyDelta` and shared end states.
- Alternatives: Per-mode meter tracking (rejected; inconsistent and error-prone).
- Consequences: All modes update meters consistently and honor shared win/fail rules.

## 2026-01-03: Overlay Buttons on Image Plates
- Context: Static plates needed real, clickable controls with precise hitboxes.
- Decision: Render transparent overlay buttons positioned in image coordinate space.
- Alternatives: Keep pointer hit-layer only (rejected; not real buttons).
- Consequences: Buttons are interactive, aligned to art, and support accessibility semantics.

## 2026-01-03: GSAP Wheel Overlay for Sequencer
- Context: Sequencer plate was static and did not show wheel motion.
- Decision: Overlay wheel_disk.png and animate rotation with GSAP to deterministic stop angles.
- Alternatives: CSS-only rotation or instant outcome (rejected; no physics/visual motion).
- Consequences: Spin state machine now drives visible motion and result resolution.

## 2026-01-03: Settings Panel Overlay
- Context: No dedicated settings image asset was available.
- Decision: Overlay a neon settings panel on the lobby plate.
- Alternatives: Recreate a full settings background (rejected; no source asset).
- Consequences: Settings are functional and visible without replacing reference art.

## 2026-01-03: Debug Hitbox Overlay + Runtime Checks
- Context: Required to validate hitbox alignment and touch target size on-device.
- Decision: Add `?debugLayout=1` overlays with labels, pointer tracking, click logs, and 44px checks.
- Alternatives: Manual ad-hoc inspection (rejected; insufficient for QA).
- Consequences: Debug-only tooling for layout and wiring verification.
