import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            MoodBoard AI
          </Link>

          <p className="text-sm text-muted-foreground">
            The operating system for creative research and visual strategy.
          </p>

          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} MoodBoard AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
