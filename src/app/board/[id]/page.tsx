"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { CanvasEditor } from "@/components/board/canvas-editor";
import { BoardToolbar } from "@/components/board/board-toolbar";
import { VersionHistoryPanel } from "@/components/board/version-history-panel";
import { BoardSettingsSheet } from "@/components/board/board-settings-sheet";
import { AiAssistantPanel } from "@/components/board/ai-assistant-panel";
import type { CanvasAsset } from "@/lib/constants";
import { toast } from "sonner";

export default function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [boardId, setBoardId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [plan, setPlan] = useState("FREE");
  const [aiCredits, setAiCredits] = useState(0);
  const [assets, setAssets] = useState<CanvasAsset[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    params.then(({ id }) => {
      setBoardId(id);
      Promise.all([
        fetch(`/api/boards/${id}`).then((r) => {
          if (!r.ok) throw new Error("Not found");
          return r.json();
        }),
        fetch("/api/subscription").then((r) => r.json()),
      ])
        .then(([board, sub]) => {
          setTitle(board.title);
          setDescription(board.description || "");
          setIsPublic(board.isPublic || false);
          setAssets(board.assets || []);
          setPlan(sub.plan || "FREE");
          setAiCredits(sub.aiCredits ?? 0);
        })
        .catch(() => {
          toast.error("Board not found");
          router.push("/dashboard");
        })
        .finally(() => setLoading(false));
    });
  }, [params, router]);

  const saveBoard = useCallback(async () => {
    if (!boardId) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/boards/${boardId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, canvasData: assets }),
      });
      if (!res.ok) throw new Error("Save failed");
      toast.success("Board saved");
    } catch {
      toast.error("Failed to save board");
    } finally {
      setSaving(false);
    }
  }, [boardId, title, description, assets]);

  const updateSettings = async (data: { description?: string; isPublic?: boolean }) => {
    const res = await fetch(`/api/boards/${boardId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Update failed");
    if (data.description !== undefined) setDescription(data.description);
    if (data.isPublic !== undefined) setIsPublic(data.isPublic);
  };

  const handleRestore = (restoredAssets: unknown[], restoredTitle: string) => {
    setAssets(restoredAssets as CanvasAsset[]);
    setTitle(restoredTitle);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        saveBoard();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [saveBoard]);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <header className="h-14 border-b flex items-center px-4 gap-3 shrink-0 bg-background">
        <Link
          href="/dashboard"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Link>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="max-w-xs font-semibold border-none shadow-none focus-visible:ring-0 text-lg h-9"
        />
        <div className="ml-auto flex items-center gap-2">
          <VersionHistoryPanel boardId={boardId} onRestore={handleRestore} />
          <BoardSettingsSheet
            boardId={boardId}
            title={title}
            description={description}
            isPublic={isPublic}
            onUpdate={updateSettings}
          />
          <span className="text-xs text-muted-foreground hidden sm:inline">
            Ctrl+S to save
          </span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <BoardToolbar
          boardId={boardId}
          boardTitle={title}
          plan={plan}
          assets={assets}
          selectedId={selectedId}
          canvasRef={canvasRef}
          onAssetsChange={setAssets}
          onSelect={setSelectedId}
          onSave={saveBoard}
          saving={saving}
        />
        <div className="flex-1 overflow-auto">
          <CanvasEditor
            ref={canvasRef}
            assets={assets}
            onChange={setAssets}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>
        <AiAssistantPanel
          boardId={boardId}
          boardTitle={title}
          assets={assets}
          aiCredits={aiCredits}
          onAssetsChange={setAssets}
          onCreditsChange={setAiCredits}
        />
      </div>
    </div>
  );
}
