import { useEffect, useRef } from "react";
import { FIG, register, unregister } from "../lib/figures";

/** Animated stick figure. Poses are written straight to the SVG by the shared loop, not through React. */
export default function Figure({ name, className = "fbox" }) {
  const svg = useRef(null);
  const el = useRef({});
  const F = FIG[name] || FIG.rest;
  const far = F.v === "s" ? "far" : undefined;

  useEffect(() => {
    const o = { key: FIG[name] ? name : "rest", el: { ...el.current }, inPlayer: !!svg.current.closest(".pl"), vis: true };
    register(o);
    let io;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(([e]) => { o.vis = e.isIntersecting; });
      io.observe(svg.current);
    }
    return () => { unregister(o); io?.disconnect(); };
  }, [name]);

  const r = (k) => (e) => { el.current[k] = e; };
  return (
    <div className={className} aria-hidden="true">
      <svg ref={svg} viewBox="0 -12 100 108" className="fig">
        <line className="gnd" x1="8" x2="92" y1="95" y2="95" />
        <polyline ref={r("fl")} className={far} />
        <polyline ref={r("fa")} className={far} />
        <polyline ref={r("t")} />
        <circle ref={r("hd")} className="hd" r="6.5" />
        <polyline ref={r("nl")} />
        <polyline ref={r("na")} />
        {F.w && <circle ref={r("wt")} className="wt" r={F.w === "h" ? 5.5 : 4.5} />}
      </svg>
    </div>
  );
}
