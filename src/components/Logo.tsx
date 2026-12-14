import Link from "next/link";

/** UA monogram (Anton letter shapes) on an orange rounded square: the site icon and favicon. */
function UAIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className="ua-icon">
      <rect width="64" height="64" rx="16" fill="#F36B18" />
      <g transform="translate(14.28,9.49) scale(0.09798)" fill="#0B0807">
        <path d="M83.59375 403.125Q40.625 403.125 20.3125 379.00390625Q0.0 354.8828125 0.0 308.0078125V56.25H66.796875V305.2734375Q66.796875 313.8671875 67.7734375 321.77734375Q68.75 329.6875 72.265625 334.765625Q75.78125 339.84375 83.59375 339.84375Q91.6015625 339.84375 95.1171875 334.86328125Q98.6328125 329.8828125 99.51171875 321.875Q100.390625 313.8671875 100.390625 305.2734375V56.25H167.1875V308.0078125Q167.1875 354.8828125 146.875 379.00390625Q126.5625 403.125 83.59375 403.125Z" />
        <path d="M179.1875 400.0 212.390625 56.25H328.9921875L361.609375 400.0H296.5703125L291.6875 344.53125H250.28125L245.984375 400.0ZM255.1640625 289.6484375H286.4140625L271.375 114.84375H268.25Z" />
      </g>
    </svg>
  );
}

/** Logo: the UA icon, then "Umer Azan" on one line in Manrope. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/#home" className={`ua-logo group ${className}`}>
      <UAIcon />
      <span className="ua-logo-name">
        Umer <span className="text-orange">Azan</span>
      </span>
      <span className="sr-only">, home</span>
    </Link>
  );
}
