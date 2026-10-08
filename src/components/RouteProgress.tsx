"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Thin top progress strip during client navigations — starts on internal link
 * clicks / form submits, completes when the URL changes.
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
    const finish = () => {
      if (!active.current) return;
      active.current = false;
      clear();
      setProgress(1);
      timers.current.push(setTimeout(() => setVisible(false), 220));
      timers.current.push(setTimeout(() => setProgress(0), 480));
    };

    const start = () => {
      if (active.current) return;
      active.current = true;
      clear();
      setVisible(true);
      setProgress(0.12);
      [0.35, 0.58, 0.72, 0.82, 0.9].forEach((p, i) => {
        timers.current.push(setTimeout(() => setProgress(p), 120 + i * 320));
      });
      timers.current.push(setTimeout(finish, 10000));
    };

    (window as unknown as { __jeaseFinishProgress?: () => void }).__jeaseFinishProgress = finish;

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      let url: URL;
      try {
        url = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;
      if (url.pathname.startsWith("/api/")) return; // OAuth + other redirects — full navigation
      if (url.pathname === location.pathname && url.search === location.search) return;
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

  useEffect(() => {
    (window as unknown as { __jeaseFinishProgress?: () => void }).__jeaseFinishProgress?.();
  }, [pathname, search]);

  return (
    <div className="route-progress" aria-hidden>
      <div
        className="route-progress__bar"
        style={{ transform: `scaleX(${progress})`, opacity: visible ? 1 : 0 }}
      />
    </div>
  );
}
