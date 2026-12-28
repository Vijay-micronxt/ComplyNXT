import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Shell } from "@/components/app/Shell";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function AppLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
