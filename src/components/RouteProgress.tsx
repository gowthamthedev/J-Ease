"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * A thin woven progress strip at the top of the page during navigation. It starts on
 * internal link clicks and form submissions, creeps forward while the next page loads,
 * and completes when the URL changes.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const active = useRef(false);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    const start = () => {
      if (active.current) return;
      active.current = true;
      clear();
      setVisible(true);
      setProgress(0.08);
      [0.3, 0.55, 0.72, 0.84, 0.9].forEach((p, i) => timers.current.push(setTimeout(() => setProgress(p), 180 + i * 450)));
      // Never hang: finish after 12 s even if nothing changed (e.g. a download link).
      timers.current.push(setTimeout(() => finish(), 12000));
    };
    const finish = () => {
      if (!active.current) return;
      active.current = false;
      clear();
      setProgress(1);
      timers.current.push(setTimeout(() => setVisible(false), 380));
      timers.current.push(setTimeout(() => setProgress(0), 760));
    };
    (window as unknown as { __jeaseFinishProgress?: () => void }).__jeaseFinishProgress = finish;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page or #hash
      start();
    };
    const onSubmit = (e: SubmitEvent) => {
      if (!e.defaultPrevented) start();
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit);
      clear();
    };
  }, []);

  // The URL changed: the new page is here.
  useEffect(() => {
    (window as unknown as { __jeaseFinishProgress?: () => void }).__jeaseFinishProgress?.();
  }, [pathname, search]);

  return (
    <div className="route-progress" aria-hidden>
      <div className="route-progress__bar" style={{ transform: `scaleX(${progress})`, opacity: visible ? 1 : 0 }} />
    </div>
  );
}
