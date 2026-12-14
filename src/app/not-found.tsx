import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function NotFound() {
  return (
    <>
      <Navbar onHome={false} />
      <main id="main" className="grid min-h-[100dvh] place-items-center px-5 text-center">
        <div>
          <p className="big-type text-[clamp(6rem,22vw,14rem)]">404</p>
          <h1 className="t-h3 mt-4 text-white">This page doesn&apos;t exist.</h1>
          <Link href="/" className="btn btn-primary mt-8">
            Back to home
          </Link>
        </div>
      </main>
    </>
  );
}
