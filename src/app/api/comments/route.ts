import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-utils";

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { boardId, content, x, y } = await request.json();

  if (!boardId || !content?.trim()) {
    return NextResponse.json(
      { error: "Board ID and content are required" },
      { status: 400 }
    );
  }

  const board = await prisma.board.findFirst({
    where: { id: boardId, userId: session!.user.id },
  });

  if (!board) {
    return NextResponse.json({ error: "Board not found" }, { status: 404 });
  }

  const comment = await prisma.comment.create({
    data: {
      boardId,
      userId: session!.user.id,
      content: content.trim(),
      x: x ?? null,
      y: y ?? null,
    },
    include: {
      user: { select: { id: true, name: true, image: true } },
    },
  });

  return NextResponse.json(comment, { status: 201 });
}

export async function GET(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const boardId = searchParams.get("boardId");

  if (!boardId) {
    return NextResponse.json({ error: "boardId required" }, { status: 400 });
  }

  const comments = await prisma.comment.findMany({
    where: { boardId },
    include: {
      user: { select: { id: true, name: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(comments);
}
