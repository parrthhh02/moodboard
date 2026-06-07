import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseCanvasData } from "@/lib/api-utils";

export async function GET() {
  const boards = await prisma.board.findMany({
    where: { isPublic: true },
    orderBy: { updatedAt: "desc" },
    take: 12,
    select: {
      id: true,
      title: true,
      description: true,
      thumbnail: true,
      canvasData: true,
      updatedAt: true,
      user: { select: { name: true, image: true } },
    },
  });

  const gallery = boards.map((b) => ({
    id: b.id,
    title: b.title,
    description: b.description,
    thumbnail: b.thumbnail || deriveThumbnail(parseCanvasData(b.canvasData)),
    author: b.user.name,
    authorImage: b.user.image,
    updatedAt: b.updatedAt,
  }));

  return NextResponse.json(gallery);
}

function deriveThumbnail(assets: { type: string; content: string }[]) {
  const shape = assets.find((a) => a.type === "SHAPE");
  if (shape) return shape.content;
  return "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
}
