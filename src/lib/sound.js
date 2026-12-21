import { useEffect } from "react";

let ac = null;

/** Call from a tap handler so mobile browsers allow sound. */
export function unlockAudio() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    ac.resume?.();
  } catch { /* no audio */ }
}

export function beep(freq, dur) {
  try {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = freq;
    o.connect(g);
    g.connect(ac.destination);
    g.gain.setValueAtTime(0.2, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.start();
    o.stop(ac.currentTime + dur);
  } catch { /* ignore */ }
}

export const buzz = (ms) => {
  try { navigator.vibrate?.(ms); } catch { /* ignore */ }
};

/** Keep the screen awake while `on`, re-acquiring after the tab comes back. */
export function useWakeLock(on) {
  useEffect(() => {
    if (!on || !navigator.wakeLock) return;
    let lock = null, alive = true;
    const get = async () => {
      if (lock || document.visibilityState !== "visible") return;
      try {
        const l = await navigator.wakeLock.request("screen");
        if (!alive) { l.release().catch(() => {}); return; }
        lock = l;
        l.addEventListener("release", () => { if (lock === l) lock = null; });
      } catch { lock = null; }
    };
    get();
    document.addEventListener("visibilitychange", get);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", get);
      lock?.release().catch(() => {});
    };
  }, [on]);
}
