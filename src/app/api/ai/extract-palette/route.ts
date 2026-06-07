import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-utils";
import { callAi } from "@/lib/ai-provider";
import { mockPaletteExtraction } from "@/lib/ai";
import { deductAiCredit, logAiGeneration, parseAiJson } from "@/lib/ai-utils";
import { prisma } from "@/lib/prisma";
import type { AIPaletteResult } from "@/lib/constants";

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const hasCredit = await deductAiCredit(session!.user.id);
  if (!hasCredit) {
    return NextResponse.json({ error: "No AI credits remaining" }, { status: 403 });
  }

  const { prompt, boardId, imageUrl } = await request.json();

  let result = mockPaletteExtraction(prompt);

  const { text } = await callAi(
    "Extract a color palette. Return JSON with keys: colors (array of {hex, name, percentage}), mood (string), keywords (array of strings).",
    `Extract palette for: ${prompt || "creative mood board"}. ${imageUrl ? `Reference: ${imageUrl}` : ""}`
  );

  if (text) {
    const parsed = parseAiJson<AIPaletteResult>(text);
    if (parsed?.colors) result = parsed;
  }

  if (boardId) {
    await prisma.palette.create({
      data: {
        boardId,
        name: prompt?.slice(0, 50) || "Extracted Palette",
        colors: JSON.stringify(result.colors),
      },
    });
  }

  await logAiGeneration(session!.user.id, "PALETTE_EXTRACTION", result, {
    prompt,
    boardId,
  });

  return NextResponse.json(result);
}
