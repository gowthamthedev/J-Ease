"use client";

import { Check, Search, X } from "lucide-react";
import {
  useDeferredValue,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { CategoryIcon } from "@/components/CategoryIcon";
import { cn } from "@/lib/cn";
import { useMounted, useResettableIndex } from "@/lib/hooks";
import { suggestSkills, type SkillDoc } from "@/lib/search";

function useIsMobile(breakpoint = 640) {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const sync = () => setMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [breakpoint]);
  return mobile;
}

type MenuBox = { top?: number; bottom?: number; left: number; width: number; maxHeight: number };

export function SkillSearchField({
  skills,
  name = "skillId",
  id = "skillId",
  defaultSkillId = "",
  onSkillChange,
}: {
  skills: SkillDoc[];
  name?: string;
  id?: string;
  defaultSkillId?: string;
  onSkillChange?: (skill: SkillDoc | null) => void;
}) {
  const listId = useId();
  const mobile = useIsMobile();
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sheetInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const initial = skills.find((s) => s.id === defaultSkillId) ?? null;
  const [selected, setSelected] = useState<SkillDoc | null>(initial);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const mounted = useMounted();
  const [box, setBox] = useState<MenuBox | null>(null);
  const deferred = useDeferredValue(q);
  // Highlight resets to the first item whenever the query or category changes.
  const [active, setActive] = useResettableIndex(`${deferred}|${category ?? ""}`);

  const categories = useMemo(
    () => [...new Set(skills.map((s) => s.category))].sort((a, b) => a.localeCompare(b)),
    [skills],
  );

  const hits = useMemo(() => {
    const trimmed = deferred.trim();
    if (trimmed) {
      const found = suggestSkills(trimmed, skills, 12);
      return category ? found.filter((s) => s.category === category) : found;
    }
    if (category) return skills.filter((s) => s.category === category);
    return [];
  }, [deferred, skills, category]);

  const showMenu = open && !selected;


  useEffect(() => {
    if (!showMenu) return;
    const t = window.setTimeout(() => (mobile ? sheetInputRef : inputRef).current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [showMenu, mobile]);

  useLayoutEffect(() => {
    // Hidden menus keep their last position; rendering is gated on `showMenu`.
    if (!showMenu || mobile) return;
    const place = () => {
      const el = anchorRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const gap = 8;
      const spaceBelow = window.innerHeight - r.bottom - gap - 12;
      const spaceAbove = r.top - 12;
      const flip = spaceBelow < 220 && spaceAbove > spaceBelow;
      const maxHeight = Math.min(360, Math.max(200, flip ? spaceAbove : spaceBelow));
      setBox({
        top: flip ? undefined : r.bottom + gap,
        bottom: flip ? window.innerHeight - r.top + gap : undefined,
        left: r.left,
        width: r.width,
        maxHeight,
      });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [showMenu, mobile, hits.length, category]);

  useEffect(() => {
    if (!showMenu || mobile) return;
    const onPointer = (e: MouseEvent) => {
      const t = e.target as Node;
      if (anchorRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [showMenu, mobile]);

  useEffect(() => {
    if (!showMenu) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showMenu]);

  function pick(skill: SkillDoc) {
    setSelected(skill);
    onSkillChange?.(skill);
    setQ("");
    setCategory(null);
    setOpen(false);
  }

  function clear() {
    setSelected(null);
    onSkillChange?.(null);
    setQ("");
    setCategory(null);
    setOpen(true);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!hits.length) {
      if (e.key === "ArrowDown") setOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % hits.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + hits.length) % hits.length);
    } else if (e.key === "Enter" && hits[active]) {
      e.preventDefault();
      pick(hits[active]);
    }
  }

  const emptyHint = !deferred.trim() && !category;

  const chip = (label: string, activeChip: boolean, onClick: () => void, icon?: string) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors",
        activeChip
          ? "bg-brand text-white"
          : "bg-paper text-muted ring-1 ring-inset ring-line hover:text-ink hover:ring-loom-200",
      )}
    >
      {icon && <CategoryIcon category={icon} className="size-3.5" />}
      {label}
    </button>
  );

  const categoryHeader = (
    <div className="shrink-0 border-b border-line bg-surface">
      <div className="flex gap-1.5 overflow-x-auto px-3 py-2.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {chip("All", !category, () => setCategory(null))}
        {categories.map((c) => chip(c, category === c, () => setCategory((prev) => (prev === c ? null : c)), c))}
      </div>
    </div>
  );

  const resultList = (
    <ul id={listId} role="listbox" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 py-1.5">
      {emptyHint && (
        <li className="px-3 py-6 text-center text-sm text-muted">
          Type what you need — <span className="text-ink">guitar</span>, <span className="text-ink">fan repair</span>,{" "}
          <span className="text-ink">resume</span> — or pick a category above.
        </li>
      )}
      {!emptyHint && hits.length === 0 && (
        <li className="px-3 py-6 text-center text-sm text-muted">No skills match that. Try another word.</li>
      )}
      {hits.map((skill, i) => (
        <li key={skill.id} role="option" aria-selected={i === active} id={`${listId}-${skill.id}`}>
          <button
            type="button"
            className={cn(
              "flex w-full items-center gap-3 rounded-[var(--radius-field)] px-2.5 py-2.5 text-left transition-colors",
              i === active ? "bg-loom-50 text-ink" : "text-ink hover:bg-paper",
            )}
            onMouseEnter={() => setActive(i)}
            onClick={() => pick(skill)}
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
            {selected?.id === skill.id && <Check className="size-4 shrink-0 text-loom-600" />}
          </button>
        </li>
      ))}
    </ul>
  );

  const desktopMenu =
    mounted && showMenu && !mobile && box
      ? createPortal(
          <div
            ref={menuRef}
            style={
              {
                position: "fixed",
                top: box.top,
                bottom: box.bottom,
                left: box.left,
                width: box.width,
                maxHeight: box.maxHeight,
                zIndex: 200,
              } as CSSProperties
            }
            className="flex flex-col overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface shadow-[0_24px_60px_-20px_rgb(13_20_70/0.5)] animate-pop-in dark:shadow-[0_24px_60px_-16px_rgb(0_0_0/0.75)]"
          >
            {categoryHeader}
            {resultList}
          </div>,
          document.body,
        )
      : null;

  const mobileSheet =
    mounted && showMenu && mobile
      ? createPortal(
          <div className="fixed inset-0 z-[200] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label="Choose a skill">
            <button type="button" className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" aria-label="Close" onClick={() => setOpen(false)} />
            <div className="relative flex max-h-[88vh] flex-col overflow-hidden rounded-t-[1.25rem] border border-line border-b-0 bg-surface shadow-[0_-16px_48px_-20px_rgb(0_0_0/0.45)] animate-slide-up">
              <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-line" />
              <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-2 pt-3">
                <p className="font-display text-lg font-bold text-ink">What do you need?</p>
                <button
                  type="button"
                  className="flex size-9 items-center justify-center rounded-full bg-paper text-muted hover:text-ink"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="shrink-0 px-4 pb-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                  <input
                    ref={sheetInputRef}
                    value={q}
                    autoComplete="off"
                    placeholder="guitar, fan repair, resume…"
                    className="h-11 w-full rounded-[var(--radius-field)] border border-line bg-surface pl-10 pr-10 text-base text-ink shadow-[inset_0_1px_1px_rgb(16_20_50/0.04)] placeholder:text-muted/70 focus:border-loom-400 focus:outline-none focus:ring-4 focus:ring-loom-100"
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={onKeyDown}
                  />
                  {(q || category) && (
                    <button
                      type="button"
                      aria-label="Clear"
                      className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:bg-paper hover:text-ink"
                      onClick={() => {
                        setQ("");
                        setCategory(null);
                        sheetInputRef.current?.focus();
                      }}
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>
              </div>
              {categoryHeader}
              {resultList}
              <div className="shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]" />
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div ref={anchorRef} className="relative">
      {/* Not type=hidden so the browser can still enforce required. */}
      <input
        name={name}
        value={selected?.id ?? ""}
        required
        readOnly
        tabIndex={-1}
        aria-hidden
        className="pointer-events-none absolute h-px w-px opacity-0"
        onChange={() => {}}
      />

      {selected ? (
        <div className="flex items-center gap-3 rounded-[var(--radius-field)] border border-loom-200 bg-loom-50/80 px-3 py-2.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand text-white">
            <CategoryIcon category={selected.category} className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-ink">{selected.name}</p>
            <p className="truncate text-xs text-muted">{selected.category}</p>
          </div>
          <button
            type="button"
            onClick={clear}
            className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-field)] border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-loom-200"
          >
            Change
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            ref={inputRef}
            id={id}
            value={q}
            autoComplete="off"
            role="combobox"
            aria-expanded={showMenu}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={hits[active] ? `${listId}-${hits[active].id}` : undefined}
            placeholder="Search skills — guitar, stitching…"
            className="h-11 w-full rounded-[var(--radius-field)] border border-line bg-surface pl-10 pr-3 text-sm text-ink shadow-[inset_0_1px_1px_rgb(16_20_50/0.04)] transition-[border-color,box-shadow] placeholder:text-muted/70 hover:border-loom-200 focus:border-loom-400 focus:outline-none focus:ring-4 focus:ring-loom-100"
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onKeyDown={onKeyDown}
            readOnly={mobile}
            inputMode={mobile ? "none" : "search"}
          />
        </div>
      )}

      {desktopMenu}
      {mobileSheet}
    </div>
  );
}
