import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-utils";
import { callAi } from "@/lib/ai-provider";
import { mockPresentation } from "@/lib/ai";
import { deductAiCredit, logAiGeneration, parseAiJson, summarizeBoardContext } from "@/lib/ai-utils";
import type { AIPresentationResult } from "@/lib/constants";

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const hasCredit = await deductAiCredit(session!.user.id);
  if (!hasCredit) {
    return NextResponse.json({ error: "No AI credits remaining" }, { status: 403 });
  }

  const { title, prompt, boardId, assets } = await request.json();

  const context = assets ? summarizeBoardContext(assets) : null;

  let result = mockPresentation(title, prompt || "Creative direction presentation");

  const { text } = await callAi(
    "You are a presentation designer. Create a slide deck for presenting a mood board to clients. Return JSON with keys: title (string), slides (array of {title, content, notes}). Include 5-8 slides.",
    `Presentation title: ${title || "Creative Direction"}\nBrief: ${prompt || "Present the mood board visual direction"}\nBoard: ${JSON.stringify(context)}`
  );

  if (text) {
    const parsed = parseAiJson<AIPresentationResult>(text);
    if (parsed?.slides?.length) result = parsed;
  }

  await logAiGeneration(session!.user.id, "PRESENTATION", result, {
    prompt: prompt || title,
    boardId,
  });

  return NextResponse.json(result);
}
