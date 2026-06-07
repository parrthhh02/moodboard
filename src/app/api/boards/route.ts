import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, parseCanvasData } from "@/lib/api-utils";
import { generateId } from "@/lib/ai";
import { BOARD_TEMPLATES } from "@/lib/constants";
import { getPlanLimits } from "@/lib/plans";

export async function GET() {
  const { session, error } = await requireAuth();
  if (error) return error;

  const boards = await prisma.board.findMany({
    where: { userId: session!.user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      thumbnail: true,
      isPublic: true,
      templateId: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json(boards);
}

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const body = await request.json();
  const { title, description, templateId } = body;

  if (!title?.trim()) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    include: { boards: true, subscription: true },
  });

  const plan = user?.subscription?.plan || user?.plan || "FREE";
  const limits = getPlanLimits(plan);
  if (
    Number.isFinite(limits.maxBoards) &&
    (user?.boards.length ?? 0) >= limits.maxBoards
  ) {
    return NextResponse.json(
      { error: "Board limit reached. Upgrade to Pro for unlimited boards." },
      { status: 403 }
    );
  }

  let canvasData = "[]";
  let thumbnail: string | null = null;

  if (templateId) {
    const template = BOARD_TEMPLATES.find((t) => t.id === templateId);
    if (template) {
      const assets = template.assets.map((a) => ({ ...a, id: generateId() }));
      canvasData = JSON.stringify(assets);
      thumbnail = template.thumbnail;
    }
  }

  const board = await prisma.board.create({
    data: {
      title: title.trim(),
      description: description?.trim() || null,
      templateId: templateId || null,
      canvasData,
      thumbnail,
      userId: session!.user.id,
    },
  });

  await prisma.analyticsEvent.create({
    data: {
      userId: session!.user.id,
      event: "board_created",
      metadata: JSON.stringify({ boardId: board.id, templateId }),
    },
  });

  return NextResponse.json(board, { status: 201 });
}
