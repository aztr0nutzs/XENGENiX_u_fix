# XENGENiX (XENO-GENICS)

XENGENiX is an Android WebView game hub with multiple neon‑lab themed game modes (Sequencer, KNXT‑4, Slot Machine) and supporting systems (Lobby, Store, Settings). The UI is driven by reference image plates under `app/src/main/assets/www/imgs/` and rendered in a WebView for exact visual fidelity.

This README explains every included game and feature in a clear, user‑friendly way, and points to the detailed rule/engine docs shipped with the repo.

## What’s Included (At a Glance)

- **Lobby**: Central hub that routes to all game modes and key menus.
- **Sequencer (Genetic Sequencer)**: A strategic wheel‑driven extraction run with stability/contamination/alarm meters.
- **KNXT‑4**: Connect‑4 variant with themed UI and chip sets.
- **Slot Machine**: Five‑reel slot with themed symbols, paylines, jackpots, and bonus logic defined in specs.
- **Store**: Upgrade catalog for run modifiers and unlocks.
- **Settings**: UX toggles and tuning (haptics/sound/motion, difficulty knobs).
- **Multiplayer (Supabase‑backed)**: Room creation/join flows for KNXT‑4 and Sequencer races (requires Supabase config).
- **QA & Debug**: Smoke tests and hitbox debug overlay for verifying UI accuracy.

## Visual Source of Truth

All screens must match the reference images in:

- `app/src/main/assets/www/imgs/`

Key references:
- `app/src/main/assets/www/imgs/xen_lobby.png`
- `app/src/main/assets/www/imgs/xen_knxt4.png`
- `app/src/main/assets/www/xen_slot.png`
- `app/src/main/assets/www/imgs/xen_wheel.png`
- `app/src/main/assets/www/imgs/xen_store.png`

## Game Modes — Complete Descriptions

### 1) Lobby (Main Hub)

The Lobby is the launch point for every experience. It provides:

- **Primary navigation** to Sequencer, KNXT‑4, Slot Machine, Store, and Settings.
- **Multiplayer mode selectors** (KNXT‑4 head‑to‑head and Sequencer race).
- **Thematic presentation** that anchors the aesthetic of the game world.

The Lobby is a fixed‑layout image plate. All clickable areas are mapped directly to the reference image coordinates to keep the UI precise and the hitboxes aligned.

### 2) Sequencer (Genetic Sequencer Run)

The Sequencer is a strategic extraction run where every spin is a “procedure” that mutates your run. You are not collecting loot; you are stabilizing a volatile genome under pressure.

**Win Condition**
- Extract a stable sample with **Stability ≥ 100** while **Contamination < 100** and **Alarm < 100**.
- If Contamination or Alarm reach 100 first, the run fails.

**Core Meters**
- **Stability (0–150)**: Measures viability; you need 100+ to extract.
- **Contamination (0–100)**: Biohazard risk; 100 triggers containment breach.
- **Alarm (0–100)**: Facility response; 100 triggers lockdown.

**Sequencer Wheel Outcomes**
Each wheel sector applies a procedure that changes meters or adds effects:

- **Mutagens**: High power, higher contamination. Increase Stability but add Contamination and mutation tags.
- **Neural Links**: Control tools that reduce Alarm and grant **Control Tokens**.
- **Synth‑Organs**: Passive upgrades installed during a run (limit 3) with tradeoffs.
- **Anomalies**: Rare events that force a hard choice with large consequences.

**Control Tokens (tactical actions)**
- **Re‑route**: Re‑spin and accept the second outcome.
- **Bias**: Nudge the wheel by ±1 sector.
- **Patch**: Cancel a negative trigger.

**Cycle Loop (per run)**
1) Spin the Sequencer wheel.
2) Apply the outcome effects.
3) Resolve thresholds/events.
4) Choose a tactical action (Extract, Vent, Ghost, Re‑sequence, Buffer).
5) Apply decay and proceed to next cycle.

**Events & Thresholds**
Contamination and Alarm thresholds trigger automatic events that punish risky play and encourage strategy.

For full rules and logic, see:
- `Game_Rules_and_Logic.md`

### 3) KNXT‑4 (Connect‑4 Variant)

KNXT‑4 is a themed Connect‑4 game on a **7×6** grid. Players drop chips into columns to connect four in a row.

**Key Features**
- **Classic Connect‑4 rules**: First player to connect four wins.
- **Themed chip sets**: Visual styling for different chip sets (see `knct4/assets/`).
- **Local and multiplayer flows**: Multiplayer uses room codes if Supabase is configured.

### 4) Slot Machine

The Slot Machine is a five‑reel, three‑row slot game with an engine defined in the spec docs.

**Core Slot Terms**
- **Reel strips** define symbol sequences; RNG selects stop indices.
- **Paylines** define win paths across reels.
- **Paytable** determines payouts for symbol combinations.
- **RTP / Par Sheet** describe expected returns and tuning.

**Symbols & Features**
- **Low symbols**: A, K, Q, J, 10, 9.
- **High symbols**: Themed symbols (CRYO/HELIX/VIRUS/CORE).
- **Specials**: **WILD**, **SCATTER**, **ORB**.
- **Jackpot meters** and bonus logic are outlined in the design docs.

For the complete engine contract, RTP math, and tuning guidance, see:
- `01_SLOT_TERMS_AND_DATA_MODEL.md`
- `02_RNG_AND_SECURITY_MODEL.md`
- `03_ENGINE_SPIN_PIPELINE.md`
- `04_RTP_PAR_SHEET_VALIDATION.md`
- `08_PAR_SHEET_TUNING_GUIDE.md`

### 5) Store (Upgrades)

The Store is the upgrade hub. It provides run‑based modifiers such as:

- **Start bonuses** (tokens, stability boosts)
- **Meter modifiers** (alarm or contamination adjustments)
- **Sector pack unlocks** that expand Sequencer outcomes

### 6) Settings

Player‑facing configuration controls for:

- **Haptics and sound**
- **Reduced motion**
- **Difficulty presets**
- **UI intensity/visual tuning**

## Multiplayer (Supabase)

Multiplayer functionality is designed around Supabase realtime channels:

- **KNXT‑4 head‑to‑head** (private rooms via invite code)
- **Sequencer race** (competitive extraction race)

To enable multiplayer:
1) Create `app/src/main/assets/www/supabase.config.js` with your Supabase URL and anon key.
2) Rebuild the app.

## QA & Debug Tools

- **Hitbox Debug**: Add `?debugLayout=1` to the WebView URL and use the “Show Hitboxes” toggle.
- **Smoke Tests**: Use the in‑app debug overlay (or `debug-run-smoke` action) to run UI smoke checks.

Smoke test harness lives here:
- `app/src/main/assets/www/smoke.test.js`

## Project Structure (Important Paths)

- Android app: `app/`
- WebView assets: `app/src/main/assets/www/`
- Reference images: `app/src/main/assets/www/imgs/`
- Docs/specs: root `*.md` files

## Build & Run (Android)

```bash
./gradlew :app:assembleDebug
```

The app loads assets via:
- `https://appassets.androidplatform.net/assets/www/index.html`

## Notes on Fidelity

This project prioritizes **pixel‑accurate reproduction** of the reference images. If a screen does not visually match its PNG, it is considered incorrect.

---

If you want a section added for contributors, deployment, or Replit packaging, tell me and I’ll add it.
