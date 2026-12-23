const STEPS = ["Choose time", "Review & pay", "Confirmed"];

export default function StepIndicator({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="flex items-center gap-2 text-xs font-medium">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const state = n < current ? "done" : n === current ? "active" : "todo";
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span className={`grid size-6 shrink-0 place-items-center rounded-full ${state === "todo" ? "bg-slate-200 text-slate-500" : "bg-brand-600 text-white"}`}>
              {state === "done" ? "✓" : n}
            </span>
            {/* Phones show only the current step's label so the bar fits 320px screens. */}
            <span className={`${state === "active" ? "" : "hidden sm:inline"} whitespace-nowrap ${state === "todo" ? "text-slate-400" : "text-slate-800"}`}>{label}</span>
            {n < STEPS.length && <span className="h-px flex-1 bg-slate-200" />}
          </li>
        );
      })}
    </ol>
  );
}
