/* global React, ReactDOM, gsap */

const { useEffect, useRef, useState } = React;

const SCREEN_MODELS = {
  lobby: { src: "./imgs/xen_lobby.png", naturalWidth: 1024, naturalHeight: 1536 },
  sequencer: { src: "./imgs/xen_wheel.png", naturalWidth: 512, naturalHeight: 1050 },
  knct4: { src: "./imgs/xen_knxt4.png", naturalWidth: 1024, naturalHeight: 1024 },
  knct4Intro: { src: "./imgs/xen_knxt1.png", naturalWidth: 1024, naturalHeight: 1024 },
  knct4Help: { src: "./imgs/xen_knxt2.png", naturalWidth: 1024, naturalHeight: 1024 },
  knct4Complete: { src: "./imgs/xen_knxt3.png", naturalWidth: 1024, naturalHeight: 1536 },
  slot: { src: "./imgs/xen_slot.png", naturalWidth: 1115, naturalHeight: 2440 },
  store: { src: "./imgs/xen_store.png", naturalWidth: 1024, naturalHeight: 486 },
  settings: { src: "./imgs/xen_lobby.png", naturalWidth: 1024, naturalHeight: 1536 },
};

const STORAGE_KEYS = {
  run: "xg_run_state_v1",
  slot: "xg_slot_state_v1",
  knct: "xg_knct_state_v1",
  settings: "xg_settings_v1",
  store: "xg_store_state_v1",
};

const METER_LIMITS = {
  stability: 150,
  contamination: 100,
  alarm: 100,
};

const SPIN_STATES = {
  idle: "idle",
  spinning: "spinning",
  stopping: "stopping",
  result: "result",
};

const DEFAULT_RUN_STATE = {
  stability: 40,
  contamination: 5,
  alarm: 3,
  tokens: 0,
  cycle: 1,
  maxCycles: 12,
  tags: [],
  organs: [],
  patchArmed: false,
  biasOffset: 0,
  phase: "spin",
  spinning: false,
  spinPhase: SPIN_STATES.idle,
  wheelAngle: 0,
  pendingSpin: null,
  outcome: null,
  log: [],
  over: false,
  result: null,
};

const DEFAULT_KNCT_STATE = {
  board: Array.from({ length: 6 }, () => Array.from({ length: 7 }, () => 0)),
  player: 1,
  winner: 0,
  moves: 0,
  lastMove: null,
  message: "",
};

const DEFAULT_SLOT_STATE = {
  credits: 1000,
  betPerLine: 1,
  isSpinning: false,
  grid: null,
  lineWins: [],
  totalWin: 0,
  lastMessage: "",
  jackpots: { mini: 100, minor: 250, major: 1000, grand: 5000 },
};

const DEFAULT_SETTINGS = {
  haptics: true,
  sound: true,
  reducedMotion: false,
  slotLiteMode: false,
  difficulty: "STANDARD",
  maxCycles: 12,
  uiIntensity: 0.8,
};

const DEFAULT_STORE_STATE = {
  owned: {},
  message: "",
};

const DIFFICULTY_TUNING = {
  EASY: { burst: 0.85, events: 0.85, orbBoost: 0.01 },
  STANDARD: { burst: 1, events: 1, orbBoost: 0 },
  HARD: { burst: 1.15, events: 1.15, orbBoost: -0.01 },
};

const LOBBY_BUTTONS = [
  { id: "lobby-start-sequencer", label: "Sequencer", x: 642, y: 335, w: 364, h: 110, action: "lobby-start-sequencer" },
  { id: "lobby-open-knct4", label: "KNXT-4", x: 642, y: 466, w: 364, h: 109, action: "lobby-open-knct4" },
  { id: "lobby-open-slot", label: "Slot", x: 642, y: 594, w: 364, h: 112, action: "lobby-open-slot" },
  { id: "lobby-open-store", label: "Store", x: 642, y: 720, w: 364, h: 102, action: "lobby-open-store" },
  { id: "lobby-open-settings", label: "Settings", x: 642, y: 838, w: 364, h: 102, action: "lobby-open-settings" },
];

const LOBBY_MP_BUTTONS = [
  { id: "mp-lounge", label: "Multiplayer Lounge", x: 58, y: 1124, w: 148, h: 128, action: "mp-lounge" },
  { id: "mp-knct4", label: "KNXT-4 Head-to-Head", x: 214, y: 1124, w: 148, h: 128, action: "mp-join-knct4" },
  { id: "mp-race", label: "Sequencer Race", x: 372, y: 1124, w: 148, h: 128, action: "mp-join-race" },
  { id: "mp-private", label: "Private Lobby", x: 530, y: 1124, w: 148, h: 128, action: "mp-private" },
  { id: "mp-sports", label: "Sports", x: 688, y: 1124, w: 148, h: 128, action: "mp-sports" },
  { id: "mp-private-2", label: "Private Lobby 2", x: 846, y: 1124, w: 148, h: 128, action: "mp-private-2" },
];

const STORE_ITEMS = [
  {
    id: "store-tokens",
    label: "Neural Link Pack",
    price: 180,
    effect: { tokens: 2 },
    box: { x: 294, y: 13, w: 200, h: 247 },
  },
  {
    id: "store-stability",
    label: "Stability Infusion",
    price: 220,
    effect: { stability: 14, contamination: 4 },
    box: { x: 529, y: 13, w: 201, h: 248 },
  },
  {
    id: "store-alarm",
    label: "Alarm Dampener",
    price: 200,
    effect: { alarm: -10 },
    box: { x: 540, y: 288, w: 187, h: 191 },
  },
  {
    id: "store-cycles",
    label: "Cycle Extender",
    price: 240,
    effect: { maxCycles: 2 },
    box: { x: 63, y: 289, w: 197, h: 196 },
  },
];

const KNCT4_GRID = { x: 170, y: 340, w: 684, h: 500, cols: 7, rows: 6 };
const SEQUENCER_WHEEL = { x: 16, y: 176, size: 480 };
const SEQUENCER_POINTER_OFFSET = -90;
const SETTINGS_PANEL = { x: 120, y: 230, w: 784, h: 980 };

const KNCT4_INTRO_BUTTONS = [
  { id: "knct-intro-next", label: "Next", x: 374, y: 860, w: 276, h: 52, action: "knct-intro-next" },
  { id: "knct-intro-back", label: "Back", x: 40, y: 40, w: 120, h: 60, action: "knct-back-lobby" },
];

const KNCT4_HELP_BUTTONS = [
  { id: "knct-help-start", label: "Start Match", x: 372, y: 860, w: 280, h: 54, action: "knct-start-match" },
  { id: "knct-help-back", label: "Back", x: 40, y: 40, w: 120, h: 60, action: "knct-back-lobby" },
];

const KNCT4_COMPLETE_BUTTONS = [
  { id: "knct-complete-rematch", label: "Rematch", x: 350, y: 1240, w: 324, h: 70, action: "knct-reset-match" },
  { id: "knct-complete-lobby", label: "Lobby", x: 40, y: 40, w: 140, h: 70, action: "knct-back-lobby" },
];

const SEQUENCER_BUTTONS = [
  { id: "game-bias-minus", label: "Bias -1", x: 46, y: 674, w: 110, h: 110, action: "game-bias-minus" },
  { id: "game-bias-plus", label: "Bias +1", x: 146, y: 674, w: 110, h: 110, action: "game-bias-plus" },
  { id: "game-spin", label: "Start Sequence", x: 170, y: 664, w: 200, h: 120, action: "game-spin" },
  { id: "game-patch", label: "Patch", x: 360, y: 674, w: 80, h: 110, action: "game-patch" },
  { id: "game-abort", label: "Batch Lobby", x: 440, y: 674, w: 72, h: 110, action: "game-abort" },
];

const SEQUENCER_ACTIONS = [
  { id: "game-action-extract", label: "Extract", x: 346, y: 606, w: 150, h: 30, action: "game-action-extract" },
  { id: "game-action-vent", label: "Vent", x: 12, y: 606, w: 120, h: 30, action: "game-action-vent" },
  { id: "game-action-ghost", label: "Ghost", x: 138, y: 606, w: 120, h: 30, action: "game-action-ghost" },
  { id: "game-action-buffer", label: "Buffer", x: 264, y: 606, w: 120, h: 30, action: "game-action-buffer" },
  { id: "game-action-reroute", label: "Re-sequence", x: 470, y: 606, w: 120, h: 30, action: "game-action-reroute" },
];

const SLOT_BUTTONS = [
  { id: "slot-spin", label: "Spin", x: 860, y: 1730, w: 180, h: 200, action: "slot-spin" },
  { id: "slot-back", label: "Back", x: 100, y: 1730, w: 180, h: 200, action: "slot-back-lobby" },
  { id: "slot-bet-down", label: "Bet Down", x: 240, y: 1820, w: 80, h: 80, action: "slot-bet-down" },
  { id: "slot-bet-up", label: "Bet Up", x: 800, y: 1820, w: 80, h: 80, action: "slot-bet-up" },
];

