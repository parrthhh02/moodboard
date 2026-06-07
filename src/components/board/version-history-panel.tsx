"use client";

import { useEffect, useState } from "react";
import { History, RotateCcw, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { toast } from "sonner";
import Link from "next/link";

interface Version {
  id: string;
  versionNum: number;
  title: string;
  label: string | null;
  createdAt: string;
}

interface VersionHistoryPanelProps {
  boardId: string;
  onRestore: (assets: unknown[], title: string) => void;
}

export function VersionHistoryPanel({ boardId, onRestore }: VersionHistoryPanelProps) {
  const [open, setOpen] = useState(false);
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [plan, setPlan] = useState("FREE");

  useEffect(() => {
    if (!open) return;

    setLoading(true);
    fetch(`/api/boards/${boardId}/versions`)
      .then((res) => res.json())
      .then((data) => {
        setVersions(data.versions || []);
        setEnabled(data.versionHistoryEnabled ?? false);
        setPlan(data.plan || "FREE");
      })
      .catch(() => toast.error("Failed to load versions"))
      .finally(() => setLoading(false));
  }, [open, boardId]);

  const handleRestore = async (versionId: string) => {
    setRestoring(versionId);
    try {
      const res = await fetch(`/api/boards/${boardId}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      onRestore(data.assets, data.title);
      toast.success(`Restored to version ${data.restoredVersion}`);
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Restore failed");
    } finally {
      setRestoring(null);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger>
        <Button variant="outline" size="sm">
          <History className="h-4 w-4 mr-1" />
          History
        </Button>
      </SheetTrigger>
      <SheetContent className="w-80">
        <SheetHeader>
          <SheetTitle>Version History</SheetTitle>
        </SheetHeader>

        {!enabled ? (
          <div className="mt-8 text-center p-6 rounded-lg border bg-muted/30">
            <Lock className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm font-medium">Pro feature</p>
            <p className="text-xs text-muted-foreground mt-2">
              Upgrade to Pro to save and restore board versions automatically.
            </p>
            <Link href="/settings">
              <Button size="sm" className="mt-4 bg-gradient-to-r from-violet-600 to-indigo-600">
                Upgrade Plan
              </Button>
            </Link>
          </div>
        ) : loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
          </div>
        ) : versions.length === 0 ? (
          <p className="text-sm text-muted-foreground mt-8 text-center">
            No versions yet. Save your board to create the first snapshot.
          </p>
        ) : (
          <ScrollArea className="h-[calc(100vh-120px)] mt-4">
            <div className="space-y-2 pr-4">
              {versions.map((v) => (
                <div
                  key={v.id}
                  className="p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs">
                      v{v.versionNum}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {new Date(v.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm font-medium mt-2 truncate">{v.title}</p>
                  {v.label && (
                    <p className="text-xs text-muted-foreground mt-0.5">{v.label}</p>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="mt-2 w-full justify-start h-7 text-xs"
                    onClick={() => handleRestore(v.id)}
                    disabled={restoring === v.id}
                  >
                    {restoring === v.id ? (
                      <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                    ) : (
                      <RotateCcw className="h-3 w-3 mr-1" />
                    )}
                    Restore
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        {enabled && (
          <p className="text-xs text-muted-foreground mt-4">
            {plan} plan · {versions.length} version{versions.length !== 1 ? "s" : ""} saved
          </p>
        )}
      </SheetContent>
    </Sheet>
  );
}
