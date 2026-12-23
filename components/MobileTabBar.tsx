"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/types";
import { GridIcon, HomeIcon, LoginIcon, PlusIcon, SearchIcon, TicketIcon, UserIcon } from "./Icons";

/** Focused flows (details, booking, login, new listing) have their own bottom action bar, so the tabs step aside. */
const HIDDEN_ON = [/^\/parking\//, /^\/book\//, /^\/login/, /^\/dashboard\/listings\/new/];

const TABS = {
  guest: [
    { href: "/", label: "Home", Icon: HomeIcon },
    { href: "/search", label: "Find", Icon: SearchIcon },
    { href: "/login", label: "Log in", Icon: LoginIcon },
  ],
  user: [
    { href: "/search", label: "Find", Icon: SearchIcon },
    { href: "/bookings", label: "Bookings", Icon: TicketIcon },
    { href: "/account", label: "Account", Icon: UserIcon },
  ],
  owner: [
    { href: "/dashboard", label: "Dashboard", Icon: GridIcon },
    { href: "/dashboard/listings/new", label: "Add spot", Icon: PlusIcon },
    { href: "/account", label: "Account", Icon: UserIcon },
  ],
};

/** App-style bottom navigation, phones only (hidden from the sm breakpoint up). */
export default function MobileTabBar({ role }: { role: Role | null }) {
  const pathname = usePathname();
  if (HIDDEN_ON.some((r) => r.test(pathname))) return null;
  const tabs = TABS[role ?? "guest"];
  // The longest matching prefix wins, so "/dashboard/listings/new" highlights "Add spot", not "Dashboard".
  const activeHref = tabs
    .filter((t) => (t.href === "/" ? pathname === "/" : pathname === t.href || pathname.startsWith(t.href + "/")))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <>
      {/* spacer so page content never hides behind the bar */}
      <div className="h-[calc(4rem+env(safe-area-inset-bottom))] sm:hidden" aria-hidden />
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden" aria-label="Main">
        <ul className="grid h-16" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map(({ href, label, Icon }) => {
            const active = href === activeHref;
            return (
              <li key={href}>
                <Link href={href} aria-current={active ? "page" : undefined}
                  className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition active:scale-95 ${active ? "text-brand-600" : "text-slate-500"}`}>
                  <Icon className="size-6" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