const SLOT_REEL_WINDOW = { x: 178, y: 542, w: 760, h: 530, cols: 5, rows: 3 };

const SLOT_SYMBOLS = ["A", "K", "Q", "J", "T", "9", "CRYO", "HELIX", "VIRUS", "CORE", "WILD", "SCATTER", "ORB"];

const SLOT_PAYTABLE = {
  A: { 3: 2, 4: 6, 5: 12 },
  K: { 3: 2, 4: 6, 5: 12 },
  Q: { 3: 2, 4: 6, 5: 12 },
  J: { 3: 2, 4: 6, 5: 12 },
  T: { 3: 1, 4: 4, 5: 10 },
  9: { 3: 1, 4: 4, 5: 10 },
  CRYO: { 3: 6, 4: 18, 5: 80 },
  HELIX: { 3: 6, 4: 18, 5: 80 },
  VIRUS: { 3: 8, 4: 24, 5: 120 },
  CORE: { 3: 10, 4: 40, 5: 200 },
  WILD: { 3: 12, 4: 60, 5: 300 },
};

const SLOT_SCATTER_PAYS = { 3: 2, 4: 8, 5: 30 };

const SLOT_REELS = [
  ["A", "K", "Q", "J", "T", "9", "A", "K", "Q", "J", "T", "9", "CRYO", "HELIX", "VIRUS", "A", "K", "Q", "J", "T", "9", "WILD", "SCATTER"],
  ["A", "K", "Q", "J", "T", "9", "A", "K", "Q", "J", "T", "9", "CRYO", "HELIX", "VIRUS", "CORE", "A", "K", "Q", "J", "T", "WILD", "SCATTER"],
  ["A", "K", "Q", "J", "T", "9", "A", "K", "Q", "J", "T", "9", "CRYO", "HELIX", "VIRUS", "CORE", "A", "K", "Q", "J", "T", "WILD", "SCATTER", "ORB"],
  ["A", "K", "Q", "J", "T", "9", "A", "K", "Q", "J", "T", "9", "CRYO", "HELIX", "VIRUS", "CORE", "A", "K", "Q", "J", "T", "WILD", "SCATTER"],
  ["A", "K", "Q", "J", "T", "9", "A", "K", "Q", "J", "T", "9", "CRYO", "HELIX", "VIRUS", "CORE", "A", "K", "Q", "J", "T", "WILD", "SCATTER", "ORB"],
];

const SLOT_PAYLINES = [
  [1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0],
  [2, 2, 2, 2, 2],
  [0, 1, 2, 1, 0],
  [2, 1, 0, 1, 2],
  [0, 0, 1, 0, 0],
  [2, 2, 1, 2, 2],
  [1, 0, 0, 0, 1],
  [1, 2, 2, 2, 1],
  [0, 1, 1, 1, 0],
  [2, 1, 1, 1, 2],
  [1, 1, 0, 1, 1],
  [1, 1, 2, 1, 1],
  [0, 1, 0, 1, 0],
  [2, 1, 2, 1, 2],
  [0, 2, 0, 2, 0],
  [2, 0, 2, 0, 2],
  [1, 0, 1, 2, 1],
  [1, 2, 1, 0, 1],
  [0, 1, 2, 2, 2],
  [2, 1, 0, 0, 0],
  [0, 1, 0, 0, 0],
  [2, 1, 2, 2, 2],
  [0, 2, 2, 2, 0],
  [2, 0, 0, 0, 2],
  [1, 0, 1, 0, 1],
  [1, 2, 1, 2, 1],
  [0, 0, 2, 0, 0],
  [2, 2, 0, 2, 2],
  [0, 2, 1, 0, 2],
  [2, 0, 1, 2, 0],
  [1, 0, 2, 0, 1],
  [1, 2, 0, 2, 1],
  [0, 1, 2, 1, 1],
  [2, 1, 0, 1, 1],
  [1, 1, 2, 1, 0],
  [1, 1, 0, 1, 2],
  [0, 1, 1, 2, 2],
  [2, 1, 1, 0, 0],
  [0, 2, 1, 1, 0],
  [2, 0, 1, 1, 2],
  [1, 0, 0, 1, 2],
  [1, 2, 2, 1, 0],
  [0, 1, 0, 2, 2],
  [2, 1, 2, 0, 0],
  [0, 2, 1, 2, 0],
  [2, 0, 1, 0, 2],
  [1, 0, 2, 2, 1],
  [1, 2, 0, 0, 1],
  [0, 2, 0, 1, 2],
  [2, 0, 2, 1, 0],
];

const SEQUENCER_SECTORS = [
  { id: "mutagen-cryo", label: "Cryo Mutagen", type: "mutagen", delta: { stability: 20, contamination: 10 }, tags: ["CRYO"] },
  { id: "mutagen-rust", label: "Helix Rust", type: "mutagen", delta: { stability: 28, contamination: 18 }, tags: ["RUST"], burst: { chance: 0.2, delta: { stability: -12 } } },
  { id: "neural-link", label: "Neural Link", type: "neural", delta: { alarm: -8 }, tokens: 1, tags: ["NEURO"] },
  { id: "synth-heart", label: "Pulse Forge", type: "organ", delta: { stability: 6, contamination: 2 }, organ: "HEART" },
  { id: "synth-gills", label: "Deep Breather", type: "organ", delta: { contamination: -4 }, organ: "GILLS" },
  { id: "synth-bone", label: "Titanium Lace", type: "organ", delta: { stability: 4, alarm: 2 }, organ: "BONE" },
  { id: "anomaly-null", label: "Glitched Genome", type: "anomaly", delta: { stability: 35, alarm: 25 }, tags: ["NULL"] },
  { id: "jackpot", label: "Jackpot Surge", type: "jackpot", delta: { stability: 18, alarm: 8 } },
  { id: "contam-spike", label: "Contamination Spike", type: "hazard", delta: { contamination: 15, alarm: 5 } },
  { id: "stabilize", label: "Stability Burst", type: "stabilize", delta: { stability: 12, contamination: -4 } },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(fallback), ...parsed };
  } catch (_) {
    return structuredClone(fallback);
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

function createRng(seed) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    nextInt(bound) {
      return Math.floor(this.next() * bound);
    },
    getState() {
      return state;
    },
  };
}

function getDifficultyTuning(level) {
  return DIFFICULTY_TUNING[level] || DIFFICULTY_TUNING.STANDARD;
}

function pickWeighted(rng, items) {
  const total = items.reduce((sum, item) => sum + (item.weight || 1), 0);
  let roll = rng.next() * total;
  for (const item of items) {
    roll -= item.weight || 1;
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}

function useDebugFlag() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      setEnabled(params.get("debugLayout") === "1");
    } catch (_) {
      setEnabled(false);
    }
  }, []);
  return enabled;
}

function useSeedParam() {
  const [seed, setSeed] = useState(null);
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get("seed");
      if (raw === null) {
        setSeed(null);
        return;
      }
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) setSeed(parsed);
    } catch (_) {
      setSeed(null);
    }
  }, []);
  return seed;
}

function getPlateStyle(model) {
  const ratio = model.naturalWidth / model.naturalHeight;
  return {
    width: `min(100vw, calc(100vh * ${ratio}))`,
    height: `min(100vh, calc(100vw / ${ratio}))`,
  };
}

