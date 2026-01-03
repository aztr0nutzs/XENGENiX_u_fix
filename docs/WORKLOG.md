# Work Log

## 2025-01-01
- Rebuilt UI to render only reference images via image plates and aligned hitboxes.
- Removed old React layout screens and CRT overlays to prevent visual drift.
- Disabled WebView cache and cleared cache/history on boot.
- Updated UI wiring map, bug report, verification matrix, tasks, and decisions.

## 2025-01-03
- Implemented shared run state with deterministic RNG and meter invariants.
- Added Sequencer wheel outcomes, actions, and threshold events.
- Implemented KNXT-4 playable board with win/draw handling and meter impact.
- Implemented slot engine with reels, paylines, scatter, ORB bonus, and credits.
- Added image-space hitbox mapping with pointer-to-image transform.
- Extended smoke tests for navigation and per-mode action coverage.

## 2026-01-03
- Hardened WebView settings/logging (no file access, mixed content off, state restore + cache policy).
- Added GSAP wheel animation with deterministic stop selection and spin locking.
- Replaced lobby + mode hitboxes with real overlay buttons aligned to plate coordinates.
- Implemented store purchase flow, ownership tracking, and credits deduction.
- Added settings panel with persistence (haptics, motion, difficulty, max cycles, UI intensity).
- Added debug overlay (hitbox labels, pointer tracking, click logs, layout warnings).
- Added sequencer result overlay with Continue/Lobby actions.
