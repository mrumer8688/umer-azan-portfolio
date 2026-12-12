/** Short intro paragraph with a thin orange bar on its left. */
export default function IntroLine({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`ed-intro ${className}`}>{children}</p>;
}