function usePlateMetrics(model) {
  const ref = useRef(null);
  const [metrics, setMetrics] = useState({ left: 0, top: 0, width: 0, height: 0, scale: 1 });

  useEffect(() => {
    if (!ref.current) return;
    const update = () => {
      const rect = ref.current.getBoundingClientRect();
      const scale = rect.width / model.naturalWidth;
      setMetrics({ left: rect.left, top: rect.top, width: rect.width, height: rect.height, scale });
    };
    update();
    const obs = new ResizeObserver(update);
    obs.observe(ref.current);
    window.addEventListener("resize", update);
    return () => {
      obs.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [model]);

  return [ref, metrics];
}

function screenToImage(clientX, clientY, metrics) {
  const x = (clientX - metrics.left) / metrics.scale;
  const y = (clientY - metrics.top) / metrics.scale;
  return { x, y };
}

function ScreenPlate({ model, children, alt, onPlatePointer, onPlateMove }) {
  const [plateRef, metrics] = usePlateMetrics(model);
  return (
    <div className="screen-root">
      <div
        className="plate-container"
        ref={plateRef}
        style={getPlateStyle(model)}
        onPointerMove={onPlateMove ? (event) => onPlateMove(event, metrics) : null}
      >
        <img className="plate-image" src={model.src} alt={alt} draggable="false" />
        <div
          className={`plate-hitlayer ${onPlatePointer ? "" : "plate-hitlayer--disabled"}`}
          onPointerDown={onPlatePointer ? (event) => onPlatePointer(event, metrics) : null}
          role="presentation"
        />
        {typeof children === "function" ? children(metrics) : children}
      </div>
    </div>
  );
}

function HitboxDebug({ boxes, metrics, debug }) {
  if (!debug) return null;
  return (
    <div className="hitbox-debug-layer">
      {boxes.map((box) => (
        <div
          key={box.id}
          className="plate-hit plate-hit--debug"
          style={{
            left: `${box.x * metrics.scale}px`,
            top: `${box.y * metrics.scale}px`,
            width: `${box.w * metrics.scale}px`,
            height: `${box.h * metrics.scale}px`,
          }}
        >
          <div className="hitbox-label">{box.id}</div>
        </div>
      ))}
    </div>
  );
}

function DebugPointer({ point, metrics, debug }) {
  if (!debug || !point || !metrics.scale) return null;
  return (
    <div
      className="debug-pointer"
      style={{
        left: `${point.x * metrics.scale}px`,
        top: `${point.y * metrics.scale}px`,
      }}
    />
  );
}

function PlateButton({ box, metrics, onPress, label, disabled, className, onDebugLog }) {
  if (!metrics.scale) return null;
  return (
    <button
      type="button"
      className={`plate-button ${className || ""}`}
      style={{
        left: `${box.x * metrics.scale}px`,
        top: `${box.y * metrics.scale}px`,
        width: `${box.w * metrics.scale}px`,
        height: `${box.h * metrics.scale}px`,
      }}
      aria-label={label || box.label}
      data-action={box.action}
      data-debug-id={box.id}
      disabled={disabled}
      onClick={(event) => {
        if (onDebugLog) {
          onDebugLog({
            id: box.id,
            action: box.action,
            clientX: event.clientX,
            clientY: event.clientY,
            box,
          });
        }
        onPress();
      }}
    />
  );
}

function createEmptyGrid(rows, cols) {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => 0));
}

function buildSlotGrid(stops) {
  const rows = 3;
  const reels = stops.map((stop, idx) => {
    const strip = SLOT_REELS[idx];
    const mid = strip[stop];
    const top = strip[(stop - 1 + strip.length) % strip.length];
    const bottom = strip[(stop + 1) % strip.length];
    return [top, mid, bottom];
  });
  const grid = Array.from({ length: rows }, (_, r) => reels.map((reel) => reel[r]));
  return grid;
}

function evaluateLineSymbols(lineSymbols) {
  let baseSymbol = null;
  for (const symbol of lineSymbols) {
    if (symbol !== "WILD") {
      baseSymbol = symbol;
      break;
    }
  }
  if (!baseSymbol) baseSymbol = "WILD";
  let count = 0;
  for (const symbol of lineSymbols) {
    if (symbol === baseSymbol || symbol === "WILD") count += 1;
    else break;
  }
  return { symbol: baseSymbol, count };
}

function evaluatePaylines(grid, betPerLine) {
  const lineWins = [];
  SLOT_PAYLINES.forEach((line, index) => {
    const symbols = line.map((row, reel) => grid[row][reel]);
    const { symbol, count } = evaluateLineSymbols(symbols);
    if (!SLOT_PAYTABLE[symbol] || count < 3) return;
    const payout = SLOT_PAYTABLE[symbol][count] * betPerLine;
    lineWins.push({ index, symbol, count, payout });
  });
  return lineWins;
}

function countScatters(grid) {
  return grid.flat().filter((symbol) => symbol === "SCATTER").length;
}

function countOrbs(grid) {
  return grid.flat().filter((symbol) => symbol === "ORB").length;
}

function injectOrbs(grid, rng, chance) {
  return grid.map((row) =>
    row.map((symbol) => {
      if (symbol === "WILD" || symbol === "SCATTER") return symbol;
      if (rng.next() < chance) return "ORB";
      return symbol;
    })
  );
}

function runHoldAndSpin(rng, startingOrbs, jackpots) {
  const rows = 3;
  const cols = 5;
  let grid = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => (startingOrbs[r]?.[c] ? startingOrbs[r][c] : null))
  );
  let respins = 3;
  let total = 0;
  const orbValues = [10, 15, 20, 25, 30, 40, 50, 75, 100, 125, 150];
  const jackpotValues = [
    { id: "mini", chance: 0.015 },
    { id: "minor", chance: 0.006 },
    { id: "major", chance: 0.002 },
    { id: "grand", chance: 0.0006 },
  ];

  while (respins > 0) {
    let filled = false;
    grid = grid.map((row) =>
      row.map((cell) => {
        if (cell !== null) return cell;
        if (rng.next() < 0.18) {
          filled = true;
          const jackpotPick = jackpotValues.find((jackpot) => rng.next() < jackpot.chance);
          if (jackpotPick) return { type: "jackpot", id: jackpotPick.id, value: jackpots[jackpotPick.id] };
          const value = orbValues[rng.nextInt(orbValues.length)];
          return { type: "orb", value };
        }
        return null;
      })
    );
    if (filled) respins = 3;
    else respins -= 1;
  }

  grid.flat().forEach((cell) => {
    if (!cell) return;
    if (cell.type === "jackpot") total += cell.value;
    if (cell.type === "orb") total += cell.value;
  });

  return { total, grid };
}

