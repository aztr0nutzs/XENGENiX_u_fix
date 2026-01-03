# Game Logic Spec

## Shared Run State
- Stability: 0-150
- Contamination: 0-100
- Alarm: 0-100
- Tokens: Control tokens used by Sequencer actions.
- Cycle: 1..maxCycles (12)
- Run ends immediately on contamination >= 100 or alarm >= 100.

## Shared Rules
- All meter changes flow through `applyDelta({stability, contamination, alarm}, reason)`.
- Values are clamped to their valid ranges.
- Run result is one of:
  - SUCCESS_EXTRACT
  - FAIL_CONTAMINATION
  - FAIL_ALARM
  - FAIL_CYCLE

## Sequencer Wheel
- Spin uses deterministic RNG when `?seed=` is present.
- Spin picks a sector from `SEQUENCER_SECTORS`, then applies optional bias (-1/0/+1).
- Sector effects apply deltas, tags, organs, and may trigger burst effects.
- Spin state machine: IDLE → SPINNING → STOPPING → RESULT; Continue resets to IDLE.
- Threshold events trigger after each spin:
  - Contamination >= 30: 10% chance of Spore Drift (stability -10)
  - Contamination >= 60: Biofilm Bloom (stability +5, contamination +8)
  - Alarm >= 60: Sentinel Warmup (alarm +3)
  - Alarm >= 80 and NULL tag: Sentinel Trace (alarm +10)
- Actions (after spin):
  - Extract: only succeeds if stability >= 100 and contamination/alarm < 100
  - Vent: contamination -18, alarm +8
  - Ghost: alarm -15, stability -6
  - Buffer: stability +10, contamination +7 (or +4 if tokens > 0)
  - Re-sequence: costs 1 token, contamination +5, immediate spin

## KNXT-4
- 7x6 grid. Players alternate dropping chips into columns.
- Win on 4 in a row (horizontal/vertical/diagonal).
- Win outcome adds stability and reduces contamination/alarm.
- Draw adds contamination/alarm.
- Each move adds small contamination/alarm (stress).

## Slot Machine
- 5 reels x 3 rows.
- Reel strips are explicit lists; RNG selects a stop per reel.
- Window uses stop index as middle row, with wrap-around for top/bottom.
- 50 paylines evaluated; paytable applied for 3/4/5-of-a-kind with WILD substitution.
- Scatter pays on 3+ anywhere.
- ORB injection pass adds bonus trigger chance.
- Hold-and-Spin bonus triggers at 6+ ORBs and awards orb values/jackpots.
- Spin locks inputs until resolved.

## Store + Settings
- Store items deduct credits and apply run-state effects (tokens/stability/alarm/max cycles).
- Settings persist (haptics, sound, reduced motion, slot lite mode, difficulty, max cycles, UI intensity).
- Difficulty tuning: EASY reduces burst/event odds and slightly boosts ORB injection; HARD increases burst/event odds and reduces ORB injection.

## Persistence
- Run, KNXT-4, and Slot states saved to localStorage.
- Seeded mode uses `?seed=` for deterministic QA.
