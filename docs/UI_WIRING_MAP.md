# UI Wiring Map

## Entry Points
- WebView URL: https://appassets.androidplatform.net/assets/www/index.html
- Entry HTML: app/src/main/assets/www/index.html
- App routing root: React app in app/src/main/assets/www/script.js

## Routes / Views
| Route/State | View File | Mount Point | Notes |
| --- | --- | --- | --- |
| lobby | app/src/main/assets/www/script.js | #root | Image-plate lobby with hitboxes aligned to xen_lobby.png. |
| sequencer | app/src/main/assets/www/script.js | #root | Sequencer wheel image xen_wheel.png with hitboxes. |
| knct4-intro | app/src/main/assets/www/script.js | #root | Intro screen xen_knxt1.png with Next/Back hitboxes. |
| knct4-help | app/src/main/assets/www/script.js | #root | Help screen xen_knxt2.png with Start/Back hitboxes. |
| knct4 | app/src/main/assets/www/script.js | #root | Connect-4 image xen_knxt4.png with grid hitboxes. |
| knct4-complete | app/src/main/assets/www/script.js | #root | Completion screen xen_knxt3.png with Rematch/Lobby hitboxes. |
| slot | app/src/main/assets/www/script.js | #root | Slot image xen_slot.png with spin/back/bet hitboxes. |
| store | app/src/main/assets/www/script.js | #root | Store image xen_store.png with back hitbox. |
| settings | app/src/main/assets/www/script.js | #root | Settings overlay panel on lobby plate with live controls. |
| coming-soon | app/src/main/assets/www/script.js | #root | Lobby plate overlay with message + return button. |

## Components
| Component | File | Props/State | Notes |
| --- | --- | --- | --- |
| ScreenPlate | app/src/main/assets/www/script.js | model, children | Maintains exact aspect ratio for image plate. |
| PlateButton | app/src/main/assets/www/script.js | box, metrics | Real button overlay aligned to image coordinates. |
| HitboxDebug | app/src/main/assets/www/script.js | boxes, metrics | Debug hitbox outlines + labels. |
| DebugPointer | app/src/main/assets/www/script.js | point, metrics | Debug pointer indicator. |

## Handlers
| Handler | Defined In | Bound In | Trigger | Notes |
| --- | --- | --- | --- | --- |
| runAction | app/src/main/assets/www/script.js | App | data-action / onClick | Central action dispatcher. |
| actionHandlers | app/src/main/assets/www/script.js | App | Hitboxes | Routes to lobby targets and mode actions. |
| knctDrop | app/src/main/assets/www/script.js | Knct4Screen | Grid hitboxes | Drops chips in column. |
| buyStoreItem | app/src/main/assets/www/script.js | StoreScreen | store-buy | Applies item effects + deducts credits. |
| updateSettings | app/src/main/assets/www/script.js | SettingsScreen | settings-* | Persists settings state. |

## Assets
| Asset | Reference Location | Resolved Path | Status |
| --- | --- | --- | --- |
| xen_lobby.png | Lobby screen | app/src/main/assets/www/imgs/xen_lobby.png | OK |
| xen_knxt4.png | Connect-4 screen | app/src/main/assets/www/imgs/xen_knxt4.png | OK |
| xen_knxt1.png | KNXT-4 intro | app/src/main/assets/www/imgs/xen_knxt1.png | OK |
| xen_knxt2.png | KNXT-4 help | app/src/main/assets/www/imgs/xen_knxt2.png | OK |
| xen_knxt3.png | KNXT-4 complete | app/src/main/assets/www/imgs/xen_knxt3.png | OK |
| xen_slot.png | Slot screen | app/src/main/assets/www/imgs/xen_slot.png | Missing |
| xen_wheel.png | Sequencer screen | app/src/main/assets/www/imgs/xen_wheel.png | OK |
| xen_store.png | Store screen | app/src/main/assets/www/imgs/xen_store.png | OK |

## Hitbox Map (Image-Space Coordinates)

All hitboxes are defined in image pixel coordinates and scaled by `ScreenPlate` metrics.

### Lobby
- Sequencer: `LOBBY_BUTTONS[0]` → x:642 y:335 w:364 h:110 → `lobby-start-sequencer`
- KNXT‑4: `LOBBY_BUTTONS[1]` → x:642 y:466 w:364 h:109 → `lobby-open-knct4`
- Slot: `LOBBY_BUTTONS[2]` → x:642 y:594 w:364 h:112 → `lobby-open-slot`
- Store: `LOBBY_BUTTONS[3]` → x:642 y:720 w:364 h:102 → `lobby-open-store`
- Settings: `LOBBY_BUTTONS[4]` → x:642 y:838 w:364 h:102 → `lobby-open-settings`
- Multiplayer Bay: `LOBBY_MP_BUTTONS[]` → x:58/214/372/530/688/846 y:1124 w:148 h:128 → `mp-*`

### Sequencer
- Spin/Bias/Patch/Abort: `SEQUENCER_BUTTONS[]` → see array in `script.js`
- Actions row: `SEQUENCER_ACTIONS[]` → see array in `script.js`
- Result actions: `sequencer-continue`, `sequencer-lobby` (DOM buttons)

### KNXT‑4
- Back: x:20 y:20 w:140 h:70 → `knct-back-lobby`
- Columns: `KNCT4_GRID` → x:170 y:340 w:684 h:500 cols:7 rows:6 → `knct-drop` per column
- Complete screen: `KNCT4_COMPLETE_BUTTONS[]` → `knct-reset-match`, `knct-back-lobby`

### Slot
- Spin/Back/Bet: `SLOT_BUTTONS[]` → see array in `script.js`
- Reel window: `SLOT_REEL_WINDOW` → x:178 y:542 w:760 h:530

### Store
- Back: x:20 y:20 w:180 h:80 → `store-back-lobby`
- Store items: `STORE_ITEMS[]` → x/y/w/h per item → `store-buy`

### Settings
- Back: x:20 y:20 w:180 h:80 → `settings-back-lobby`
- Panel controls: DOM buttons/inputs with `data-debug-id` (see SettingsScreen in `script.js`)

### Coming Soon
- Back: x:20 y:20 w:180 h:80 → return to lobby
- Return button: `coming-soon-return` (DOM button)
