import type { ReactNode } from "react";
import { act } from "@/actions/requests";
import { Button } from "@/components/ui/Button";
import type { RequestAction } from "@/lib/requestMachine";

/** A one-button form that runs a request lifecycle action. */
export function ActionButton({
  requestId,
  action,
  providerId,
  variant = "primary",
  size = "md",
  children,
}: {
  requestId: string;
  action: Exclude<RequestAction, "REVIEW" | "ENDORSE">;
  providerId?: string;
  variant?: "primary" | "secondary" | "danger" | "ghost" | "accent";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}) {
  return (
    <form action={act}>
      <input type="hidden" name="requestId" value={requestId} />
      <input type="hidden" name="action" value={action} />
      {providerId && <input type="hidden" name="providerId" value={providerId} />}
      <Button type="submit" variant={variant} size={size}>
        {children}
      </Button>
    </form>
  );
}
