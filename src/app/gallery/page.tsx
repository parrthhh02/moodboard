"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, LayoutGrid, Loader2, ArrowLeft } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface GalleryBoard {
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  author: string | null;
  updatedAt: string;
}

export default function GalleryPage() {
  const [boards, setBoards] = useState<GalleryBoard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/gallery")
      .then((r) => r.json())
      .then(setBoards)
      .catch(() => setBoards([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="border-b bg-background/80 backdrop-blur-lg sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            MoodBoard AI
          </Link>
          <div className="flex gap-3">
            <Link href="/" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              Home
            </Link>
            <Link href="/register" className={cn(buttonVariants({ size: "sm" }), "bg-gradient-to-r from-violet-600 to-indigo-600")}>
              Create Your Own
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="secondary" className="mb-4">Community</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Public Gallery
          </h1>
          <p className="mt-4 text-muted-foreground">
            Discover mood boards shared by the creative community
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
          </div>
        ) : boards.length === 0 ? (
          <div className="text-center py-20">
            <LayoutGrid className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold">No public boards yet</h2>
            <p className="text-muted-foreground mt-2">
              Be the first to share your mood board with the community
            </p>
            <Link href="/register" className={cn(buttonVariants(), "mt-6 inline-flex bg-gradient-to-r from-violet-600 to-indigo-600")}>
              Get Started
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {boards.map((board) => (
              <Link key={board.id} href={`/share/${board.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1 h-full">
                  <div
                    className="h-44 flex items-end p-4"
                    style={{
                      background:
                        board.thumbnail ||
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    }}
                  >
                    {board.author && (
                      <span className="text-xs text-white/90 bg-black/20 backdrop-blur-sm px-2 py-1 rounded-full">
                        by {board.author}
                      </span>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold">{board.title}</h3>
                    {board.description && (
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {board.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(board.updatedAt).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
