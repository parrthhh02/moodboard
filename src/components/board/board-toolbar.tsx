"use client";

import { useState } from "react";
import {
  ImagePlus,
  Type,
  StickyNote,
  Square,
  Download,
  Trash2,
  Layers,
  Save,
  Loader2,
  Link as LinkIcon,
  FileImage,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import type { CanvasAsset } from "@/lib/constants";
import { generateId } from "@/lib/ai";
import { exportCanvasToPng, exportCanvasToPdf } from "@/lib/export-canvas";
import { getPlanLimits } from "@/lib/plans";
import Link from "next/link";

interface BoardToolbarProps {
  boardId: string;
  boardTitle: string;
  plan: string;
  assets: CanvasAsset[];
  selectedId: string | null;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  onAssetsChange: (assets: CanvasAsset[]) => void;
  onSelect: (id: string | null) => void;
  onSave: () => Promise<void>;
  saving: boolean;
}

export function BoardToolbar({
  boardId,
  boardTitle,
  plan,
  assets,
  selectedId,
  canvasRef,
  onAssetsChange,
  onSelect,
  onSave,
  saving,
}: BoardToolbarProps) {
  const [uploadLoading, setUploadLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [exporting, setExporting] = useState<string | null>(null);

  const limits = getPlanLimits(plan);

  const addAsset = (asset: Omit<CanvasAsset, "id">) => {
    const newAsset: CanvasAsset = {
      ...asset,
      id: generateId(),
      zIndex: assets.length + 1,
    };
    onAssetsChange([...assets, newAsset]);
    onSelect(newAsset.id);
  };

  const uploadFile = async (file: File) => {
    setUploadLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("boardId", boardId);

      const res = await fetch("/api/assets/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      addAsset({
        type: "IMAGE",
        content: data.url,
        x: 100 + Math.random() * 200,
        y: 100 + Math.random() * 100,
        width: 280,
        height: 200,
        rotation: 0,
        zIndex: assets.length + 1,
      });

      toast.success(
        data.storage === "cloudinary" ? "Image uploaded to Cloudinary" : "Image uploaded"
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(file);
    e.target.value = "";
  };

  const handleImageUrl = () => {
    if (!imageUrl.trim()) {
      toast.error("Enter an image URL");
      return;
    }
    addAsset({
      type: "IMAGE",
      content: imageUrl.trim(),
      x: 120,
      y: 120,
      width: 280,
      height: 200,
      rotation: 0,
      zIndex: assets.length + 1,
    });
    setImageUrl("");
    toast.success("Image added from URL");
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    onAssetsChange(assets.filter((a) => a.id !== selectedId));
    onSelect(null);
    toast.success("Element removed");
  };

  const bringForward = () => {
    if (!selectedId) return;
    const maxZ = Math.max(...assets.map((a) => a.zIndex), 0);
    onAssetsChange(
      assets.map((a) => (a.id === selectedId ? { ...a, zIndex: maxZ + 1 } : a))
    );
  };

  const handleExportJson = async () => {
    const res = await fetch("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ boardId, format: "json" }),
    });
    const data = await res.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${boardTitle.replace(/\s+/g, "-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON exported");
  };

  const handleExportPng = async () => {
    if (!canvasRef.current) return toast.error("Canvas not ready");
    setExporting("png");
    try {
      await exportCanvasToPng(canvasRef.current, boardTitle.replace(/\s+/g, "-").toLowerCase());
      toast.success("PNG exported");
    } catch {
      toast.error("PNG export failed");
    } finally {
      setExporting(null);
    }
  };

  const handleExportPdf = async () => {
    if (!limits.pdfExport) return toast.error("PDF export requires Pro plan");
    if (!canvasRef.current) return toast.error("Canvas not ready");
    setExporting("pdf");
    try {
      await exportCanvasToPdf(canvasRef.current, boardTitle.replace(/\s+/g, "-").toLowerCase(), boardTitle);
      toast.success("PDF exported");
    } catch {
      toast.error("PDF export failed");
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="w-64 border-r bg-card flex flex-col h-full shrink-0">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-sm">Canvas Tools</h3>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">
              Add Elements
            </p>
            <div className="grid grid-cols-2 gap-2">
              <label className="cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadLoading} />
                <div className="flex flex-col items-center gap-1.5 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                  {uploadLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                  <span className="text-xs">Upload</span>
                </div>
              </label>
              <button
                onClick={() => addAsset({ type: "TEXT", content: "Heading", x: 80, y: 80, width: 250, height: 50, rotation: 0, zIndex: assets.length + 1, style: { fontSize: 28, fontWeight: "700", color: "#1a1a2e" } })}
                className="flex flex-col items-center gap-1.5 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <Type className="h-4 w-4" />
                <span className="text-xs">Text</span>
              </button>
              <button
                onClick={() => addAsset({ type: "NOTE", content: "Add your notes here...", x: 80, y: 150, width: 220, height: 120, rotation: 0, zIndex: assets.length + 1, style: { backgroundColor: "#fef9c3", color: "#713f12" } })}
                className="flex flex-col items-center gap-1.5 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <StickyNote className="h-4 w-4" />
                <span className="text-xs">Note</span>
              </button>
              <button
                onClick={() => addAsset({ type: "SHAPE", content: "#667eea", x: 120, y: 120, width: 100, height: 100, rotation: 0, zIndex: assets.length + 1 })}
                className="flex flex-col items-center gap-1.5 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <Square className="h-4 w-4" />
                <span className="text-xs">Color</span>
              </button>
            </div>
            <div className="mt-2 flex gap-1">
              <Input placeholder="Image URL..." value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="text-xs h-8" onKeyDown={(e) => e.key === "Enter" && handleImageUrl()} />
              <Button size="sm" variant="outline" className="h-8 px-2" onClick={handleImageUrl}>
                <LinkIcon className="h-3 w-3" />
              </Button>
            </div>
          </div>

          {selectedId && (
            <>
              <Separator />
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Selected</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={bringForward}><Layers className="h-4 w-4" /></Button>
                  <Button size="sm" variant="outline" onClick={deleteSelected}><Trash2 className="h-4 w-4" /></Button>
                </div>
                {assets.find((a) => a.id === selectedId)?.type === "SHAPE" && (
                  <Input
                    type="color"
                    className="mt-2 h-9"
                    value={assets.find((a) => a.id === selectedId)?.content || "#667eea"}
                    onChange={(e) => onAssetsChange(assets.map((a) => a.id === selectedId ? { ...a, content: e.target.value } : a))}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t space-y-2">
        <Button className="w-full" onClick={onSave} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Save Board
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" className="w-full" disabled={!!exporting}>
              {exporting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem onClick={handleExportPng}><FileImage className="h-4 w-4 mr-2" />Export as PNG</DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportPdf}><FileText className="h-4 w-4 mr-2" />Export as PDF{!limits.pdfExport && <span className="ml-auto text-xs text-violet-600">Pro</span>}</DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportJson}><Download className="h-4 w-4 mr-2" />Export as JSON</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {!limits.pdfExport && (
          <p className="text-[10px] text-center text-muted-foreground">
            <Link href="/settings" className="text-violet-600 hover:underline">Upgrade to Pro</Link> for PDF export
          </p>
        )}
      </div>
    </div>
  );
}
