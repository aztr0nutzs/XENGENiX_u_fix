# UI Verification Matrix

| Scenario | Device/Size | Expected | Status | Notes |
| --- | --- | --- | --- | --- |
| Lobby renders | 1024×1536 ref | Matches xen_lobby.png | Pending | Image plate render. |
| Sequencer renders | 512×1050 ref | Matches xen_wheel.png | Pending | Wheel overlay + status. |
| KNXT-4 intro renders | 1024×1024 ref | Matches xen_knxt1.png | Pending | Next/back hitboxes align. |
| KNXT-4 help renders | 1024×1024 ref | Matches xen_knxt2.png | Pending | Start/back hitboxes align. |
| KNXT-4 renders | 1024×1024 ref | Matches xen_knxt4.png | Pending | Grid hitboxes align + chips. |
| KNXT-4 complete renders | 1024×1536 ref | Matches xen_knxt3.png | Pending | Rematch/lobby hitboxes align. |
| Slot renders | 1115×2440 ref | Matches xen_slot.png | Blocked | Slot image missing. |
| Slot reels visible | Any | Reels grid renders and animates | Pending | Seeded grid + spin frames. |
| Store renders | 1024×486 ref | Matches xen_store.png | Pending | Store item hitboxes. |
| Settings renders | 1024×1536 ref | Lobby plate + overlay panel | Pending | Settings panel + controls. |
| Coming Soon screen | Any | Message + return button | Pending | Trigger via MP buttons. |
| Hitbox alignment | Phone + tablet | Outlines match button bounds | Pending | Enable `?debugLayout=1`. |
| Debug logging | Any | Click log shows id/action | Pending | Debug HUD shows logs. |
| Cache freshness | Reinstall/run | No stale UI | Pending | Debug no-cache, release cache-bust. |
