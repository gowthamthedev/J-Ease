"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useDeferredValue,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { useMounted, useResettableIndex } from "@/lib/hooks";
import { suggestSkills, type SkillDoc } from "@/lib/search";

type MenuBox = { top: number; left: number; width: number; maxHeight: number };

export function HeroSearch({ skills }: { skills: SkillDoc[] }) {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState<MenuBox | null>(null);
  const mounted = useMounted();
  const deferred = useDeferredValue(q);
  // Highlight resets to the first suggestion whenever the query changes.
  const [active, setActive] = useResettableIndex(deferred);
  const hits = useMemo(() => suggestSkills(deferred, skills, 7), [deferred, skills]);
  const show = open && hits.length > 0;

  useLayoutEffect(() => {
    // Hidden menus keep their last position; rendering is gated on `show`.
    if (!show) return;
    const place = () => {
      const el = inputRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const gap = 6;
      const spaceBelow = window.innerHeight - r.bottom - gap - 12;
      const spaceAbove = r.top - 12;
      const preferBelow = spaceBelow >= 180 || spaceBelow >= spaceAbove;
      const maxHeight = Math.min(280, Math.max(140, preferBelow ? spaceBelow : spaceAbove));
      setBox({
        top: preferBelow ? r.bottom + gap : Math.max(12, r.top - gap - maxHeight),
        left: r.left,
        width: r.width,
        maxHeight,
      });
    };
    place();
    window.addEventListener("resize", place);
    // Capture scroll from any parent (hero, main, window).
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [show, hits.length]);

  useEffect(() => {
    if (!show) return;
    const onPointer = (e: MouseEvent) => {
      const t = e.target as Node;
      if (rootRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [show]);

  function go(skill: SkillDoc) {
    setQ(skill.name);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(skill.name)}`);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    if (show && hits[active]) {
      e.preventDefault();
      go(hits[active]);
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!show) {
      if (e.key === "ArrowDown" && hits.length) setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % hits.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + hits.length) % hits.length);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const menu =
    mounted && show && box
      ? createPortal(
          <ul
            ref={menuRef}
            id={listId}
            role="listbox"
            style={
              {
                position: "fixed",
                top: box.top,
                left: box.left,
                width: box.width,
                maxHeight: box.maxHeight,
                zIndex: 200,
              } as CSSProperties
            }
            className="overflow-auto rounded-[var(--radius-panel)] border border-line bg-surface py-1.5 shadow-[0_24px_60px_-20px_rgb(13_20_70/0.55)] animate-pop-in dark:shadow-[0_24px_60px_-16px_rgb(0_0_0/0.75)]"
          >
            {hits.map((skill, i) => (
              <li key={skill.id} role="option" id={`${listId}-${skill.id}`} aria-selected={i === active}>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors",
                    i === active ? "bg-loom-50 text-ink" : "text-ink hover:bg-paper",
                  )}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(skill)}
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-lg",
                      i === active ? "bg-brand text-white" : "bg-loom-50 text-loom-600",
                    )}
                  >
                    <CategoryIcon category={skill.category} className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{skill.name}</span>
                    <span className="block truncate text-xs text-muted">{skill.category}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>,
          document.body,
        )
      : null;

  return (
    <form
      action="/search"
      onSubmit={onSubmit}
      className="peer relative z-50 mt-8 flex max-w-lg gap-2 animate-rise"
      style={{ animationDelay: "300ms" }}
      data-suggesting={show ? "true" : undefined}
    >
      <label htmlFor="hero-q" className="sr-only">
        What do you need help with?
      </label>
      <div ref={rootRef} className="group relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-loom-600" />
        <input
          ref={inputRef}
          id="hero-q"
          name="q"
          value={q}
          autoComplete="off"
          role="combobox"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={show ? `${listId}-${hits[active]?.id}` : undefined}
          placeholder="What do you need help with?"
          className="h-12 w-full rounded-[var(--radius-field)] border border-line bg-surface pl-10 pr-3 text-base shadow-[0_1px_2px_rgb(16_20_50/0.05),0_10px_30px_-18px_rgb(17_40_166/0.35)] transition-[border-color,box-shadow] duration-200 hover:border-loom-200 focus:border-loom-400 focus:outline-none focus:ring-4 focus:ring-loom-100"
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {menu}
      </div>
      <Button type="submit" size="lg">
        Search
      </Button>
    </form>
  );
}
