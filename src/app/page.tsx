import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { Templates } from "@/components/landing/templates-section";
import { Pricing } from "@/components/landing/pricing";
import { Footer } from "@/components/landing/footer";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Templates />
        <Pricing />
        <section id="gallery" className="py-16 text-center">
          <Link href="/gallery" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
            Explore the Public Gallery
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
