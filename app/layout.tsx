import type { Metadata, Viewport } from "next";
import MobileTabBar from "@/components/MobileTabBar";
import Navbar from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ParkEZ – Book parking near you", template: "%s · ParkEZ" },
  description: "Find and book unused parking spaces in your neighbourhood, or earn from your own.",
  applicationName: "ParkEZ",
  appleWebApp: { capable: true, title: "ParkEZ", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // lets the tab bar sit above the iPhone home indicator via safe-area insets
  themeColor: "#1a62e0",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en">
      <body className="min-h-dvh overflow-x-clip bg-slate-50 font-sans text-slate-900 antialiased">
        <Navbar user={user} />
        <main className="mx-auto w-full max-w-6xl px-4 pb-10 pt-4 sm:px-6 sm:pb-16">{children}</main>
        <MobileTabBar role={user?.role ?? null} />
      </body>
    </html>
  );
}
