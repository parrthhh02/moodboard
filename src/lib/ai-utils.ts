import { prisma } from "@/lib/prisma";

export async function deductAiCredit(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || user.aiCredits <= 0) return false;

  await prisma.user.update({
    where: { id: userId },
    data: { aiCredits: { decrement: 1 } },
  });
  return true;
}

export async function getAiCredits(userId: string): Promise<number> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  return user?.aiCredits ?? 0;
}

export async function logAiGeneration(
  userId: string,
  type: string,
  output: unknown,
  options?: { prompt?: string; input?: string; boardId?: string }
) {
  await prisma.aIGeneration.create({
    data: {
      userId,
      type: type as never,
      prompt: options?.prompt ?? null,
      input: options?.input ?? null,
      output: JSON.stringify(output),
      boardId: options?.boardId ?? null,
    },
  });
}

export function parseAiJson<T>(text: string): T | null {
  try {
    const cleaned = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

export function summarizeBoardContext(assets: { type: string; content: string }[]) {
  const images = assets.filter((a) => a.type === "IMAGE").length;
  const texts = assets
    .filter((a) => a.type === "TEXT")
    .map((a) => a.content)
    .slice(0, 3);
  const notes = assets
    .filter((a) => a.type === "NOTE")
    .map((a) => a.content.slice(0, 100))
    .slice(0, 2);
  const colors = assets.filter((a) => a.type === "SHAPE").map((a) => a.content);

  return {
    assetCount: assets.length,
    imageCount: images,
    headings: texts,
    notes,
    colors,
  };
}
