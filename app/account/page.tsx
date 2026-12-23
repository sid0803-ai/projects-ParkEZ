import type { Metadata } from "next";
import Link from "next/link";
import { VerifiedBadge } from "@/components/Badges";
import LogoutButton from "@/components/LogoutButton";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireUser("/account");
  const links =
    user.role === "owner"
      ? [
          { href: "/dashboard", label: "Dashboard", hint: "Bookings and earnings" },
          { href: "/dashboard/listings/new", label: "Add a parking spot", hint: "List another space" },
        ]
      : [
          { href: "/bookings", label: "My bookings", hint: "Upcoming and past" },
          { href: "/search", label: "Find parking", hint: "Spots near you" },
        ];

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <div className="card flex items-center gap-4 p-5">
        <div className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-100 text-2xl font-bold text-brand-700">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold">{user.name}</h1>
          <p className="text-slate-600">+91 {user.phone}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {user.isVerified && <VerifiedBadge label="Phone verified" />}
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              {user.role === "owner" ? "Space owner" : "Parker"}
            </span>
          </div>
        </div>
      </div>

      <nav className="card divide-y divide-slate-100">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="flex min-h-14 items-center justify-between gap-3 px-5 py-3 active:bg-slate-50">
            <span>
              <span className="block font-medium">{l.label}</span>
              <span className="block text-sm text-slate-500">{l.hint}</span>
            </span>
            <span className="text-slate-400" aria-hidden>›</span>
          </Link>
        ))}
      </nav>

      <LogoutButton variant="full" />
    </div>
  );
}
