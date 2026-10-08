export type RequestModePick = "IN_PERSON" | "ONLINE";

export type RewriteResult =
  | {
      ok: true;
      title: string;
      description: string;
      mode: RequestModePick;
      modeConfidence: number;
      modeReason: string;
      modeLocked: boolean;
    }
  | { ok: false; error: string };
