"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { LoginButton } from "@/components/ui/LoginButton";

const LINKS = [
  ["Features", "#features"],
  ["Readiness check", "#check"],
  ["Industries", "#industries"],
  ["How it works", "#how"],
  ["FAQ", "#faq"],
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`sticky top-0 z-40 border-b bg-white/90 backdrop-blur transition ${scrolled ? "border-line shadow-card" : "border-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-5">
        <Link href="/" aria-label="ComplyNXT home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-ink-700 lg:flex">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} className="hover:text-brand-600">
              {label}
            </a>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-3 sm:flex">
          <a href="#contact" className="btn-ghost">
            Get started
          </a>
          <LoginButton />
        </div>
        <button className="ml-auto rounded-md p-2 text-ink-700 sm:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden>
            <path d="M3 5h14v2H3V5Zm0 4h14v2H3V9Zm0 4h14v2H3v-2Z" />
          </svg>
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-white px-5 py-4 sm:hidden">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-ink-700">
              {label}
            </a>
          ))}
          <LoginButton className="btn-primary mt-3 w-full" />
        </div>
      )}
    </header>
  );
}
