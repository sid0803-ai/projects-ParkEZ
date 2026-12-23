import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = { title: "Log in" };

/** Only allow same-site relative paths as the post-login destination. */
function safeNext(next: string | string[] | undefined) {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const user = await getCurrentUser();
  if (user) redirect(next ?? (user.role === "owner" ? "/dashboard" : "/search"));

  return (
    <div className="mx-auto max-w-sm py-8">
      <h1 className="text-2xl font-bold">Log in or sign up</h1>
      <p className="mt-1 text-sm text-slate-600">We&apos;ll send a one-time code to your mobile number.</p>
      <LoginForm next={next} defaultRole={sp.role === "owner" ? "owner" : "user"} />
    </div>
  );
}
