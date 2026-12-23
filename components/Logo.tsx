/** Icon-only on small phones so the nav links fit; full wordmark from sm up. */
export default function Logo() {
  return (
    <span className="flex items-center gap-2 text-lg font-bold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-brand-600 text-white">P</span>
      <span className="hidden sm:inline">
        Park<span className="text-brand-600">EZ</span>
      </span>
    </span>
  );
}
