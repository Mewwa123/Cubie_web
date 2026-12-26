/** Line icons for Cubie's services (figures, parts, projects, painting…). */

export type ServiceIconName = "figure" | "car" | "cap" | "home" | "gift" | "brush";

const PATHS: Record<ServiceIconName, React.ReactNode> = {
  figure: (
    <>
      <circle cx="12" cy="5.5" r="2.3" />
      <path d="M8.5 17.5 9.5 10a2 2 0 0 1 2-1.7h1a2 2 0 0 1 2 1.7l1 7.5" />
      <path d="M5.5 17.5h13l-1 3h-11z" />
    </>
  ),
  car: (
    <>
      <path d="M5 16.5h14M4 16.5V12l2-4.5A2 2 0 0 1 7.8 6.3h8.4A2 2 0 0 1 18 7.5l2 4.5v4.5" />
      <path d="M4 12h16" />
      <circle cx="7.5" cy="16.5" r="1.8" />
      <circle cx="16.5" cy="16.5" r="1.8" />
    </>
  ),
  cap: (
    <>
      <path d="M2.5 9.5 12 5l9.5 4.5L12 14z" />
      <path d="M6.5 11.5v4c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4" />
      <path d="M21.5 9.5v5" />
    </>
  ),
  home: (
    <>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  gift: (
    <>
      <rect x="3.5" y="8.5" width="17" height="4" rx="1" />
      <path d="M5 12.5V20h14v-7.5M12 8.5V20" />
      <path d="M12 8.5S10.8 4.5 8.5 4.5a2 2 0 0 0 0 4M12 8.5s1.2-4 3.5-4a2 2 0 0 1 0 4" />
    </>
  ),
  brush: (
    <>
      <path d="M14.5 4.5 19.5 9.5 12 17l-5-5z" />
      <path d="M7 12c-2 0-3.5 1.5-3.5 3.5 0 1.5-.5 3-1 4 3 0 7-1 7-4.5" />
      <path d="m16.5 2.5 5 5" />
    </>
  ),
};

export function ServiceIcon({ name, className = "h-5 w-5" }: { name: ServiceIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {PATHS[name]}
    </svg>
  );
}
