"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { finishLogin } from "@/lib/auth";

export function Callback() {
  const router = useRouter();
  const ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; // the code can be used only once
    ran.current = true;
    const q = new URLSearchParams(window.location.search);
    finishLogin(q.get("code"), q.get("state"), q.get("error"))
      .then((next) => router.replace(next))
      .catch((e: Error) => {
        sessionStorage.setItem("complynxt.error", e.message);
        router.replace("/login");
      });
  }, [router]);
  return <p>Signing you in…</p>;
}
