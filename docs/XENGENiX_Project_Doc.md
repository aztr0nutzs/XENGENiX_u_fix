# 🧬 XENGENiX Project Reference Document

## 1. Overview
XENGENiX is a multi-mode Android/HTML hybrid game featuring:
- **Sequencer Mode:** Genome-based sequencing system with three live meters — *Stability*, *Contamination*, *Alarm*.
- **KNXT-4 Mode:** Strategy/puzzle gameplay with environmental effects tied to the same meters.
- **Slot Mode:** Genetic slot machine that mutates outcomes and affects the meters.
- The project is web-driven (`assets/www`) rendered through Android WebView.

---

## 2. Core Directories
| Path | Description |
|------|--------------|
| `/app/src/main/assets/www/` | React + Tailwind + GSAP web engine, game screens, assets |
| `/app/src/main/java/com/xenogenics/app/` | Android wrapper loading the WebView |
| `/app/src/main/assets/www/imgs/` | Screen images (`xen_lobby.png`, `xen_knxt4.png`, `xen_slot.png`, `xen_wheel.png`, `xen_store.png`) |
| `/docs/` | Game logic, RNG, RTP, and engine notes |
| `/build.gradle.kts` | Kotlin/Gradle configuration |

---

## 3. Screen Definitions
| Screen | Asset | Function |
|---------|--------|----------|
| **Lobby** | `xen_lobby.png` | Central hub for navigation |
| **Sequencer** | `xen_wheel.png` | Genome manipulation gameplay |
| **KNXT-4** | `xen_knxt4.png` | Puzzle/strategy board |
| **Slot** | `xen_slot.png` | Slot machine mutation logic |
| **Store** | `xen_store.png` | Cosmetic and upgrade purchases |

---

## 4. Gameplay Meters
| Meter | Range | Purpose | Failure |
|--------|--------|----------|----------|
| **Stability** | 0-150 | Genome viability | <100 during extraction |
| **Contamination** | 0-100 | Biohazard buildup | =100 → Containment Breach |
| **Alarm** | 0-100 | Time/alert system | =100 → System Lockdown |

---

## 5. Game Mode Logic
**Sequencer:**
- Player chooses sequences; correct ones raise *Stability*.
- Wrong sequences raise *Contamination* and *Alarm*.

**KNXT-4:**
- Align or connect elements; success stabilizes genome, failure adds contamination.

**Slot:**
- RNG spin applies mutations that can either improve stability or cause contamination spikes.

---

## 6. UI Interaction Rules
- Each screen must match its assigned image **pixel-for-pixel**.
- Buttons use coordinates defined in `script.js` (e.g., `lobby-start-sequencer`, `lobby-open-slot`).
- All actions trigger visual feedback:
  - Smooth GSAP transitions.
  - Color-coded meter updates.
- Sound / haptic cues optional but recommended for critical events.

---

## 7. Technical & Security Standards
- Validate meter changes server-side (Supabase or local validator).
- Never let UI alter values directly without logic verification.
- RNG seed management follows `02_RNG_AND_SECURITY_MODEL.md`.
- Maintain synchronization between Java WebView wrapper and React state.

---

## 8. Testing Checklist
1. Confirm all meter logic updates in real-time.
2. Smoke test navigation (`Lobby → Game → Store → Back`).
3. Validate image scaling on multiple screen sizes.
4. Confirm animations complete without lag.
5. Run `smoke.test.js` for automated sanity tests.

---

## 9. Developer Conventions
- Code style: **Prettier + ESLint** for JS, **ktlint** for Kotlin.
- Asset naming: `xen_[screen].png` convention mandatory.
- No placeholder UI; all components must be production visuals.
- Document all gameplay or visual tweaks in `/docs/CHANGELOG.md`.

---

## 10. Project Rules (Cursor Agent)
- Treat all files in `/app/src/main/assets/www/` as **live gameplay logic**.
- Never overwrite or rename image assets.
- Respect UI coordinate mappings defined in `script.js`.
- When creating new rules or commands in Cursor, prefix them with:
  - `user:` for personal workflow automation.
  - `project:` for build or test automation.

---

## 11. User Rules Summary
- **Goal:** Extract a stable genome (Stability ≥ 100, Contamination < 100, Alarm < 100).
- **Failure:** Any meter reaches 100.
- **Interaction:** Every click or spin visibly alters at least one meter.
- **Endgame:** Win/fail state triggers animated modal with summary stats.

---

## 12. Docs Maintenance
When adding this file to Cursor’s *Docs* panel:
1. Click **Add Doc → Select File** → choose this `.md` file.
2. Cursor will index it as project context for AI-assisted refactors, rule checks, and code completion.
