"use client";

import { useEffect, useState } from "react";
import { config, isConfigured } from "@/lib/config";
import { DemoButton, LoginButton } from "@/components/ui/LoginButton";

export function LoginPanel() {
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const e = sessionStorage.getItem("complynxt.error");
    sessionStorage.removeItem("complynxt.error");
    // Read once after the page mounts: sessionStorage doesn't exist while the page is prerendered.
    if (e) queueMicrotask(() => setError(e));
  }, []);
  const host = config.erpnextUrl.replace(/^https?:\/\//, "");

  return (
    <div className="card w-full max-w-md p-8">
      <h1 className="text-2xl font-bold tracking-tight">Log in</h1>
      <p className="mt-2 text-sm text-ink-700">
        ComplyNXT signs you in through your company&apos;s ERPNext. You&apos;ll enter your usual ERPNext email and password there, then come
        straight back.
      </p>
      {error && <div className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-bad">{error}</div>}
      {isConfigured() ? (
        <>
          <LoginButton className="btn-primary mt-6 w-full py-3" />
          <p className="mt-3 text-center text-xs text-ink-500">Your site: {host}</p>
        </>
      ) : (
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-ink-700">
          <div className="font-semibold text-warn">Not connected to an ERPNext site yet</div>
          This copy of ComplyNXT has no site set up. Whoever hosts it sets <code>NEXT_PUBLIC_ERPNEXT_URL</code> and{" "}
          <code>NEXT_PUBLIC_OAUTH_CLIENT_ID</code> (see the README). You can still explore the demo.
        </div>
      )}
      <div className="my-6 flex items-center gap-3 text-xs text-ink-300">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>
      <DemoButton className="btn-ghost w-full py-3" label="Explore the demo with sample data" />
      <p className="mt-6 text-xs text-ink-500">
        Only users with the DPDP Owner, DPDP Auditor or System Manager role on your site can see DPDP data.
      </p>
    </div>
  );
}
