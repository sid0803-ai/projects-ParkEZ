import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "./LogoutButton";
import Logo from "./Logo";

export default async function Navbar() {
  const user = await getCurrentUser();
  const links = !user
    ? [{ href: "/search", label: "Find parking" }]
    : user.role === "owner"
      ? [{ href: "/dashboard", label: "Dashboard" }, { href: "/dashboard/listings/new", label: "Add spot" }]
      : [{ href: "/search", label: "Find parking" }, { href: "/bookings", label: "My bookings" }];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-1 px-4 sm:gap-3 sm:px-6">
        <Link href="/" className="mr-auto" aria-label="ParkEZ home">
          <Logo />
        </Link>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
            {l.label}
          </Link>
        ))}
        {user ? <LogoutButton /> : <Link href="/login" className="btn btn-primary py-1.5">Log in</Link>}
      </nav>
    </header>
  );
}
