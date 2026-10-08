"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { format, isToday } from "date-fns";
import { MessageCircle, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type Message = { id: string; body: string; senderId: string; senderName: string; createdAt: string };

const POLL_MS = 3000;

export function ChatPanel({
  requestId,
  meId,
  otherName,
  initial,
  readOnly = false,
}: {
  requestId: string;
  meId: string;
  otherName: string;
  initial: Message[];
  readOnly?: boolean;
}) {
  const [messages, setMessages] = useState(initial);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();
  const listRef = useRef<HTMLOListElement>(null);
  const lastAt = useRef(initial.at(-1)?.createdAt);

  const append = (incoming: Message[]) =>
    setMessages((prev) => {
      const seen = new Set(prev.map((m) => m.id));
      const fresh = incoming.filter((m) => !seen.has(m.id));
      if (fresh.length === 0) return prev;
      lastAt.current = fresh.at(-1)!.createdAt;
      return [...prev, ...fresh];
    });

  // Poll for new messages while the tab is visible.
  useEffect(() => {
    let stopped = false;
    const tick = async () => {
      if (document.hidden) return;
      try {
        const qs = lastAt.current ? `?after=${encodeURIComponent(lastAt.current)}` : "";
        const res = await fetch(`/api/requests/${requestId}/messages${qs}`, { cache: "no-store" });
        if (res.ok && !stopped) append((await res.json()).messages);
      } catch {
        // Network blips are fine; the next poll catches up.
      }
    };
    const timer = setInterval(tick, POLL_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [requestId]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setError(undefined);
    try {
      const res = await fetch(`/api/requests/${requestId}/messages`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Message not sent.");
      append([data.message]);
      setDraft("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Message not sent. Try again.");
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  }

  const firstName = otherName.split(" ")[0];

  return (
    <section id="chat" className="flex flex-col rounded-[var(--radius-panel)] border border-line bg-surface">
      <header className="flex items-center gap-2 border-b border-line px-5 py-3">
        <MessageCircle className="size-4 text-loom-600" />
        <h2 className="font-semibold">Chat with {firstName}</h2>
        <span className="ml-auto text-xs text-muted">Updates every few seconds</span>
      </header>

      <ol ref={listRef} className="flex max-h-96 min-h-40 flex-col gap-2 overflow-y-auto px-5 py-4" aria-live="polite">
        {messages.length === 0 && (
          <li className="m-auto text-center text-sm text-muted">
            No messages yet. Say hi and agree on the exact place and time.
          </li>
        )}
        {messages.map((m) => {
          const mine = m.senderId === meId;
          const at = new Date(m.createdAt);
          return (
            <li key={m.id} className={cn("flex max-w-[80%] animate-pop-in flex-col", mine ? "origin-bottom-right items-end self-end" : "origin-bottom-left items-start self-start")}>
              <span
                className={cn(
                  "whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm",
                  mine ? "rounded-br-md bg-brand text-white" : "rounded-bl-md bg-paper text-ink",
                )}
              >
                {m.body}
              </span>
              <span className="mt-0.5 px-1 text-[11px] text-muted">
                {mine ? "You" : m.senderName.split(" ")[0]}, {format(at, isToday(at) ? "h:mm a" : "d MMM, h:mm a")}
              </span>
            </li>
          );
        })}
      </ol>

      {readOnly ? (
        <p className="border-t border-line px-5 py-3 text-sm text-muted">This chat is closed.</p>
      ) : (
        <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
          <label htmlFor="chat-input" className="sr-only">
            Message {firstName}
          </label>
          <textarea
            id="chat-input"
            rows={1}
            value={draft}
            maxLength={1000}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={`Message ${firstName}…`}
            className="max-h-32 min-h-10 flex-1 resize-none rounded-[var(--radius-field)] border border-line px-3 py-2 text-sm focus:border-loom-400 focus:outline-none focus:ring-2 focus:ring-loom-100"
          />
          <Button type="submit" disabled={sending || !draft.trim()} aria-label="Send message">
            <SendHorizontal className="size-4" />
          </Button>
        </form>
      )}
      {error && <p className="px-5 pb-3 text-sm text-chili-500">{error}</p>}
    </section>
  );
}
