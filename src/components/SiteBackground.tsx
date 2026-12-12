/**
 * Fixed, full-site backdrop: near-black brown with warm orange cinematic light.
 * Pure CSS (no WebGL, no animation loop). The light sits at the edges and corners,
 * so the middle of the page, where text is read, stays calm and dark.
 */
export default function SiteBackground() {
  return (
    <div aria-hidden className="site-bg pointer-events-none fixed inset-0 -z-10">
      <div className="site-bg-light" />
      <div className="site-bg-grain" />
    </div>
  );
}
