"use client";

import { useEffect, useState } from "react";

const TYPE_MS = 55;
const DELETE_MS = 28;
const HOLD_MS = 1900;
const FIRST_HOLD_MS = 3200; // let the page (and first-visit splash) settle before the first change

/**
 * Hero headline whose ending types itself out, pauses, deletes and moves to the next
 * phrase. The first phrase is server-rendered, the space is reserved for the longest
 * phrase (no layout shift), screen readers get one static sentence, and reduced
 * motion keeps the first phrase still.
 */
export function TypedHeadline({ lead, phrases, className }: { lead: string; phrases: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(phrases[0]);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || phrases.length < 2) return;
    let timer: ReturnType<typeof setTimeout>;
    let i = 0;
    let text = phrases[0];
    let phase: "hold" | "delete" | "type" = "hold";

    const step = () => {
      if (document.hidden) {
        timer = setTimeout(step, 400);
        return;
      }
      if (phase === "hold") {
        phase = "delete";
        setTyping(true);
        timer = setTimeout(step, DELETE_MS);
      } else if (phase === "delete") {
        text = text.slice(0, -1);
        setShown(text);
        if (text.length === 0) {
          i = (i + 1) % phrases.length;
          setIndex(i);
          phase = "type";
          timer = setTimeout(step, 260);
        } else timer = setTimeout(step, DELETE_MS);
      } else {
        const target = phrases[i];
        text = target.slice(0, text.length + 1);
        setShown(text);
        if (text === target) {
          phase = "hold";
          setTyping(false);
          timer = setTimeout(step, HOLD_MS);
        } else timer = setTimeout(step, TYPE_MS + Math.random() * 45); // a little human rhythm
      }
    };
    timer = setTimeout(step, FIRST_HOLD_MS);
    return () => clearTimeout(timer);
  }, [phrases]);

  const longest = phrases.reduce((a, b) => (b.length > a.length ? b : a), "");

  return (
    <h1 className={className} aria-label={`${lead} ${phrases[0]}`}>
      <span aria-hidden>
        {lead}{" "}
        {/* Every phrase sits invisibly in the same grid cell, so the box is always as big as the longest one. */}
        <span className="inline-grid align-bottom">
          {phrases.map((p) => (
            <span key={p} className="invisible col-start-1 row-start-1">
              {p}
            </span>
          ))}
          <span className="invisible col-start-1 row-start-1">{longest}</span>
          <span className="col-start-1 row-start-1" data-phrase={index}>
            <span className="typed-gradient">{shown}</span>
            <span className={typing ? "typed-caret typed-caret--solid" : "typed-caret"} />
          </span>
        </span>
      </span>
    </h1>
  );
}
