import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-utils";
import { callAi } from "@/lib/ai-provider";
import { mockStyleAnalysis } from "@/lib/ai";
import { deductAiCredit, logAiGeneration, parseAiJson, summarizeBoardContext } from "@/lib/ai-utils";
import type { AIAnalysisResult } from "@/lib/constants";

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const hasCredit = await deductAiCredit(session!.user.id);
  if (!hasCredit) {
    return NextResponse.json({ error: "No AI credits remaining" }, { status: 403 });
  }

  const { prompt, boardId, assets, imageUrl } = await request.json();
  const context = assets ? summarizeBoardContext(assets) : null;

  let result = mockStyleAnalysis();

  const { text } = await callAi(
    "You are a design analyst. Analyze visual style and return JSON with keys: style, mood, typography, composition, suggestions (array of strings).",
    `Analyze this design: ${prompt || "mood board"}. Context: ${JSON.stringify(context)}. ${imageUrl ? `Image: ${imageUrl}` : ""}`
  );

  if (text) {
    const parsed = parseAiJson<AIAnalysisResult>(text);
    if (parsed?.style) result = parsed;
    else result = { ...result, style: text.slice(0, 300) };
  }

  await logAiGeneration(session!.user.id, "STYLE_ANALYSIS", result, {
    prompt,
    input: imageUrl,
    boardId,
  });

  return NextResponse.json(result);
}
