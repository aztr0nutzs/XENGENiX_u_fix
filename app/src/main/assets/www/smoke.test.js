/* global window */

(function () {
  function log(message) {
    try { console.log(message); } catch (_) {}
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function waitFor(predicate, timeoutMs, stepMs) {
    const timeout = timeoutMs || 3000;
    const step = stepMs || 50;
    let elapsed = 0;
    return new Promise((resolve, reject) => {
      const tick = () => {
        try {
          if (predicate()) return resolve(true);
        } catch (_) {}
        elapsed += step;
        if (elapsed >= timeout) return reject(new Error("timeout"));
        setTimeout(tick, step);
      };
      tick();
    });
  }

  async function runSmokeTests(XG) {
    if (!XG) return;
    const results = [];
    const add = (name, pass, detail) => results.push({ name, pass, detail });
    const action = XG.runAction;
    const snap = () => XG.getSnapshot();

    try {
      await waitFor(() => snap().screen === "lobby", 3000);
      add("Start at Lobby", true, "Screen lobby.");
    } catch (err) {
      add("Start at Lobby", false, "Screen not lobby.");
    }

    action("lobby-start-sequencer");
    try {
      await waitFor(() => snap().screen === "sequencer", 3000);
      add("Lobby → Sequencer", true, "Sequencer screen opened.");
    } catch (err) {
      add("Lobby → Sequencer", false, "Sequencer screen not opened.");
    }

    const stableBefore = snap().runState.stability;
    action("game-spin");
    try {
      await waitFor(() => !snap().runState.spinning, 5000);
      const stableAfter = snap().runState.stability;
      add("Sequencer spin updates meters", stableAfter !== stableBefore, `Stability ${stableBefore} → ${stableAfter}.`);
    } catch (err) {
      add("Sequencer spin updates meters", false, "Spin did not resolve.");
    }

    action("game-abort");
    await waitFor(() => snap().screen === "lobby", 3000);

    action("lobby-open-knct4");
    await waitFor(() => snap().screen === "knct4-intro", 3000);
    action("knct-intro-next");
    await waitFor(() => snap().screen === "knct4-help", 3000);
    action("knct-start-match");
    await waitFor(() => snap().screen === "knct4", 3000);
    const movesBefore = snap().knctState.moves;
    action("knct-drop", { col: 0 });
    try {
      await waitFor(() => snap().knctState.moves > movesBefore, 2000);
      add("KNXT-4 drop updates state", true, "Move registered.");
    } catch (err) {
      add("KNXT-4 drop updates state", false, "Move not registered.");
    }
    action("knct-back-lobby");
    await waitFor(() => snap().screen === "lobby", 3000);

    action("lobby-open-slot");
    await waitFor(() => snap().screen === "slot", 3000);
    const contaminationBefore = snap().runState.contamination;
    action("slot-spin");
    try {
      await waitFor(() => !snap().slotState.isSpinning, 5000);
      const contaminationAfter = snap().runState.contamination;
      add("Slot spin updates meters", contaminationAfter !== contaminationBefore, `Contamination ${contaminationBefore} → ${contaminationAfter}.`);
    } catch (err) {
      add("Slot spin updates meters", false, "Slot spin did not resolve.");
    }
    action("slot-back-lobby");
    await waitFor(() => snap().screen === "lobby", 3000);

    action("debug-set-contamination", { value: 100 });
    await wait(100);
    add("Fail condition triggers", snap().runState.over === true, "Run over flag set.");

    XG.setSmokeResults(results);
    const passCount = results.filter((r) => r.pass).length;
    const failCount = results.length - passCount;
    log(`[SMOKE] PASS ${passCount} / FAIL ${failCount}`);
    results.forEach((r) => log(`[SMOKE] ${r.pass ? "PASS" : "FAIL"} - ${r.name}: ${r.detail}`));
  }

  window.__XG_SMOKE__ = { runSmokeTests };
})();
