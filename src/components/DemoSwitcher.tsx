"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { loginAs } from "@/actions/auth";

type Persona = { email: string; name: string; role: string };

export function DemoSwitcher({ personas, currentEmail }: { personas: Persona[]; currentEmail?: string }) {
  const pathname = usePathname();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form ref={formRef} action={loginAs} className="flex min-w-0 items-center">
      <input type="hidden" name="next" value={pathname.startsWith("/login") || pathname.startsWith("/signup") ? "/dashboard" : pathname} />
      <label className="sr-only" htmlFor="demo-persona">
        Log in as a demo user
      </label>
      <select
        id="demo-persona"
        name="email"
        value={personas.some((p) => p.email === currentEmail) ? currentEmail : ""}
        onChange={() => formRef.current?.requestSubmit()}
        className="h-8 w-full max-w-[8.5rem] truncate rounded-full border border-dashed border-turmeric-500 bg-turmeric-50 pl-3 pr-7 text-xs font-medium text-turmeric-700 focus:outline-none sm:max-w-[15rem]"
      >
        <option value="" disabled>
          Demo: log in as…
        </option>
        {personas.map((p) => (
          <option key={p.email} value={p.email}>
            {p.name} ({p.role})
          </option>
        ))}
      </select>
    </form>
  );
}
