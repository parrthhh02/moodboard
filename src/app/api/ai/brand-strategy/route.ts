import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-utils";
import { callAi } from "@/lib/ai-provider";
import { mockBrandStrategy } from "@/lib/ai";
import { deductAiCredit, logAiGeneration, parseAiJson, summarizeBoardContext } from "@/lib/ai-utils";
import type { AIBrandStrategyResult } from "@/lib/constants";

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const hasCredit = await deductAiCredit(session!.user.id);
  if (!hasCredit) {
    return NextResponse.json({ error: "No AI credits remaining" }, { status: 403 });
  }

  const { prompt, boardId, assets } = await request.json();

  if (!prompt?.trim()) {
    return NextResponse.json({ error: "Brand description is required" }, { status: 400 });
  }

  const context = assets ? summarizeBoardContext(assets) : null;

  let result = mockBrandStrategy(prompt);

  const { text } = await callAi(
    "You are a brand strategist. Generate a comprehensive brand strategy. Return JSON with keys: brandName, tagline, mission, values (array), voiceTone, targetAudience, positioning, colorDirection, typographyDirection, keyMessages (array).",
    `Brand/project: ${prompt}\n\nMood board context: ${JSON.stringify(context)}`
  );

  if (text) {
    const parsed = parseAiJson<AIBrandStrategyResult>(text);
    if (parsed?.brandName) result = parsed;
  }

  await logAiGeneration(session!.user.id, "BRAND_STRATEGY", result, {
    prompt,
    boardId,
  });

  return NextResponse.json(result);
}
