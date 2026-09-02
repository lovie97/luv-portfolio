import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Kicker } from "@/components/ui/Kicker";

export const metadata: Metadata = {
  title: "Not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[80dvh] flex-col justify-center pt-[calc(var(--nav-h)+2rem)] pb-16">
      <Kicker>Error 404</Kicker>
      <h1 className="text-display mt-6 text-ink">
        Nothing
        <br />
        <span className="text-ink-3">lives here.</span>
      </h1>
      <p className="text-lead mt-8 max-w-[44ch] text-ink-2">
        The page you asked for doesn&apos;t exist, or it moved. The tools and work are all one link away.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back home
        </Link>
        <Link href="/tools" className="btn btn-secondary">
          Browse tools
        </Link>
      </div>
    </section>
  );
}