function App() {
  const [screen, setScreen] = useState("lobby");
  const [comingSoon, setComingSoon] = useState(null);
  const [hitboxDebug, setHitboxDebug] = useState(false);
  const [debugPointer, setDebugPointer] = useState(null);
  const [debugEvents, setDebugEvents] = useState([]);
  const [debugWarnings, setDebugWarnings] = useState([]);
  const showDebugTools = useDebugFlag();
  const seedParam = useSeedParam();

  const [runState, setRunState] = useState(() => loadJSON(STORAGE_KEYS.run, DEFAULT_RUN_STATE));
  const [knctState, setKnctState] = useState(() => loadJSON(STORAGE_KEYS.knct, DEFAULT_KNCT_STATE));
  const [slotState, setSlotState] = useState(() => loadJSON(STORAGE_KEYS.slot, DEFAULT_SLOT_STATE));
  const [settings, setSettings] = useState(() => loadJSON(STORAGE_KEYS.settings, DEFAULT_SETTINGS));
  const [storeState, setStoreState] = useState(() => loadJSON(STORAGE_KEYS.store, DEFAULT_STORE_STATE));

  const rngRef = useRef(createRng(seedParam ?? Date.now()));
  const spinTimerRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (seedParam !== null) rngRef.current = createRng(seedParam);
  }, [seedParam]);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.run, runState);
  }, [runState]);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.knct, knctState);
  }, [knctState]);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.slot, slotState);
  }, [slotState]);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    saveJSON(STORAGE_KEYS.store, storeState);
  }, [storeState]);

  useEffect(() => {
    if (slotState.grid) return;
    const rng = rngRef.current;
    const tuning = getDifficultyTuning(settings.difficulty);
    const stops = SLOT_REELS.map((strip) => rng.nextInt(strip.length));
    setSlotState((prev) => ({ ...prev, grid: buildSlotGrid(stops) }));
  }, [slotState.grid]);

  useEffect(() => {
    setRunState((prev) => ({ ...prev, maxCycles: settings.maxCycles }));
  }, [settings.maxCycles]);

  useEffect(() => {
    document.documentElement.style.setProperty("--ui-intensity", String(settings.uiIntensity));
  }, [settings.uiIntensity]);

  useEffect(() => {
    if (!hitboxDebug) {
      setDebugWarnings([]);
      return;
    }
    const raf = requestAnimationFrame(() => {
      const warnings = [];
      const minSize = 44;
      const nodes = Array.from(document.querySelectorAll("[data-debug-id]"));
      nodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        const rect = node.getBoundingClientRect();
        if (rect.width < minSize || rect.height < minSize) {
          warnings.push(`${node.dataset.debugId} below 44px (${Math.round(rect.width)}x${Math.round(rect.height)})`);
        }
        if (rect.right < 0 || rect.bottom < 0 || rect.left > window.innerWidth || rect.top > window.innerHeight) {
          warnings.push(`${node.dataset.debugId} off-screen`);
        }
      });
      setDebugWarnings(warnings.slice(0, 12));
    });
    return () => cancelAnimationFrame(raf);
  }, [hitboxDebug, screen, settings, slotState.isSpinning, runState.spinning]);

  useEffect(() => {
    document.body.classList.toggle("debug-layout", hitboxDebug);
  }, [hitboxDebug]);

  useEffect(() => {
    window.__XG__ = {
      runAction,
      getSnapshot: () => ({
        screen,
        runState,
        knctState,
        slotState,
        settings,
        storeState,
      }),
      setSmokeResults: () => {},
      setDebugOpen: () => {},
      setHitboxDebug: hookupHitboxDebug,
      settings,
    };
    return () => {
      if (window.__XG__) delete window.__XG__;
    };
  }, [screen, runState, knctState, slotState, settings]);

  useEffect(() => {
    window.onerror = function (msg, url, line, col) {
      try {
        console.error("UI_ERROR", msg, url, line, col);
      } catch (_) {}
    };
  }, []);

  useEffect(() => {
    if (!hitboxDebug) return;
    const handler = (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const id = target.getAttribute("data-debug-id");
      if (!id) return;
      const rect = target.getBoundingClientRect();
      logDebugEvent({
        id,
        action: target.getAttribute("data-action") || "dom-action",
        clientX: event.clientX,
        clientY: event.clientY,
        box: { x: rect.left, y: rect.top, w: rect.width, h: rect.height },
      });
    };
    document.addEventListener("click", handler, true);
    return () => document.removeEventListener("click", handler, true);
  }, [hitboxDebug]);

  function hookupHitboxDebug(value) {
    const enabled = typeof value === "boolean" ? value : false;
    setHitboxDebug(enabled);
    if (!enabled) {
      setDebugPointer(null);
      setDebugEvents([]);
      setDebugWarnings([]);
    }
  }

  function logRun(event) {
    setRunState((prev) => {
      const next = { ...prev };
      next.log = [{ t: event.t, detail: event.detail }, ...prev.log].slice(0, 40);
      return next;
    });
  }

  function applyDelta(delta, reason) {
    setRunState((prev) => {
      if (prev.over) return prev;
      const next = { ...prev };
      next.stability = clamp(prev.stability + (delta.stability || 0), 0, METER_LIMITS.stability);
      next.contamination = clamp(prev.contamination + (delta.contamination || 0), 0, METER_LIMITS.contamination);
      next.alarm = clamp(prev.alarm + (delta.alarm || 0), 0, METER_LIMITS.alarm);
      next.log = [{ t: reason, detail: delta }, ...prev.log].slice(0, 40);

      if (next.contamination >= 100) {
        next.over = true;
        next.result = "FAIL_CONTAMINATION";
      }
      if (next.alarm >= 100) {
        next.over = true;
        next.result = "FAIL_ALARM";
      }
      return next;
    });
  }

  function resetRun() {
    setRunState({ ...DEFAULT_RUN_STATE, maxCycles: settings.maxCycles });
  }

  function endRun(result) {
    setRunState((prev) => ({ ...prev, over: true, result }));
  }

  function startSequencer() {
    resetRun();
    setScreen("sequencer");
    setComingSoon(null);
  }

  function openScreen(next) {
    setScreen(next);
    setComingSoon(null);
  }

  function openComingSoon(label) {
    setComingSoon(label || "Coming Soon");
    setScreen("coming-soon");
  }

  function runAction(actionId, payload) {
    const handler = actionHandlers[actionId];
    if (handler) handler(payload || {});
  }

  function triggerHaptics(pattern) {
    if (!settings.haptics) return;
    if (navigator?.vibrate) navigator.vibrate(pattern);
  }

  function triggerSound(freq, duration = 0.08) {
    if (!settings.sound) return;
    try {
      if (!audioRef.current) {
        audioRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  }

  function logDebugEvent(entry) {
    setDebugEvents((prev) => [{ t: Date.now(), ...entry }, ...prev].slice(0, 8));
  }

  function handleDebugMove(event, metrics) {
    if (!hitboxDebug) return;
    const point = screenToImage(event.clientX, event.clientY, metrics);
    setDebugPointer({ x: point.x, y: point.y });
  }

  function sequencerSpin(force) {
    const now = Date.now();
    const durationMs = settings.reducedMotion ? 600 : 1600;
    setRunState((prev) => {
      if (prev.over || prev.spinning) return prev;
      if (prev.spinPhase !== SPIN_STATES.idle) return prev;
      if (!force && prev.phase !== "spin") return prev;
      const rng = rngRef.current;
      const baseSector = pickWeighted(rng, SEQUENCER_SECTORS);
      const baseIndex = SEQUENCER_SECTORS.findIndex((item) => item.id === baseSector.id);
      const biasShift = prev.biasOffset || 0;
      const biasedIndex = (baseIndex + biasShift + SEQUENCER_SECTORS.length) % SEQUENCER_SECTORS.length;
      const sectorIndex = biasedIndex;
      const spins = 4 + rng.nextInt(3);
      const sectorAngle = 360 / SEQUENCER_SECTORS.length;
      const targetAngle = prev.wheelAngle + spins * 360 + sectorIndex * sectorAngle + SEQUENCER_POINTER_OFFSET;
      return {
        ...prev,
        spinning: true,
        spinPhase: SPIN_STATES.spinning,
        phase: "spin",
        outcome: null,
        pendingSpin: {
          id: now,
          sectorIndex,
          targetAngle,
          durationMs,
        },
      };
    });
    triggerHaptics(30);
    triggerSound(220, 0.1);
    if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    spinTimerRef.current = setTimeout(() => {
      setRunState((prev) => (prev.spinning ? { ...prev, spinPhase: SPIN_STATES.stopping } : prev));
    }, Math.max(200, Math.floor(durationMs * 0.7)));
  }

  function resolveSequencerSpin(spinId) {
    const rng = rngRef.current;
    setRunState((prev) => {
      if (prev.over || !prev.pendingSpin) return prev;
      if (spinId && prev.pendingSpin.id !== spinId) return prev;
      const sector = SEQUENCER_SECTORS[prev.pendingSpin.sectorIndex] || SEQUENCER_SECTORS[0];
      const tuning = getDifficultyTuning(settings.difficulty);
      let delta = { ...sector.delta };
      let tokens = prev.tokens + (sector.tokens || 0);
      let tags = [...prev.tags, ...(sector.tags || [])];
      let organs = [...prev.organs];
      let logText = sector.label;

      if (sector.type === "organ" && sector.organ) {
        if (organs.length < 3) organs = [...organs, sector.organ];
      }

      if (sector.burst && rng.next() < sector.burst.chance * tuning.burst) {
        delta = { ...delta, ...sector.burst.delta };
        logText += " (Corruption Burst)";
      }

      const next = { ...prev };
      next.spinning = false;
      next.spinPhase = SPIN_STATES.result;
      next.wheelAngle = prev.pendingSpin.targetAngle % 360;
      next.pendingSpin = null;
      next.outcome = { id: sector.id, label: logText };
      next.tokens = tokens;
      next.tags = tags;
      next.organs = organs;
      next.phase = "action";
      next.biasOffset = 0;

      const applyEvent = (eventDelta, label) => {
        if (next.patchArmed) {
          next.patchArmed = false;
          next.log = [{ t: "Patch", detail: label }, ...next.log].slice(0, 40);
          return;
        }
        next.stability = clamp(next.stability + (eventDelta.stability || 0), 0, METER_LIMITS.stability);
        next.contamination = clamp(next.contamination + (eventDelta.contamination || 0), 0, METER_LIMITS.contamination);
        next.alarm = clamp(next.alarm + (eventDelta.alarm || 0), 0, METER_LIMITS.alarm);
        next.log = [{ t: label, detail: eventDelta }, ...next.log].slice(0, 40);
      };

      next.stability = clamp(next.stability + (delta.stability || 0), 0, METER_LIMITS.stability);
      next.contamination = clamp(next.contamination + (delta.contamination || 0), 0, METER_LIMITS.contamination);
      next.alarm = clamp(next.alarm + (delta.alarm || 0), 0, METER_LIMITS.alarm);
      next.log = [{ t: logText, detail: delta }, ...next.log].slice(0, 40);

      if (next.contamination >= 30 && rng.next() < 0.1 * tuning.events) {
        applyEvent({ stability: -10 }, "Spore Drift");
      }
      if (next.contamination >= 60) {
        applyEvent({ stability: 5, contamination: 8 }, "Biofilm Bloom");
      }
      if (next.alarm >= 60) {
        applyEvent({ alarm: 3 }, "Sentinel Warmup");
      }
      if (next.alarm >= 80 && next.tags.includes("NULL")) {
        applyEvent({ alarm: 10 }, "Sentinel Trace");
      }

      if (next.contamination >= 100) {
        next.over = true;
        next.result = "FAIL_CONTAMINATION";
      }
      if (next.alarm >= 100) {
        next.over = true;
        next.result = "FAIL_ALARM";
      }

      if (spinTimerRef.current) {
        clearTimeout(spinTimerRef.current);
        spinTimerRef.current = null;
      }
      return next;
    });
  }

  function sequencerAction(action) {
    if (runState.over) return;
    if (runState.spinning) return;
    if (runState.phase !== "action") return;

    if (action === "extract") {
      if (runState.stability >= 100 && runState.contamination < 100 && runState.alarm < 100) {
        endRun("SUCCESS_EXTRACT");
      } else {
        logRun({ t: "Extract", detail: "Extraction failed" });
      }
      return;
    }

    if (action === "vent") {
      applyDelta({ contamination: -18, alarm: 8 }, "Vent Chamber");
    }
    if (action === "ghost") {
      applyDelta({ alarm: -15, stability: -6 }, "Ghost Network");
    }
    if (action === "buffer") {
      const contam = runState.tags.includes("NEURO") ? 4 : 7;
      applyDelta({ stability: 10, contamination: contam }, "Synthesize Buffer");
    }
    if (action === "reroute") {
      if (runState.tokens < 1) {
        logRun({ t: "Re-sequence", detail: "No tokens" });
        return;
      }
      setRunState((prev) => ({
        ...prev,
        tokens: Math.max(0, prev.tokens - 1),
        spinPhase: SPIN_STATES.idle,
        outcome: null,
        phase: "spin",
      }));
      applyDelta({ contamination: 5 }, "Re-sequence" );
      setTimeout(() => sequencerSpin(true), 0);
      return;
    }

    setRunState((prev) => {
      const nextCycle = prev.cycle + 1;
      if (nextCycle > prev.maxCycles) {
        return { ...prev, over: true, result: "FAIL_CYCLE" };
      }
      return {
        ...prev,
        cycle: nextCycle,
        phase: "spin",
        spinPhase: SPIN_STATES.idle,
        outcome: null,
      };
    });
  }

  function applyBias(delta) {
    if (runState.spinning || runState.over) return;
    if (runState.tokens < 1) {
      logRun({ t: "Bias", detail: "No tokens" });
      return;
    }
    setRunState((prev) => ({
      ...prev,
      tokens: Math.max(0, prev.tokens - 1),
      biasOffset: clamp(prev.biasOffset + delta, -1, 1),
    }));
  }

  function usePatch() {
    if (runState.tokens < 1) {
      logRun({ t: "Patch", detail: "No tokens" });
      return;
    }
    setRunState((prev) => ({
      ...prev,
      tokens: Math.max(0, prev.tokens - 1),
      patchArmed: true,
    }));
  }

  function updateSettings(next) {
    setSettings((prev) => ({ ...prev, ...next }));
  }

  function resetSettings() {
    setSettings({ ...DEFAULT_SETTINGS });
  }

  function resetProgress() {
    setRunState({ ...DEFAULT_RUN_STATE, maxCycles: settings.maxCycles });
    setSlotState({ ...DEFAULT_SLOT_STATE });
    setStoreState({ ...DEFAULT_STORE_STATE });
  }

  function buyStoreItem(itemId) {
    const item = STORE_ITEMS.find((entry) => entry.id === itemId);
    if (!item) return;
    setStoreState((prev) => ({ ...prev, message: "" }));
    setSlotState((prevSlot) => {
      if (prevSlot.credits < item.price) {
        setStoreState((prev) => ({ ...prev, message: "Insufficient credits" }));
        return prevSlot;
      }
      setStoreState((prev) => ({
        ...prev,
        owned: { ...prev.owned, [item.id]: (prev.owned[item.id] || 0) + 1 },
        message: `${item.label} acquired`,
      }));
      setRunState((prevRun) => {
        const next = { ...prevRun };
        if (item.effect.tokens) next.tokens += item.effect.tokens;
        if (item.effect.stability) next.stability = clamp(next.stability + item.effect.stability, 0, METER_LIMITS.stability);
        if (item.effect.contamination) next.contamination = clamp(next.contamination + item.effect.contamination, 0, METER_LIMITS.contamination);
        if (item.effect.alarm) next.alarm = clamp(next.alarm + item.effect.alarm, 0, METER_LIMITS.alarm);
        if (item.effect.maxCycles) next.maxCycles = Math.min(20, next.maxCycles + item.effect.maxCycles);
        return next;
      });
      triggerHaptics([20, 40, 20]);
      return { ...prevSlot, credits: Math.max(0, prevSlot.credits - item.price) };
    });
  }

  function knctDrop(col) {
    setKnctState((prev) => {
      if (prev.winner) return prev;
      const next = { ...prev, board: prev.board.map((row) => row.slice()) };
      for (let row = KNCT4_GRID.rows - 1; row >= 0; row -= 1) {
        if (next.board[row][col] === 0) {
          next.board[row][col] = prev.player;
          next.player = prev.player === 1 ? 2 : 1;
          next.moves = prev.moves + 1;
          next.lastMove = { row, col };
          triggerHaptics(20);
          triggerSound(330, 0.06);
          applyDelta({ contamination: 1, alarm: 1 }, "KNXT-4 Move");
          const winner = checkKnct4Win(next.board, row, col, prev.player);
          if (winner) {
            next.winner = prev.player;
            next.message = `Player ${prev.player} wins!`;
          } else if (next.moves >= KNCT4_GRID.cols * KNCT4_GRID.rows) {
            next.winner = 3;
            next.message = "Board locked."
          } else {
            next.message = "";
          }
          return next;
        }
      }
      applyDelta({ contamination: 2 }, "Column Full");
      return { ...prev, message: "Column full" };
    });
  }

  function checkKnct4Win(board, row, col, player) {
    const directions = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1],
    ];
    for (const [dr, dc] of directions) {
      let count = 1;
      let r = row + dr;
      let c = col + dc;
      while (r >= 0 && r < KNCT4_GRID.rows && c >= 0 && c < KNCT4_GRID.cols && board[r][c] === player) {
        count += 1;
        r += dr;
        c += dc;
      }
      r = row - dr;
      c = col - dc;
      while (r >= 0 && r < KNCT4_GRID.rows && c >= 0 && c < KNCT4_GRID.cols && board[r][c] === player) {
        count += 1;
        r -= dr;
        c -= dc;
      }
      if (count >= 4) return true;
    }
    return false;
  }

  useEffect(() => {
    if (screen !== "knct4") return;
    if (knctState.winner === 1 || knctState.winner === 2) {
      applyDelta({ stability: 12, contamination: -6, alarm: -3 }, "KNXT-4 Win");
      setScreen("knct4-complete");
    }
    if (knctState.winner === 3) {
      applyDelta({ contamination: 4, alarm: 2 }, "KNXT-4 Draw");
      setScreen("knct4-complete");
    }
  }, [knctState.winner, screen]);

  function resetKnctMatch() {
    setKnctState({ ...DEFAULT_KNCT_STATE });
    setScreen("knct4");
  }

  function spinSlot() {
    if (slotState.isSpinning) return;
    const betPerLine = slotState.betPerLine;
    const totalBet = betPerLine * SLOT_PAYLINES.length;
    if (slotState.credits < totalBet) {
      setSlotState((prev) => ({ ...prev, lastMessage: "Insufficient credits" }));
      return;
    }

    setSlotState((prev) => ({ ...prev, isSpinning: true, credits: prev.credits - totalBet }));
    triggerHaptics(25);
    triggerSound(180, 0.1);
    const rng = rngRef.current;
    const spinFrames = [];
    const frameCount = settings.slotLiteMode ? 4 : 6;
    for (let i = 0; i < frameCount; i += 1) {
      spinFrames.push(
        Array.from({ length: 3 }, () =>
          Array.from({ length: 5 }, () => SLOT_SYMBOLS[rng.nextInt(SLOT_SYMBOLS.length)])
        )
      );
    }

    let frameIndex = 0;
    const frameDelay = settings.slotLiteMode ? 120 : 80;
    const interval = setInterval(() => {
      frameIndex += 1;
      setSlotState((prev) => ({ ...prev, grid: spinFrames[Math.min(frameIndex, spinFrames.length - 1)] }));
    }, frameDelay);

    setTimeout(() => {
      clearInterval(interval);
      const stops = SLOT_REELS.map((strip) => rng.nextInt(strip.length));
      let grid = buildSlotGrid(stops);
      grid = injectOrbs(grid, rng, Math.max(0.01, 0.05 + betPerLine * 0.002 + tuning.orbBoost));

      const lineWins = evaluatePaylines(grid, betPerLine);
      const lineWinTotal = lineWins.reduce((sum, win) => sum + win.payout, 0);
      const scatterCount = countScatters(grid);
      const scatterWin = scatterCount >= 3 ? SLOT_SCATTER_PAYS[scatterCount] * betPerLine : 0;
      const orbCount = countOrbs(grid);
      let bonusWin = 0;
      let message = lineWinTotal > 0 ? "Line wins" : "No line wins";

      let jackpots = { ...slotState.jackpots };
      jackpots.mini += Math.round(totalBet * 0.02);
      jackpots.minor += Math.round(totalBet * 0.01);
      jackpots.major += Math.round(totalBet * 0.005);
      jackpots.grand += Math.round(totalBet * 0.001);

      if (orbCount >= 6) {
        const orbGrid = grid.map((row) => row.map((symbol) => (symbol === "ORB" ? { type: "orb", value: 0 } : null)));
        const bonus = runHoldAndSpin(rng, orbGrid, jackpots);
        bonusWin = bonus.total;
        message = "Hold-and-Spin triggered";
      }

      const totalWin = lineWinTotal + scatterWin + bonusWin;
      setSlotState((prev) => ({
        ...prev,
        isSpinning: false,
        grid,
        lineWins,
        totalWin,
        lastMessage: message,
        credits: prev.credits + totalWin,
        jackpots,
      }));

      applyDelta({ contamination: 2, alarm: 1 }, "Slot Spin");
      if (totalWin > 0) {
        applyDelta({ stability: clamp(Math.round(totalWin / 15), 2, 18), contamination: -1 }, "Slot Win");
      } else {
        applyDelta({ contamination: 2 }, "Slot Miss");
      }
    }, settings.reducedMotion ? 450 : 900);
  }

  function actionHandlersFactory() {
    return {
      "lobby-start-sequencer": () => startSequencer(),
      "lobby-open-knct4": () => setScreen("knct4-intro"),
      "lobby-open-slot": () => openScreen("slot"),
      "lobby-open-store": () => openScreen("store"),
      "lobby-open-settings": () => openScreen("settings"),
      "mp-join-knct4": () => openComingSoon("Multiplayer KNXT-4"),
      "mp-join-race": () => openComingSoon("Sequencer Race"),
      "mp-lounge": () => openComingSoon("Multiplayer Lounge"),
      "mp-private": () => openComingSoon("Private Lobby"),
      "mp-private-2": () => openComingSoon("Private Lobby 2"),
      "mp-sports": () => openComingSoon("Sports Bay"),
      "knct-intro-next": () => setScreen("knct4-help"),
      "knct-start-match": () => setScreen("knct4"),
      "knct-drop": (payload) => knctDrop(payload.col),
      "knct-reset-match": () => resetKnctMatch(),
      "knct-back-lobby": () => openScreen("lobby"),
      "game-bias-minus": () => applyBias(-1),
      "game-bias-plus": () => applyBias(1),
      "game-spin": () => {
        if (runState.phase === "action" && runState.tokens > 0) {
          sequencerAction("reroute");
        } else if (runState.phase === "action") {
          logRun({ t: "Sequence", detail: "Choose an action first" });
        } else {
          sequencerSpin();
        }
      },
      "game-patch": () => usePatch(),
      "game-abort": () => openScreen("lobby"),
      "game-action-extract": () => sequencerAction("extract"),
      "game-action-vent": () => sequencerAction("vent"),
      "game-action-ghost": () => sequencerAction("ghost"),
      "game-action-buffer": () => sequencerAction("buffer"),
      "game-action-reroute": () => sequencerAction("reroute"),
      "game-continue": () =>
        setRunState((prev) => ({
          ...prev,
          spinPhase: SPIN_STATES.idle,
          outcome: null,
        })),
      "slot-spin": () => spinSlot(),
      "slot-back-lobby": () => openScreen("lobby"),
      "slot-bet-up": () =>
        setSlotState((prev) => (prev.isSpinning ? prev : { ...prev, betPerLine: Math.min(10, prev.betPerLine + 1) })),
      "slot-bet-down": () =>
        setSlotState((prev) => (prev.isSpinning ? prev : { ...prev, betPerLine: Math.max(1, prev.betPerLine - 1) })),
      "store-back-lobby": () => openScreen("lobby"),
      "store-buy": (payload) => buyStoreItem(payload.id),
      "settings-back-lobby": () => openScreen("lobby"),
      "settings-toggle-haptics": () => updateSettings({ haptics: !settings.haptics }),
      "settings-toggle-sound": () => updateSettings({ sound: !settings.sound }),
      "settings-toggle-reduced-motion": () => updateSettings({ reducedMotion: !settings.reducedMotion }),
      "settings-slot-lite": () => updateSettings({ slotLiteMode: !settings.slotLiteMode }),
      "settings-difficulty": (payload) => updateSettings({ difficulty: payload.value }),
      "settings-max-cycles": (payload) => updateSettings({ maxCycles: clamp(Number(payload.value || 12), 6, 20) }),
      "settings-ui-intensity": (payload) => updateSettings({ uiIntensity: clamp(Number(payload.value || 0.8), 0.4, 1) }),
      "settings-reset-progress": () => resetProgress(),
      "settings-reset-defaults": () => resetSettings(),
      "debug-hitbox-toggle": () => setHitboxDebug((v) => !v),
      "debug-set-contamination": (payload) =>
        setRunState((prev) => {
          const contamination = Number(payload.value || 0);
          const next = { ...prev, contamination };
          if (contamination >= 100) {
            next.over = true;
            next.result = "FAIL_CONTAMINATION";
          }
          return next;
        }),
      "debug-run-smoke": () => window.__XG_SMOKE__?.runSmokeTests?.(window.__XG__),
    };
  }

  const actionHandlers = actionHandlersFactory();

  function MeterHud() {
    return (
      <div className="hud">
        <div className="hud-row">STABILITY: {runState.stability}</div>
        <div className="hud-row">CONTAMINATION: {runState.contamination}</div>
        <div className="hud-row">ALARM: {runState.alarm}</div>
        <div className="hud-row">TOKENS: {runState.tokens}</div>
        <div className="hud-row">CYCLE: {runState.cycle}/{runState.maxCycles}</div>
      </div>
    );
  }

  function OutcomeLog() {
    const last = runState.log[0];
    return (
      <div className="hud-log">
        <div className="hud-log-title">SYSTEM LOG</div>
        <div className="hud-log-entry">{last ? `${last.t}` : "Awaiting input"}</div>
      </div>
    );
  }

  function RunOverlay() {
    if (!runState.over) return null;
    const resultLabel = {
      SUCCESS_EXTRACT: "Extraction Successful",
      FAIL_CONTAMINATION: "Containment Breach",
      FAIL_ALARM: "Blacksite Lockdown",
      FAIL_CYCLE: "Cycle Exhausted",
    }[runState.result] || "Run Ended";
    return (
      <div className="modal-overlay">
        <div className="modal-card">
          <div className="modal-title">{resultLabel}</div>
          <div className="modal-body">Stability {runState.stability} · Contamination {runState.contamination} · Alarm {runState.alarm}</div>
          <button className="modal-btn" type="button" onClick={() => resetRun()}>New Run</button>
          <button className="modal-btn" type="button" onClick={() => openScreen("lobby")}>Lobby</button>
        </div>
      </div>
    );
  }

  function LobbyScreen() {
    const model = SCREEN_MODELS.lobby;
    const hitboxes = [...LOBBY_BUTTONS, ...LOBBY_MP_BUTTONS];
    return (
      <ScreenPlate
        model={model}
        alt="Lobby"
        onPlateMove={hitboxDebug ? handleDebugMove : null}
      >
        {(metrics) => (
          <>
            <HitboxDebug boxes={hitboxes} metrics={metrics} debug={hitboxDebug} />
            <DebugPointer point={debugPointer} metrics={metrics} debug={hitboxDebug} />
            {hitboxes.map((box) => (
              <PlateButton
                key={box.id}
                box={box}
                metrics={metrics}
                onPress={() => runAction(box.action, box.payload)}
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            <MeterHud />
            <OutcomeLog />
            <RunOverlay />
          </>
        )}
      </ScreenPlate>
    );
  }

  function Knct4IntroScreen() {
    const model = SCREEN_MODELS.knct4Intro;
    const hitboxes = KNCT4_INTRO_BUTTONS;
    return (
      <ScreenPlate
        model={model}
        alt="KNXT-4 Intro"
        onPlateMove={hitboxDebug ? handleDebugMove : null}
      >
        {(metrics) => (
          <>
            <HitboxDebug boxes={hitboxes} metrics={metrics} debug={hitboxDebug} />
            <DebugPointer point={debugPointer} metrics={metrics} debug={hitboxDebug} />
            {hitboxes.map((box) => (
              <PlateButton
                key={box.id}
                box={box}
                metrics={metrics}
                onPress={() => runAction(box.action, box.payload)}
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            <MeterHud />
          </>
        )}
      </ScreenPlate>
    );
  }

  function Knct4HelpScreen() {
    const model = SCREEN_MODELS.knct4Help;
    const hitboxes = KNCT4_HELP_BUTTONS;
    return (
      <ScreenPlate
        model={model}
        alt="KNXT-4 Guide"
        onPlateMove={hitboxDebug ? handleDebugMove : null}
      >
        {(metrics) => (
          <>
            <HitboxDebug boxes={hitboxes} metrics={metrics} debug={hitboxDebug} />
            <DebugPointer point={debugPointer} metrics={metrics} debug={hitboxDebug} />
            {hitboxes.map((box) => (
              <PlateButton
                key={box.id}
                box={box}
                metrics={metrics}
                onPress={() => runAction(box.action, box.payload)}
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            <MeterHud />
          </>
        )}
      </ScreenPlate>
    );
  }

  function Knct4CompleteScreen() {
    const model = SCREEN_MODELS.knct4Complete;
    const hitboxes = KNCT4_COMPLETE_BUTTONS;
    return (
      <ScreenPlate
        model={model}
        alt="KNXT-4 Complete"
        onPlateMove={hitboxDebug ? handleDebugMove : null}
      >
        {(metrics) => (
          <>
            <HitboxDebug boxes={hitboxes} metrics={metrics} debug={hitboxDebug} />
            <DebugPointer point={debugPointer} metrics={metrics} debug={hitboxDebug} />
            {hitboxes.map((box) => (
              <PlateButton
                key={box.id}
                box={box}
                metrics={metrics}
                onPress={() => runAction(box.action, box.payload)}
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            <div className="knct-banner">{knctState.message || "Match complete"}</div>
            <MeterHud />
          </>
        )}
      </ScreenPlate>
    );
  }

  function Knct4Screen() {
    const model = SCREEN_MODELS.knct4;
    const hitboxes = [
      { id: "knct-back", label: "Back", x: 20, y: 20, w: 140, h: 70, action: "knct-back-lobby" },
      ...Array.from({ length: KNCT4_GRID.cols }).map((_, cIdx) => ({
        id: `knct-col-${cIdx}`,
        x: KNCT4_GRID.x + (KNCT4_GRID.w / KNCT4_GRID.cols) * cIdx,
        y: KNCT4_GRID.y,
        w: KNCT4_GRID.w / KNCT4_GRID.cols,
        h: KNCT4_GRID.h,
        action: "knct-drop",
        payload: { col: cIdx },
      })),
    ];

    return (
      <ScreenPlate
        model={model}
        alt="KNXT-4"
        onPlateMove={hitboxDebug ? handleDebugMove : null}
      >
        {(metrics) => (
          <>
            <HitboxDebug boxes={hitboxes} metrics={metrics} debug={hitboxDebug} />
            <DebugPointer point={debugPointer} metrics={metrics} debug={hitboxDebug} />
            {hitboxes.map((box) => (
              <PlateButton
                key={box.id}
                box={box}
                metrics={metrics}
                onPress={() => runAction(box.action, box.payload)}
                disabled={
                  box.action === "knct-drop" &&
                  (knctState.winner || knctState.board[0][box.payload.col] !== 0)
                }
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            <div className="knct-board">
              {knctState.board.map((row, rIdx) =>
                row.map((cell, cIdx) => {
                  if (!cell) return null;
                  const cellWidth = (KNCT4_GRID.w / KNCT4_GRID.cols) * metrics.scale;
                  const cellHeight = (KNCT4_GRID.h / KNCT4_GRID.rows) * metrics.scale;
                  const left = (KNCT4_GRID.x + cIdx * (KNCT4_GRID.w / KNCT4_GRID.cols)) * metrics.scale;
                  const top = (KNCT4_GRID.y + rIdx * (KNCT4_GRID.h / KNCT4_GRID.rows)) * metrics.scale;
                  return (
                    <img
                      key={`chip-${rIdx}-${cIdx}`}
                      className="knct-chip"
                      src={cell === 1 ? "./imgs/derived/chips/chip_green.png" : "./imgs/derived/chips/chip_pink.png"}
                      alt=""
                      style={{
                        width: `${cellWidth * 0.82}px`,
                        height: `${cellHeight * 0.82}px`,
                        left: `${left + cellWidth * 0.09}px`,
                        top: `${top + cellHeight * 0.09}px`,
                      }}
                    />
                  );
                })
              )}
            </div>
            {knctState.lastMove && (
              <div
                className="knct-last"
                style={{
                  left: `${(KNCT4_GRID.x + (KNCT4_GRID.w / KNCT4_GRID.cols) * knctState.lastMove.col) * metrics.scale}px`,
                  top: `${(KNCT4_GRID.y + (KNCT4_GRID.h / KNCT4_GRID.rows) * knctState.lastMove.row) * metrics.scale}px`,
                  width: `${(KNCT4_GRID.w / KNCT4_GRID.cols) * metrics.scale}px`,
                  height: `${(KNCT4_GRID.h / KNCT4_GRID.rows) * metrics.scale}px`,
                }}
              />
            )}
            {knctState.message && <div className="knct-message">{knctState.message}</div>}
            <MeterHud />
          </>
        )}
      </ScreenPlate>
    );
  }

  function SequencerScreen() {
    const model = SCREEN_MODELS.sequencer;
    const hitboxes = [...SEQUENCER_BUTTONS, ...SEQUENCER_ACTIONS];
    const wheelRef = useRef(null);

    useEffect(() => {
      if (!wheelRef.current) return;
      if (typeof gsap === "undefined") return;
      gsap.set(wheelRef.current, { rotation: runState.wheelAngle });
    }, [runState.wheelAngle]);

    useEffect(() => {
      if (!runState.spinning || !runState.pendingSpin || !wheelRef.current) return;
      const { targetAngle, durationMs, id } = runState.pendingSpin;
      if (typeof gsap === "undefined") {
        setTimeout(() => resolveSequencerSpin(id), durationMs);
        return;
      }
      gsap.killTweensOf(wheelRef.current);
      gsap.to(wheelRef.current, {
        rotation: targetAngle,
        duration: durationMs / 1000,
        ease: "power3.out",
        onComplete: () => resolveSequencerSpin(id),
      });
    }, [runState.spinning, runState.pendingSpin]);

    const statusLabel = runState.spinning
      ? runState.spinPhase === "stopping"
        ? "Stopping sequence..."
        : "Sequencing DNA..."
      : runState.outcome
        ? `Result: ${runState.outcome.label}`
        : "Awaiting sequence";

    return (
      <ScreenPlate
        model={model}
        alt="Sequencer"
        onPlateMove={hitboxDebug ? handleDebugMove : null}
      >
        {(metrics) => (
          <>
            <HitboxDebug boxes={hitboxes} metrics={metrics} debug={hitboxDebug} />
            <DebugPointer point={debugPointer} metrics={metrics} debug={hitboxDebug} />
            <div
              className="sequencer-wheel"
              style={{
                left: `${SEQUENCER_WHEEL.x * metrics.scale}px`,
                top: `${SEQUENCER_WHEEL.y * metrics.scale}px`,
                width: `${SEQUENCER_WHEEL.size * metrics.scale}px`,
                height: `${SEQUENCER_WHEEL.size * metrics.scale}px`,
              }}
            >
              <img ref={wheelRef} src="./imgs/derived/wheel/wheel_disk.png" alt="" />
            </div>
            {hitboxes.map((box) => (
              <PlateButton
                key={box.id}
                box={box}
                metrics={metrics}
                onPress={() => runAction(box.action, box.payload)}
                disabled={runState.spinning}
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            <div className={`sequencer-status ${runState.spinning ? "sequencer-status--spin" : ""}`}>
              {statusLabel}
            </div>
            {runState.spinPhase === SPIN_STATES.result && !runState.over && (
              <div className="sequencer-result">
                <div className="sequencer-result-title">SEQUENCE RESULT</div>
                <div className="sequencer-result-body">{runState.outcome?.label || "Result logged"}</div>
                <div className="sequencer-result-actions">
                  <button type="button" data-debug-id="sequencer-continue" onClick={() => runAction("game-continue")}>
                    Continue
                  </button>
                  <button type="button" data-debug-id="sequencer-lobby" onClick={() => runAction("game-abort")}>
                    Lobby
                  </button>
                </div>
              </div>
            )}
            <MeterHud />
            <OutcomeLog />
            <RunOverlay />
          </>
        )}
      </ScreenPlate>
    );
  }

  function SlotScreen() {
    const model = SCREEN_MODELS.slot;
    const hitboxes = SLOT_BUTTONS;
    return (
      <ScreenPlate
        model={model}
        alt="Slot"
        onPlateMove={hitboxDebug ? handleDebugMove : null}
      >
        {(metrics) => (
          <>
            <HitboxDebug boxes={hitboxes} metrics={metrics} debug={hitboxDebug} />
            <DebugPointer point={debugPointer} metrics={metrics} debug={hitboxDebug} />
            {hitboxes.map((box) => (
              <PlateButton
                key={box.id}
                box={box}
                metrics={metrics}
                onPress={() => runAction(box.action, box.payload)}
                disabled={slotState.isSpinning && box.action !== "slot-back-lobby"}
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            <div className="slot-hud">
              <div>CREDITS: {slotState.credits}</div>
              <div>BET/LINE: {slotState.betPerLine}</div>
              <div>WIN: {slotState.totalWin}</div>
              <div>{slotState.lastMessage}</div>
            </div>
            {slotState.grid && (
              <div
                className={`slot-grid ${slotState.isSpinning ? "slot-grid--spin" : ""}`}
                style={{
                  left: `${SLOT_REEL_WINDOW.x * metrics.scale}px`,
                  top: `${SLOT_REEL_WINDOW.y * metrics.scale}px`,
                  width: `${SLOT_REEL_WINDOW.w * metrics.scale}px`,
                  height: `${SLOT_REEL_WINDOW.h * metrics.scale}px`,
                }}
              >
                {slotState.grid.map((row, rIdx) =>
                  row.map((symbol, cIdx) => (
                    <div
                      key={`slot-${rIdx}-${cIdx}`}
                      className={`slot-cell slot-cell--${symbol}`}
                      style={{
                        width: `${(SLOT_REEL_WINDOW.w / SLOT_REEL_WINDOW.cols) * metrics.scale}px`,
                        height: `${(SLOT_REEL_WINDOW.h / SLOT_REEL_WINDOW.rows) * metrics.scale}px`,
                        left: `${(SLOT_REEL_WINDOW.w / SLOT_REEL_WINDOW.cols) * cIdx * metrics.scale}px`,
                        top: `${(SLOT_REEL_WINDOW.h / SLOT_REEL_WINDOW.rows) * rIdx * metrics.scale}px`,
                      }}
                    >
                      {symbol}
                    </div>
                  ))
                )}
              </div>
            )}
            <MeterHud />
            <RunOverlay />
          </>
        )}
      </ScreenPlate>
    );
  }

  function StoreScreen() {
    const model = SCREEN_MODELS.store;
    const hitboxes = [{ id: "store-back", label: "Back", x: 20, y: 20, w: 180, h: 80, action: "store-back-lobby" }];
    return (
      <ScreenPlate
        model={model}
        alt="Store"
        onPlateMove={hitboxDebug ? handleDebugMove : null}
      >
        {(metrics) => (
          <>
            <HitboxDebug boxes={hitboxes} metrics={metrics} debug={hitboxDebug} />
            <DebugPointer point={debugPointer} metrics={metrics} debug={hitboxDebug} />
            {hitboxes.map((box) => (
              <PlateButton
                key={box.id}
                box={box}
                metrics={metrics}
                onPress={() => runAction(box.action, box.payload)}
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            {STORE_ITEMS.map((item) => (
              <PlateButton
                key={item.id}
                box={{ ...item.box, id: item.id, label: item.label, action: "store-buy" }}
                metrics={metrics}
                className={`store-item ${storeState.owned[item.id] ? "store-item--owned" : ""}`}
                onPress={() => runAction("store-buy", { id: item.id })}
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            {STORE_ITEMS.map((item) => (
              <div
                key={`${item.id}-tag`}
                className="store-tag"
                style={{
                  left: `${item.box.x * metrics.scale}px`,
                  top: `${(item.box.y + item.box.h - 42) * metrics.scale}px`,
                  width: `${item.box.w * metrics.scale}px`,
                }}
              >
                <div className="store-tag-title">{item.label}</div>
                <div className="store-tag-price">{item.price} credits</div>
              </div>
            ))}
            <div className="store-hud">
              <div>Credits: {slotState.credits}</div>
              <div>{storeState.message || "Select a mutagen package to install."}</div>
            </div>
            <MeterHud />
          </>
        )}
      </ScreenPlate>
    );
  }

  function SettingsScreen() {
    const model = SCREEN_MODELS.settings;
    const hitboxes = [{ id: "settings-back", label: "Back", x: 20, y: 20, w: 180, h: 80, action: "settings-back-lobby" }];
    return (
      <ScreenPlate
        model={model}
        alt="Settings"
        onPlateMove={hitboxDebug ? handleDebugMove : null}
      >
        {(metrics) => (
          <>
            <HitboxDebug boxes={hitboxes} metrics={metrics} debug={hitboxDebug} />
            {hitboxes.map((box) => (
              <PlateButton
                key={box.id}
                box={box}
                metrics={metrics}
                onPress={() => runAction(box.action, box.payload)}
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            <div
              className="settings-panel"
              style={{
                left: `${SETTINGS_PANEL.x * metrics.scale}px`,
                top: `${SETTINGS_PANEL.y * metrics.scale}px`,
                width: `${SETTINGS_PANEL.w * metrics.scale}px`,
                height: `${SETTINGS_PANEL.h * metrics.scale}px`,
              }}
            >
              <div className="settings-title">LAB SETTINGS</div>
              <div className="settings-row">
                <div>Haptics</div>
                <button
                  type="button"
                  data-debug-id="settings-toggle-haptics"
                  onClick={() => runAction("settings-toggle-haptics")}
                >
                  {settings.haptics ? "On" : "Off"}
                </button>
              </div>
              <div className="settings-row">
                <div>Sound</div>
                <button
                  type="button"
                  data-debug-id="settings-toggle-sound"
                  onClick={() => runAction("settings-toggle-sound")}
                >
                  {settings.sound ? "On" : "Off"}
                </button>
              </div>
              <div className="settings-row">
                <div>Reduced Motion</div>
                <button
                  type="button"
                  data-debug-id="settings-toggle-reduced-motion"
                  onClick={() => runAction("settings-toggle-reduced-motion")}
                >
                  {settings.reducedMotion ? "On" : "Off"}
                </button>
              </div>
              <div className="settings-row">
                <div>Slot Lite Mode</div>
                <button
                  type="button"
                  data-debug-id="settings-slot-lite"
                  onClick={() => runAction("settings-slot-lite")}
                >
                  {settings.slotLiteMode ? "On" : "Off"}
                </button>
              </div>
              <div className="settings-row">
                <div>Difficulty</div>
                <div className="settings-button-row">
                  {["EASY", "STANDARD", "HARD"].map((level) => (
                    <button
                      key={level}
                      type="button"
                      data-debug-id={`settings-difficulty-${level}`}
                      className={settings.difficulty === level ? "active" : ""}
                      onClick={() => runAction("settings-difficulty", { value: level })}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
              <div className="settings-row">
                <div>Max Cycles: {settings.maxCycles}</div>
                <input
                  type="range"
                  min="6"
                  max="20"
                  value={settings.maxCycles}
                  data-debug-id="settings-max-cycles"
                  onChange={(event) => runAction("settings-max-cycles", { value: event.target.value })}
                />
              </div>
              <div className="settings-row">
                <div>UI Intensity: {settings.uiIntensity.toFixed(2)}</div>
                <input
                  type="range"
                  min="0.4"
                  max="1"
                  step="0.05"
                  value={settings.uiIntensity}
                  data-debug-id="settings-ui-intensity"
                  onChange={(event) => runAction("settings-ui-intensity", { value: event.target.value })}
                />
              </div>
              <div className="settings-row settings-actions">
                <button
                  type="button"
                  data-debug-id="settings-reset-defaults"
                  onClick={() => runAction("settings-reset-defaults")}
                >
                  Reset Defaults
                </button>
                <button
                  type="button"
                  data-debug-id="settings-reset-progress"
                  onClick={() => runAction("settings-reset-progress")}
                >
                  Reset Progress
                </button>
              </div>
            </div>
            <MeterHud />
          </>
        )}
      </ScreenPlate>
    );
  }

  function ComingSoonScreen() {
    const model = SCREEN_MODELS.lobby;
    const hitboxes = [{ id: "soon-back", label: "Back", x: 20, y: 20, w: 180, h: 80, action: "settings-back-lobby" }];
    return (
      <ScreenPlate model={model} alt="Coming Soon" onPlateMove={hitboxDebug ? handleDebugMove : null}>
        {(metrics) => (
          <>
            {hitboxes.map((box) => (
              <PlateButton
                key={box.id}
                box={box}
                metrics={metrics}
                onPress={() => openScreen("lobby")}
                onDebugLog={hitboxDebug ? logDebugEvent : null}
              />
            ))}
            <div className="coming-soon-card">
              <div className="coming-soon-title">COMING SOON</div>
              <div className="coming-soon-sub">{comingSoon || "Feature offline"}</div>
              <button type="button" data-debug-id="coming-soon-return" onClick={() => openScreen("lobby")}>
                Return to Lobby
              </button>
            </div>
          </>
        )}
      </ScreenPlate>
    );
  }

  return (
    <div className="app-shell">
      {screen === "lobby" && <LobbyScreen />}
      {screen === "sequencer" && <SequencerScreen />}
      {screen === "knct4-intro" && <Knct4IntroScreen />}
      {screen === "knct4-help" && <Knct4HelpScreen />}
      {screen === "knct4" && <Knct4Screen />}
      {screen === "knct4-complete" && <Knct4CompleteScreen />}
      {screen === "slot" && <SlotScreen />}
      {screen === "store" && <StoreScreen />}
      {screen === "settings" && <SettingsScreen />}
      {screen === "coming-soon" && <ComingSoonScreen />}

      {showDebugTools && (
        <div className="debug-overlay">
          <button className="debug-btn" type="button" onClick={() => runAction("debug-hitbox-toggle")}>Toggle Hitboxes</button>
          <button className="debug-btn" type="button" onClick={() => runAction("debug-run-smoke")}>Run Smoke</button>
        </div>
      )}

      {hitboxDebug && (
        <div className="debug-hud">
          <div>Viewport: {window.innerWidth}x{window.innerHeight}</div>
          <div>Pointer: {debugPointer ? `${Math.round(debugPointer.x)}, ${Math.round(debugPointer.y)}` : "—"}</div>
          {debugWarnings.length > 0 ? (
            <div className="debug-warnings">
              {debugWarnings.map((warn) => (
                <div key={warn}>{warn}</div>
              ))}
            </div>
          ) : (
            <div className="debug-ok">Hitboxes OK</div>
          )}
          <div className="debug-events">
            {debugEvents.map((evt) => (
              <div key={`${evt.t}-${evt.id}`}>
                {evt.id} → {evt.action} ({Math.round(evt.clientX)}, {Math.round(evt.clientY)})
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
