"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Role, UserDTO } from "@/lib/types";
import { postJson } from "@/lib/client";

export default function LoginForm({ next, defaultRole }: { next: string | null; defaultRole: Role }) {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>(defaultRole);
  const [isNewUser, setIsNewUser] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function sendOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    const res = await postJson<{ isNewUser: boolean; devOtp?: string }>("/api/auth/send-otp", { phone });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setIsNewUser(res.data.isNewUser);
    setDevOtp(res.data.devOtp ?? null);
    setStep("otp");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await postJson<{ user: UserDTO }>("/api/auth/verify-otp", { phone, otp, name, role });
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    router.replace(next ?? (res.data.user.role === "owner" ? "/dashboard" : "/search"));
    router.refresh();
  }

  if (step === "phone") {
    return (
      <form onSubmit={sendOtp} className="card mt-6 space-y-4 p-5">
        <div>
          <label htmlFor="phone" className="label">Mobile number</label>
          <div className="flex">
            <span className="flex items-center rounded-l-xl border border-r-0 border-slate-300 bg-slate-50 px-3 text-slate-600">+91</span>
            <input id="phone" className="input rounded-l-none" inputMode="numeric" autoComplete="tel-national" maxLength={10}
              placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} autoFocus required />
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn btn-primary btn-lg w-full" disabled={busy || phone.length !== 10}>
          {busy ? "Sending…" : "Send OTP"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={verify} className="card mt-6 space-y-4 p-5">
      <p className="text-sm text-slate-600">
        Code sent to <b>+91 {phone}</b>{" "}
        <button type="button" className="font-medium text-brand-600" onClick={() => { setStep("phone"); setOtp(""); }}>
          Change
        </button>
      </p>
      {devOtp && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Test mode: your OTP is <b className="tracking-widest">{devOtp}</b>
        </p>
      )}
      <div>
        <label htmlFor="otp" className="label">Enter 6-digit OTP</label>
        <input id="otp" className="input text-center text-xl tracking-[0.5em]" inputMode="numeric" autoComplete="one-time-code"
          maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} autoFocus required />
      </div>

      {isNewUser && (
        <>
          <div>
            <label htmlFor="name" className="label">Your name</label>
            <input id="name" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
          </div>
          <fieldset>
            <legend className="label">I want to</legend>
            <div className="grid grid-cols-2 gap-2">
              {([["user", "🚗 Park my vehicle"], ["owner", "🏠 Rent out my space"]] as const).map(([value, label]) => (
                <label key={value} className={`cursor-pointer rounded-xl border p-3 text-center text-sm font-medium ${role === value ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-300"}`}>
                  <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn btn-primary btn-lg w-full" disabled={busy || otp.length !== 6}>
        {busy ? "Verifying…" : isNewUser ? "Create account" : "Log in"}
      </button>
      <button type="button" className="w-full text-sm text-slate-500" onClick={() => sendOtp()} disabled={busy}>
        Didn&apos;t get it? Resend OTP
      </button>
    </form>
  );
}
