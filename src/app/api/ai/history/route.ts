import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-utils";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const boardId = searchParams.get("boardId");

  const generations = await prisma.aIGeneration.findMany({
    where: {
      userId: session!.user.id,
      ...(boardId ? { boardId } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: {
      id: true,
      type: true,
      prompt: true,
      output: true,
      createdAt: true,
    },
  });

  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    select: { aiCredits: true },
  });

  return NextResponse.json({
    generations: generations.map((g) => ({
      ...g,
      output: tryParseJson(g.output),
    })),
    aiCredits: user?.aiCredits ?? 0,
  });
}

function tryParseJson(str: string) {
  try {
    return JSON.parse(str);
  } catch {
    return str;
  }
}
