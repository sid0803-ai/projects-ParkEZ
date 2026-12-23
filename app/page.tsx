import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

const steps = [
  { n: 1, title: "Find a spot", text: "See verified parking spaces near you with clear hourly prices." },
  { n: 2, title: "Pick your time", text: "Choose when you arrive and how long you'll stay." },
  { n: 3, title: "Pay & park", text: "Pay securely and get an instant booking confirmation." },
];

export default async function LandingPage() {
  const user = await getCurrentUser();
  const ownerHref = user?.role === "owner" ? "/dashboard/listings/new" : "/login?role=owner";

  return (
    <div className="space-y-14 py-6">
      <section className="rounded-3xl bg-gradient-to-br from-brand-600 to-brand-900 px-6 py-12 text-white sm:px-12 sm:py-16">
        <p className="text-sm font-medium uppercase tracking-wider text-brand-100">Neighbourhood parking, made easy</p>
        <h1 className="mt-3 max-w-xl text-3xl font-bold leading-tight sm:text-5xl">Book a parking spot near you in under a minute.</h1>
        <p className="mt-4 max-w-lg text-brand-100">
          Use the driveways, basements and lots your neighbours aren&apos;t using, or list your own empty space and earn from it.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/search" className="btn btn-lg bg-white text-brand-700 hover:bg-brand-50">Find parking</Link>
          <Link href={ownerHref} className="btn btn-lg border border-white/40 text-white hover:bg-white/10">List your space</Link>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold">How it works</h2>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="card p-5">
              <span className="grid size-8 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">{s.n}</span>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="card grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
        <div>
          <h2 className="text-xl font-bold">Have an empty parking space?</h2>
          <p className="mt-2 text-slate-600">
            List it in two minutes. You set the price and the hours, and you see every booking and your earnings on your dashboard.
          </p>
        </div>
        <ul className="space-y-2 text-sm text-slate-700">
          <li>✅ Every user is verified by mobile OTP</li>
          <li>✅ Payments collected upfront</li>
          <li>✅ Turn your listing on or off anytime</li>
        </ul>
      </section>
    </div>
  );
}
