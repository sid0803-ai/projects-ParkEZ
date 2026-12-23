/**
 * Primary action pinned to the bottom of the screen on phones (thumb reach), inline on larger screens.
 * Includes its own spacer so it never covers the end of the page.
 */
export default function MobileActionBar({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="h-[calc(5.5rem+env(safe-area-inset-bottom))] sm:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
        {children}
      </div>
    </>
  );
}
