import Link from "next/link";
import type { UserDTO } from "@/lib/types";
import LogoutButton from "./LogoutButton";
import Logo from "./Logo";

/**
 * Top bar. On phones it is just the brand (plus "Log in" for guests); navigation lives in the bottom
 * tab bar. From the sm breakpoint up it shows the full link set.
 */
export default function Navbar({ user }: { user: UserDTO | null }) {
  const links = !user
    ? [{ href: "/search", label: "Find parking" }]
    : user.role === "owner"
      ? [{ href: "/dashboard", label: "Dashboard" }, { href: "/dashboard/listings/new", label: "Add spot" }, { href: "/account", label: "Account" }]
      : [{ href: "/search", label: "Find parking" }, { href: "/bookings", label: "My bookings" }, { href: "/account", label: "Account" }];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="mr-auto" aria-label="ParkEZ home">
          <Logo />
        </Link>
        <div className="hidden items-center gap-1 sm:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              {l.label}
            </Link>
          ))}
          {user && <LogoutButton />}
        </div>
        {!user && <Link href="/login" className="btn btn-primary min-h-0 py-2">Log in</Link>}
      </nav>
    </header>
  );
}
