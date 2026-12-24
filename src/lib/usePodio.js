import { useCallback, useEffect, useRef, useState } from "react";
import { exchange, parseLink, sharedWorkout } from "./podio";

const KEY = "hsp-podio";
const RESYNC_MS = 30000;

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    const link = parseLink(v?.link ?? "");
    return { link, reading: link ? v.reading ?? null : null };
  } catch {
    return { link: null, reading: null };
  }
}

/** Keeps the link to Podio, and both summaries fresh. Null link: not linked. */
export function usePodio({ habit, week, ov, done, current }) {
  const [state, setState] = useState(load);
  const [failed, setFailed] = useState(false);
  const last = useRef(0);
  const { link } = state;
  const mine = habit && JSON.stringify(sharedWorkout({ habit, week, ov, done, current }));

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
  }, [state]);

  const sync = useCallback(async (to = link) => {
    last.current = Date.now();
    try {
      const reading = await exchange(to, JSON.parse(mine));
      setState((s) => (s.link === to ? { link: to, reading: reading ?? s.reading } : s));
      setFailed(false);
    } catch {
      setFailed(true); // offline, most likely: the next visit tries again
    }
  }, [link, mine]);

  // On opening, and whenever a workout is logged or the plan changes.
  useEffect(() => {
    if (!link || !mine) return undefined;
    const id = setTimeout(sync, 400);
    return () => clearTimeout(id);
  }, [link, mine, sync]);

  // Coming back from Podio.
  useEffect(() => {
    if (!link || !mine) return undefined;
    const check = () => {
      if (document.visibilityState === "visible" && Date.now() - last.current > RESYNC_MS) sync();
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [link, mine, sync]);

  /** Resolves to an error to show, or null once linked. */
  const connect = useCallback(async (text) => {
    const to = parseLink(text);
    if (!to) return "That isn't a Podio link. In Podio, open Settings and tap Link next to Sweat plan.";
    try {
      const reading = await exchange(to, JSON.parse(mine));
      setState({ link: to, reading });
      setFailed(false);
      return null;
    } catch {
      return "Couldn't reach Podio. Check your internet and try again.";
    }
  }, [mine]);

  const disconnect = useCallback(() => setState({ link: null, reading: null }), []);
  return { ...state, failed, connect, disconnect };
}
