"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Loader2, ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CanvasEditor } from "@/components/board/canvas-editor";
import type { CanvasAsset } from "@/lib/constants";

export default function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assets, setAssets] = useState<CanvasAsset[]>([]);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    params.then(({ id }) => {
      fetch(`/api/export?boardId=${id}`)
        .then((r) => {
          if (!r.ok) throw new Error("Not found");
          return r.json();
        })
        .then((data) => {
          setTitle(data.title);
          setDescription(data.description || "");
          setAssets(data.assets || []);
        })
        .catch(() => setNotFound(true))
        .finally(() => setLoading(false));
    });
  }, [params]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-lg font-medium">Board not found or not public</p>
        <Link href="/gallery" className={cn(buttonVariants())}>
          Browse Gallery
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="h-14 border-b flex items-center px-4 gap-4 bg-background">
        <Link href="/gallery" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Gallery
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <div>
            <h1 className="font-semibold">{title}</h1>
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
          </div>
        </div>
        <Link
          href="/register"
          className={cn(
            buttonVariants({ size: "sm" }),
            "ml-auto bg-gradient-to-r from-violet-600 to-indigo-600"
          )}
        >
          Create Your Own
        </Link>
      </header>

      <div className="flex-1 overflow-auto pointer-events-none">
        <CanvasEditor
          assets={assets}
          onChange={() => {}}
          selectedId={null}
          onSelect={() => {}}
          exportMode
        />
      </div>
    </div>
  );
}
