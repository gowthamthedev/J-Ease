import type { ReactNode } from "react";

/** Re-mounted on every navigation, so each page fades up gently as it arrives. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 animate-page-in flex-col">{children}</div>;
}
