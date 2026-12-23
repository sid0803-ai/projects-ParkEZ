import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="text-5xl font-bold text-brand-600">404</p>
      <h1 className="mt-3 text-xl font-semibold">We couldn&apos;t find that page</h1>
      <Link href="/search" className="btn btn-primary mt-6">Find parking</Link>
    </div>
  );
}
