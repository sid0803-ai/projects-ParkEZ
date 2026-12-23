/** Minimal inline icon set (stroke icons, 24px grid) so the tab bar needs no icon library. */
type P = { className?: string };
const base = (d: React.ReactNode, className = "size-6") => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    {d}
  </svg>
);

export const HomeIcon = ({ className }: P) => base(<><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /></>, className);
export const SearchIcon = ({ className }: P) => base(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>, className);
export const TicketIcon = ({ className }: P) => base(<><path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4Z" /><path d="M14 7v10" strokeDasharray="2 2" /></>, className);
export const GridIcon = ({ className }: P) => base(<><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>, className);
export const PlusIcon = ({ className }: P) => base(<><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>, className);
export const UserIcon = ({ className }: P) => base(<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>, className);
export const MapIcon = ({ className }: P) => base(<><path d="m9 4-6 2.5v13L9 17l6 2.5 6-2.5v-13L15 6.5Z" /><path d="M9 4v13M15 6.5v13" /></>, className);
export const ListIcon = ({ className }: P) => base(<><path d="M8 6h13M8 12h13M8 18h13" /><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01" /></>, className);
export const LoginIcon = ({ className }: P) => base(<><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /><path d="M10 16l4-4-4-4M14 12H4" /></>, className);
export const BackIcon = ({ className }: P) => base(<path d="M15 5l-7 7 7 7" />, className);
