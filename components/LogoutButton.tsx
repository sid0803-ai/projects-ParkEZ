"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton({ variant = "link" }: { variant?: "link" | "full" }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className={variant === "full" ? "btn btn-danger w-full" : "rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100"}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
    >
      {busy ? "Logging out…" : "Log out"}
    </button>
  );
}
