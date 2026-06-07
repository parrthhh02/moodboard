import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-utils";
import { callAi } from "@/lib/ai-provider";
import { mockBoardGeneration, generateId } from "@/lib/ai";
import { deductAiCredit, logAiGeneration, parseAiJson } from "@/lib/ai-utils";
import { prisma } from "@/lib/prisma";
import type { AIGenerationResult } from "@/lib/constants";

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const hasCredit = await deductAiCredit(session!.user.id);
  if (!hasCredit) {
    return NextResponse.json({ error: "No AI credits remaining" }, { status: 403 });
  }

  const { prompt, boardId } = await request.json();

  if (!prompt?.trim()) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  let result = mockBoardGeneration(prompt);

  const { text } = await callAi(
    "Generate a mood board concept. Return JSON with keys: title, description, palette (array of hex colors), mood (string), keywords (array).",
    prompt
  );

  if (text) {
    const parsed = parseAiJson<Partial<AIGenerationResult & { mood: string; keywords: string[] }>>(text);
    if (parsed?.title) {
      result = { ...result, title: parsed.title, description: parsed.description || result.description };
      if (parsed.palette?.length) result.palette = parsed.palette;
    }
  }

  const assetsWithIds = result.assets.map((a) => ({ ...a, id: generateId() }));

  if (boardId) {
    await prisma.board.update({
      where: { id: boardId },
      data: { canvasData: JSON.stringify(assetsWithIds) },
    });
  }

  await logAiGeneration(session!.user.id, "MOOD_BOARD", { ...result, assets: assetsWithIds }, {
    prompt,
    boardId,
  });

  return NextResponse.json({ ...result, assets: assetsWithIds });
}
