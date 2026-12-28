import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "ComplyNXT: DPDP readiness for your ERPNext", template: "%s · ComplyNXT" },
  description:
    "ComplyNXT checks how your ERPNext site handles personal data under India's DPDP Act, shows what to fix first, and keeps the records you need: consent, requests, breaches and outside services.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
