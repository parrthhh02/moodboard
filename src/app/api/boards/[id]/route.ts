import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, parseCanvasData } from "@/lib/api-utils";
import { createBoardVersion } from "@/lib/versions";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  const board = await prisma.board.findFirst({
    where: { id, userId: session!.user.id },
    include: {
      comments: {
        include: { user: { select: { id: true, name: true, image: true } } },
        orderBy: { createdAt: "desc" },
      },
      palettes: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!board) {
    return NextResponse.json({ error: "Board not found" }, { status: 404 });
  }

  return NextResponse.json({
    ...board,
    assets: parseCanvasData(board.canvasData),
  });
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;
  const body = await request.json();

  const existing = await prisma.board.findFirst({
    where: { id, userId: session!.user.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Board not found" }, { status: 404 });
  }

  const canvasChanged =
    body.canvasData !== undefined &&
    JSON.stringify(body.canvasData) !== existing.canvasData;

  const board = await prisma.board.update({
    where: { id },
    data: {
      ...(body.title !== undefined && { title: body.title }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.canvasData !== undefined && {
        canvasData: JSON.stringify(body.canvasData),
      }),
      ...(body.isPublic !== undefined && { isPublic: body.isPublic }),
      ...(body.thumbnail !== undefined && { thumbnail: body.thumbnail }),
    },
  });

  if (canvasChanged || body.title !== undefined) {
    await createBoardVersion(
      id,
      session!.user.id,
      board.title,
      board.canvasData,
      canvasChanged ? "Auto-save" : "Title update"
    );
  }

  return NextResponse.json({
    ...board,
    assets: parseCanvasData(board.canvasData),
  });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { session, error } = await requireAuth();
  if (error) return error;

  const { id } = await params;

  const existing = await prisma.board.findFirst({
    where: { id, userId: session!.user.id },
  });

  if (!existing) {
    return NextResponse.json({ error: "Board not found" }, { status: 404 });
  }

  await prisma.board.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
