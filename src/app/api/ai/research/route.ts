import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-utils";
import { callAi } from "@/lib/ai-provider";
import { mockResearch } from "@/lib/ai";
import {
  deductAiCredit,
  logAiGeneration,
  parseAiJson,
  summarizeBoardContext,
} from "@/lib/ai-utils";
import type { AIResearchResult } from "@/lib/constants";

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const hasCredit = await deductAiCredit(session!.user.id);
  if (!hasCredit) {
    return NextResponse.json({ error: "No AI credits remaining" }, { status: 403 });
  }

  const { query, boardId, assets, history } = await request.json();

  if (!query?.trim()) {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }

  const context = assets ? summarizeBoardContext(assets) : null;
  const contextStr = context
    ? `Board has ${context.assetCount} elements, ${context.imageCount} images. Headings: ${context.headings.join(", ")}. Colors: ${context.colors.join(", ")}.`
    : "";

  let result = mockResearch(query, contextStr);

  const { text } = await callAi(
    "You are a creative research assistant for designers. Provide insightful, actionable creative research. Return JSON with keys: answer (string, markdown ok), references (array of strings), followUps (array of suggested follow-up questions).",
    `Research query: ${query}\n\nBoard context: ${contextStr || "None"}`,
    {
      messages: (history ?? []).map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    }
  );

  if (text) {
    const parsed = parseAiJson<AIResearchResult>(text);
    if (parsed?.answer) result = parsed;
    else result = { ...result, answer: text };
  }

  await logAiGeneration(session!.user.id, "RESEARCH", result, {
    prompt: query,
    boardId,
  });

  return NextResponse.json(result);
}
