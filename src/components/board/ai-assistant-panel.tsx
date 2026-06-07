"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Sparkles,
  Wand2,
  Brain,
  Palette,
  Search,
  Target,
  Presentation,
  TrendingUp,
  History,
  Loader2,
  Plus,
  Send,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import type {
  CanvasAsset,
  AIAnalysisResult,
  AIPaletteResult,
  AIResearchResult,
  AIBrandStrategyResult,
  AIPresentationResult,
  AITrendResult,
} from "@/lib/constants";
import { generateId } from "@/lib/ai";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface AiAssistantPanelProps {
  boardId: string;
  boardTitle: string;
  assets: CanvasAsset[];
  aiCredits: number;
  onAssetsChange: (assets: CanvasAsset[]) => void;
  onCreditsChange: (credits: number) => void;
}

export function AiAssistantPanel({
  boardId,
  boardTitle,
  assets,
  aiCredits,
  onAssetsChange,
  onCreditsChange,
}: AiAssistantPanelProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [researchInput, setResearchInput] = useState("");
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [palette, setPalette] = useState<AIPaletteResult | null>(null);
  const [brand, setBrand] = useState<AIBrandStrategyResult | null>(null);
  const [presentation, setPresentation] = useState<AIPresentationResult | null>(null);
  const [trends, setTrends] = useState<AITrendResult | null>(null);
  const [history, setHistory] = useState<{ id: string; type: string; prompt: string | null; createdAt: string }[]>([]);

  const loadHistory = useCallback(() => {
    fetch(`/api/ai/history?boardId=${boardId}`)
      .then((r) => r.json())
      .then((data) => {
        setHistory(data.generations || []);
        if (data.aiCredits !== undefined) onCreditsChange(data.aiCredits);
      })
      .catch(() => {});
  }, [boardId, onCreditsChange]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const runAi = async (endpoint: string, body: Record<string, unknown>, label: string) => {
    setLoading(label);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, boardId, assets }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI request failed");
      onCreditsChange(Math.max(0, aiCredits - 1));
      loadHistory();
      return data;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI request failed");
      return null;
    } finally {
      setLoading(null);
    }
  };

  const addAsset = (asset: Omit<CanvasAsset, "id">) => {
    onAssetsChange([
      ...assets,
      { ...asset, id: generateId(), zIndex: assets.length + 1 },
    ]);
  };

  const addPaletteToCanvas = (colors: AIPaletteResult["colors"]) => {
    colors.forEach((color, i) => {
      addAsset({
        type: "SHAPE",
        content: color.hex,
        x: 50 + i * 110,
        y: 450,
        width: 90,
        height: 90,
        rotation: 0,
        zIndex: assets.length + i + 1,
      });
    });
    toast.success("Palette added to canvas");
  };

  const addBrandToCanvas = (data: AIBrandStrategyResult) => {
    const content = [
      `BRAND: ${data.brandName}`,
      `"${data.tagline}"`,
      "",
      `Mission: ${data.mission}`,
      `Voice: ${data.voiceTone}`,
      `Audience: ${data.targetAudience}`,
      "",
      `Values: ${data.values.join(" · ")}`,
      `Colors: ${data.colorDirection}`,
      `Type: ${data.typographyDirection}`,
    ].join("\n");

    addAsset({
      type: "NOTE",
      content,
      x: 40,
      y: 40,
      width: 340,
      height: 280,
      rotation: 0,
      zIndex: assets.length + 1,
      style: { backgroundColor: "#f0eeff", color: "#4a4a68" },
    });
    toast.success("Brand strategy added to canvas");
  };

  const addSlidesToCanvas = (data: AIPresentationResult) => {
    data.slides.forEach((slide, i) => {
      addAsset({
        type: "NOTE",
        content: `${slide.title}\n\n${slide.content}\n\n— ${slide.notes}`,
        x: 40 + (i % 2) * 360,
        y: 40 + Math.floor(i / 2) * 200,
        width: 320,
        height: 170,
        rotation: 0,
        zIndex: assets.length + i + 1,
        style: { backgroundColor: "#ffffff", color: "#2d3436" },
      });
    });
    toast.success(`${data.slides.length} slides added to canvas`);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return toast.error("Enter a prompt");
    const data = await runAi("/api/ai/generate-board", { prompt }, "generate");
    if (data?.assets) {
      onAssetsChange(data.assets);
      toast.success("Mood board generated!");
      setPrompt("");
    }
  };

  const handleAnalyze = async () => {
    const data = await runAi("/api/ai/analyze", { prompt: prompt || boardTitle }, "analyze");
    if (data) setAnalysis(data);
  };

  const handlePalette = async () => {
    const data = await runAi("/api/ai/extract-palette", { prompt: prompt || boardTitle }, "palette");
    if (data) {
      setPalette(data);
      if (data.colors) addPaletteToCanvas(data.colors);
    }
  };

  const handleResearch = async () => {
    if (!researchInput.trim()) return toast.error("Enter a research question");
    setChatMessages((prev) => [...prev, { role: "user", content: researchInput }]);

    const data = await runAi(
      "/api/ai/research",
      { query: researchInput, history: chatMessages },
      "research"
    );

    if (data) {
      const result = data as AIResearchResult;
      setChatMessages((prev) => [...prev, { role: "assistant", content: result.answer }]);
      setResearchInput("");
    }
  };

  const handleBrand = async () => {
    if (!prompt.trim()) return toast.error("Describe your brand");
    const data = await runAi("/api/ai/brand-strategy", { prompt }, "brand");
    if (data) setBrand(data);
  };

  const handlePresentation = async () => {
    const data = await runAi(
      "/api/ai/presentation",
      { title: boardTitle, prompt: prompt || descriptionFallback(boardTitle) },
      "presentation"
    );
    if (data) setPresentation(data);
  };

  const handleTrends = async () => {
    const data = await runAi("/api/ai/trends", { industry: prompt || "design" }, "trends");
    if (data) setTrends(data);
  };

  const TYPE_LABELS: Record<string, string> = {
    STYLE_ANALYSIS: "Style Analysis",
    PALETTE_EXTRACTION: "Palette",
    MOOD_BOARD: "Board Gen",
    RESEARCH: "Research",
    BRAND_STRATEGY: "Brand",
    PRESENTATION: "Presentation",
    TREND_ANALYSIS: "Trends",
  };

  return (
    <div className="w-80 border-l bg-card flex flex-col h-full shrink-0">
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
            <Sparkles className="h-3.5 w-3.5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">AI Assistant</h3>
            <p className="text-[10px] text-muted-foreground">{aiCredits} credits left</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="generate" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="mx-4 mt-3 grid grid-cols-4 h-auto gap-1">
          <TabsTrigger value="generate" className="text-[10px] px-1 py-1.5">
            <Wand2 className="h-3 w-3" />
          </TabsTrigger>
          <TabsTrigger value="research" className="text-[10px] px-1 py-1.5">
            <Search className="h-3 w-3" />
          </TabsTrigger>
          <TabsTrigger value="strategy" className="text-[10px] px-1 py-1.5">
            <Target className="h-3 w-3" />
          </TabsTrigger>
          <TabsTrigger value="history" className="text-[10px] px-1 py-1.5">
            <History className="h-3 w-3" />
          </TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1">
          <TabsContent value="generate" className="p-4 space-y-4 mt-0">
            <Textarea
              placeholder="Describe your mood board vision..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="text-sm min-h-[80px]"
            />

            <div className="space-y-2">
              <AiButton
                icon={Wand2}
                label="Generate Board"
                loading={loading === "generate"}
                onClick={handleGenerate}
                primary
              />
              <AiButton
                icon={Brain}
                label="Style Analysis"
                loading={loading === "analyze"}
                onClick={handleAnalyze}
              />
              <AiButton
                icon={Palette}
                label="Extract Palette"
                loading={loading === "palette"}
                onClick={handlePalette}
              />
              <AiButton
                icon={Presentation}
                label="Create Presentation"
                loading={loading === "presentation"}
                onClick={handlePresentation}
              />
              <AiButton
                icon={TrendingUp}
                label="Trend Analysis"
                loading={loading === "trends"}
                onClick={handleTrends}
              />
            </div>

            {analysis && (
              <ResultCard title="Style Analysis">
                <p><strong>Style:</strong> {analysis.style}</p>
                <p><strong>Mood:</strong> {analysis.mood}</p>
                <p className="text-muted-foreground">{analysis.typography}</p>
                <ul className="list-disc pl-4 mt-1">
                  {analysis.suggestions.slice(0, 3).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </ResultCard>
            )}

            {palette && (
              <ResultCard title="Palette">
                <p className="mb-2">{palette.mood}</p>
                <div className="flex gap-1 flex-wrap">
                  {palette.colors.map((c) => (
                    <div
                      key={c.hex}
                      className="h-8 w-8 rounded-md border"
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    />
                  ))}
                </div>
              </ResultCard>
            )}

            {presentation && (
              <ResultCard title={presentation.title}>
                <p className="text-muted-foreground mb-2">{presentation.slides.length} slides</p>
                {presentation.slides.slice(0, 3).map((s, i) => (
                  <p key={i} className="text-xs mb-1"><strong>{s.title}:</strong> {s.content.slice(0, 60)}...</p>
                ))}
                <Button size="sm" variant="outline" className="mt-2 w-full" onClick={() => addSlidesToCanvas(presentation)}>
                  <Plus className="h-3 w-3 mr-1" /> Add slides to canvas
                </Button>
              </ResultCard>
            )}

            {trends && (
              <ResultCard title="Trend Analysis">
                <p className="mb-2">{trends.summary.slice(0, 150)}...</p>
                {trends.trends.slice(0, 3).map((t, i) => (
                  <div key={i} className="mb-2">
                    <Badge variant="secondary" className="text-[10px]">{t.name}</Badge>
                    <p className="text-xs mt-0.5">{t.description}</p>
                  </div>
                ))}
              </ResultCard>
            )}
          </TabsContent>

          <TabsContent value="research" className="p-4 space-y-3 mt-0">
            <div className="space-y-3 min-h-[200px]">
              {chatMessages.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-8">
                  Ask anything about your creative direction, references, or industry trends.
                </p>
              )}
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  className={`text-xs p-3 rounded-lg ${
                    msg.role === "user"
                      ? "bg-violet-100 ml-4"
                      : "bg-muted mr-4"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              ))}
            </div>

            <div className="flex gap-1">
              <Input
                placeholder="Research question..."
                value={researchInput}
                onChange={(e) => setResearchInput(e.target.value)}
                className="text-xs h-8"
                onKeyDown={(e) => e.key === "Enter" && handleResearch()}
              />
              <Button size="sm" className="h-8 px-2" onClick={handleResearch} disabled={loading === "research"}>
                {loading === "research" ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Send className="h-3 w-3" />
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="strategy" className="p-4 space-y-4 mt-0">
            <Textarea
              placeholder="Describe your brand, product, or project..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="text-sm min-h-[80px]"
            />
            <AiButton
              icon={Target}
              label="Generate Brand Strategy"
              loading={loading === "brand"}
              onClick={handleBrand}
              primary
            />

            {brand && (
              <ResultCard title={brand.brandName}>
                <p className="italic text-muted-foreground">&ldquo;{brand.tagline}&rdquo;</p>
                <Separator className="my-2" />
                <p><strong>Mission:</strong> {brand.mission}</p>
                <p><strong>Voice:</strong> {brand.voiceTone}</p>
                <p><strong>Audience:</strong> {brand.targetAudience}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {brand.values.map((v) => (
                    <Badge key={v} variant="secondary" className="text-[10px]">{v}</Badge>
                  ))}
                </div>
                <Button size="sm" variant="outline" className="mt-3 w-full" onClick={() => addBrandToCanvas(brand)}>
                  <Plus className="h-3 w-3 mr-1" /> Add to canvas
                </Button>
              </ResultCard>
            )}
          </TabsContent>

          <TabsContent value="history" className="p-4 mt-0">
            {history.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">No AI generations yet</p>
            ) : (
              <div className="space-y-2">
                {history.map((item) => (
                  <div key={item.id} className="p-2 rounded-lg border text-xs">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-[10px]">
                        {TYPE_LABELS[item.type] || item.type}
                      </Badge>
                      <span className="text-muted-foreground text-[10px]">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {item.prompt && (
                      <p className="mt-1 truncate text-muted-foreground">{item.prompt}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}

function AiButton({
  icon: Icon,
  label,
  loading,
  onClick,
  primary,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  loading: boolean;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <Button
      size="sm"
      variant={primary ? "default" : "outline"}
      className={`w-full justify-start ${primary ? "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700" : ""}`}
      onClick={onClick}
      disabled={loading}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
      ) : (
        <Icon className="h-4 w-4 mr-2" />
      )}
      {label}
    </Button>
  );
}

function ResultCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="text-xs p-3 rounded-lg bg-violet-50/50 border border-violet-100 space-y-1">
      <p className="font-semibold flex items-center gap-1">
        <ChevronRight className="h-3 w-3" />
        {title}
      </p>
      {children}
    </div>
  );
}

function descriptionFallback(title: string) {
  return `Presentation for mood board: ${title}`;
}
