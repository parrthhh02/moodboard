import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, parseCanvasData } from "@/lib/api-utils";

export async function POST(request: Request) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { boardId, format = "json" } = await request.json();

  if (!boardId) {
    return NextResponse.json({ error: "boardId required" }, { status: 400 });
  }

  const board = await prisma.board.findFirst({
    where: { id: boardId, userId: session!.user.id },
  });

  if (!board) {
    return NextResponse.json({ error: "Board not found" }, { status: 404 });
  }

  const assets = parseCanvasData(board.canvasData);

  if (format === "json") {
    return NextResponse.json({
      title: board.title,
      description: board.description,
      assets,
      exportedAt: new Date().toISOString(),
    });
  }

  return NextResponse.json({
    message: "PNG/PDF export requires client-side canvas rendering",
    board: { title: board.title, assets },
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const boardId = searchParams.get("boardId");

  if (!boardId) {
    return NextResponse.json({ error: "boardId required" }, { status: 400 });
  }

  const board = await prisma.board.findFirst({
    where: { id: boardId, isPublic: true },
  });

  if (!board) {
    return NextResponse.json({ error: "Public board not found" }, { status: 404 });
  }

  return NextResponse.json({
    ...board,
    assets: parseCanvasData(board.canvasData),
  });
}
