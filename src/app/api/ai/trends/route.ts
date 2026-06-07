import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-utils";
import { callAi } from "@/lib/ai-provider";
import { mockTrendAnalysis } from "@/lib/ai";
import { deductAiCredit, logAiGeneration, parseAiJson } from "@/lib/ai-utils";
import type { AITrendResult } from "@/lib/constants";

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const hasCredit = await deductAiCredit(session!.user.id);
  if (!hasCredit) {
    return NextResponse.json({ error: "No AI credits remaining" }, { status: 403 });
  }

  const { industry, boardId } = await request.json();

  let result = mockTrendAnalysis(industry || "design");

  const { text } = await callAi(
    "You are a design trend analyst. Analyze current and emerging design trends. Return JSON with keys: summary (string), trends (array of {name, description, relevance}), colorTrends (array), typographyTrends (array), recommendations (array).",
    `Analyze design trends for: ${industry || "general creative/design industry"} in 2026`
  );

  if (text) {
    const parsed = parseAiJson<AITrendResult>(text);
    if (parsed?.summary) result = parsed;
  }

  await logAiGeneration(session!.user.id, "TREND_ANALYSIS", result, {
    prompt: industry,
    boardId,
  });

  return NextResponse.json(result);
}
