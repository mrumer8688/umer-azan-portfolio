/** Thin outlined pill for technology tags, with an optional icon. */
export default function Pill({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <span className="chip">
      {icon && <span aria-hidden className="flex h-4 w-4 items-center justify-center">{icon}</span>}
      {children}
    </span>
  );
}
