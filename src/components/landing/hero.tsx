import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-br from-violet-500/20 via-indigo-500/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-gradient-to-tl from-pink-500/10 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-4 py-1.5 text-sm text-violet-700 mb-8">
          <Sparkles className="h-3.5 w-3.5" />
          AI-powered creative research platform
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight max-w-4xl mx-auto leading-[1.1]">
          From inspiration to{" "}
          <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
            execution
          </span>
          , faster
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Collect, analyze, generate, and present visual inspiration in one place.
          Built for designers, agencies, and creative teams who move fast.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/register"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 px-8 text-base bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
            )}
          >
            Start Creating Free
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
          <Link
            href="#features"
            className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-12 px-8 text-base")}
          >
            <Play className="mr-2 h-4 w-4" />
            See How It Works
          </Link>
        </div>

        <div className="mt-16 relative mx-auto max-w-5xl">
          <div className="rounded-2xl border border-border/60 bg-card shadow-2xl shadow-violet-500/10 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border/60 bg-muted/30">
              <div className="h-3 w-3 rounded-full bg-red-400" />
              <div className="h-3 w-3 rounded-full bg-yellow-400" />
              <div className="h-3 w-3 rounded-full bg-green-400" />
              <span className="ml-2 text-xs text-muted-foreground">Brand Identity Mood Board</span>
            </div>
            <div className="p-6 sm:p-8 min-h-[320px] bg-gradient-to-br from-slate-50 to-violet-50/50 grid grid-cols-12 gap-4">
              <div className="col-span-5 bg-white rounded-xl p-4 shadow-sm border">
                <p className="text-xs text-muted-foreground mb-1">Brand Voice</p>
                <p className="font-semibold text-lg">Modern & Premium</p>
                <p className="text-sm text-muted-foreground mt-2">Clean, innovative, approachable</p>
              </div>
              <div className="col-span-3 rounded-xl h-24" style={{ background: "#667eea" }} />
              <div className="col-span-2 rounded-xl h-24" style={{ background: "#764ba2" }} />
              <div className="col-span-2 rounded-xl h-24" style={{ background: "#f093fb" }} />
              <div className="col-span-4 rounded-xl overflow-hidden h-32 bg-gradient-to-br from-indigo-100 to-violet-200 flex items-center justify-center">
                <span className="text-sm text-indigo-600 font-medium">Typography Sample</span>
              </div>
              <div className="col-span-4 bg-white rounded-xl p-4 shadow-sm border">
                <p className="text-xs text-violet-600 font-medium mb-2">AI Analysis</p>
                <p className="text-sm">Contemporary minimalism with organic accents. Consider warm accent colors.</p>
              </div>
              <div className="col-span-4 bg-violet-600 rounded-xl p-4 text-white">
                <p className="text-xs opacity-80 mb-1">Extracted Palette</p>
                <div className="flex gap-2 mt-2">
                  {["#667eea", "#764ba2", "#f093fb", "#2d3436"].map((c) => (
                    <div key={c} className="h-8 w-8 rounded-lg border border-white/20" style={{ background: c }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
