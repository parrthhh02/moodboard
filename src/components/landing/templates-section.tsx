import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { BOARD_TEMPLATES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Templates() {
  return (
    <section id="templates" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Start with professional templates
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Pre-built layouts for every creative discipline. Customize and make them yours.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {BOARD_TEMPLATES.filter((t) => t.id !== "blank").map((template) => (
            <div
              key={template.id}
              className="group rounded-2xl border overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div
                className="h-40 flex items-end p-4"
                style={{ background: template.thumbnail }}
              >
                <span className="text-xs font-medium text-white/90 bg-black/20 backdrop-blur-sm px-2 py-1 rounded-full">
                  {template.category}
                </span>
              </div>
              <div className="p-5 bg-card">
                <h3 className="font-semibold">{template.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{template.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link href="/register" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
            Browse All Templates
          </Link>
        </div>
      </div>
    </section>
  );
}
