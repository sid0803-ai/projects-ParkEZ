import type { Metadata, Viewport } from "next";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ParkEZ – Book parking near you", template: "%s · ParkEZ" },
  description: "Find and book unused parking spaces in your neighbourhood, or earn from your own.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1a62e0" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-slate-50 font-sans text-slate-900 antialiased">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-4 sm:px-6">{children}</main>
      </body>
    </html>
  );
}
