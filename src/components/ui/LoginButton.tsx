"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isConfigured } from "@/lib/config";
import { setMode, startLogin } from "@/lib/auth";

/** "Login with ComplyNXT": signs in through the customer's own ERPNext site. */
export function LoginButton({ className = "btn-primary", label = "Login with ComplyNXT" }: { className?: string; label?: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const ready = isConfigured();

  async function go() {
    setBusy(true);
    if (ready) await startLogin();
    else router.push("/login");
  }

  return (
    <button type="button" onClick={go} disabled={busy} className={className}>
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M10 1.5 3.5 4v5.3c0 4 2.7 7.4 6.5 8.7 3.8-1.3 6.5-4.7 6.5-8.7V4L10 1.5Z" />
      </svg>
      {busy ? "Opening your ERPNext…" : label}
    </button>
  );
}

export function DemoButton({ className = "btn-ghost", label = "Explore the demo" }: { className?: string; label?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        setMode("demo");
        router.push("/app");
      }}
    >
      {label}
    </button>
  );
}
