# Game Invariants

## Global
- Stability is always between 0 and 150.
- Contamination and Alarm are always between 0 and 100.
- Run ends immediately when contamination >= 100 or alarm >= 100.
- Meters only change via `applyDelta` or sequencer event handlers.

## Sequencer
- Spin cannot start if `spinning` is true or run is over.
- Spin can start only when `spinPhase === IDLE`.
- Spin transitions: IDLE → SPINNING → STOPPING → RESULT → IDLE (via Continue).
- Only one outcome is applied per spin resolution.
- Bias can shift outcome by at most 1 sector and costs 1 token.
- Patch prevents a single negative event and then clears.
- Re-sequence costs 1 token and applies contamination +5.

## KNXT-4
- A move is legal only if a column has space.
- Players alternate turns unless the game is over.
- Winner is locked once set; no further moves are processed.

## Slot
- A spin is rejected if credits < total bet.
- Credits decrement on spin start and increment on win resolve.
- Credits are never negative after spin or store purchase.
- Reel stops always within strip bounds.
- Line wins are computed left-to-right; only the first non-WILD sets symbol.
- Bonus is triggered only when ORB count >= 6.

## Persistence
- Stored state is merged with defaults to avoid missing keys.
